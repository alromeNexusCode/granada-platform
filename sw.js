// Granada Platform - Service Worker
// ملف service worker لدعم العمل في وضع عدم الاتصال

const CACHE_NAME = 'granada-platform-v1.0.0';
const urlsToCache = [
    '/',
    '/index.html',
    '/manifest.json',
    '/styles/main.css',
    '/styles/components.css',
    '/script.js',
    '/ai-image-generator.js',
    '/auth.js',
    '/library.js',
    '/cloud-storage.js',
    '/space-effects-3d.js',
    // CDN Resources
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://fonts.googleapis.com/css2?family=Cairo:wght@200;300;400;500;600;700;800;900&display=swap',
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@100;200;300;400;500;600;700;800;900&display=swap'
];

// تثبيت Service Worker
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('📦 Caching app shell...');
                return cache.addAll(urlsToCache);
            })
    );
    // تفعيل Service Worker فوراً
    self.skipWaiting();
});

// تفعيل Service Worker
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('🗑️ Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    // التحكم في جميع الصفحات فوراً
    self.clients.claim();
});

// استرداد البيانات
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // إرجاع نسخة من الـ cache إذا كانت متوفرة
                if (response) {
                    return response;
                }

                return fetch(event.request).then((response) => {
                    // التحقق من صحة الاستجابة
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // نسخ الاستجابة للـ cache
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                });
            })
            .catch(() => {
                // في حالة عدم توفر الـ cache أو عدم وجود الإنترنت
                if (event.request.destination === 'document') {
                    return caches.match('/index.html');
                }
            })
    );
});

// إدارة الإشعارات
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    event.waitUntil(
        clients.openWindow('/')
    );
});

// دعم Background Sync
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

function doBackgroundSync() {
    // تنفيذ المهام في الخلفية
    console.log('🔄 Background sync triggered');
    return Promise.resolve();
}

// دعم Push Notifications
self.addEventListener('push', (event) => {
    const options = {
        body: event.data ? event.data.text() : 'لديك إشعار جديد من غرناطة',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'استكشف',
                icon: '/icons/explore.png'
            },
            {
                action: 'close',
                title: 'إغلاق',
                icon: '/icons/close.png'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('غرناطة بلاتفورم', options)
    );
});

// دعم Message API للتواصل مع الصفحة الرئيسية
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_URLS') {
        event.waitUntil(
            caches.open(CACHE_NAME)
                .then((cache) => cache.addAll(event.data.urls))
        );
    }
});

// وظائف مساعدة
self.addEventListener('error', (event) => {
    console.error('Service Worker Error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
    console.error('Service Worker Unhandled Rejection:', event.reason);
});

// دعم Offline Analytics
function trackOfflineActivity() {
    // تتبع النشاط في وضع عدم الاتصال
    if ('sendBeacon' in navigator) {
        navigator.sendBeacon('/offline-analytics', JSON.stringify({
            timestamp: Date.now(),
            userAgent: navigator.userAgent,
            online: navigator.onLine
        }));
    }
}

// فحص دوري لحالة الاتصال
setInterval(() => {
    if (navigator.onLine) {
        trackOfflineActivity();
    }
}, 30000); // كل 30 ثانية

console.log('🌟 Granada Platform Service Worker loaded');