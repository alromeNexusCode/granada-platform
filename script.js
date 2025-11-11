/**
 * منصة غرناطة الشاملة - الملف الرئيسي
 * Granada Platform - Main Application Controller
 * 
 * تطبيق شامل متكامل مع ميزات متصلة بالإنترنت
 * Comprehensive integrated application with internet-connected features
 */

// ===================================================================
// الإعدادات العامة وإدارة الحالة
// Global Settings and State Management
// ===================================================================

class GranadaPlatform {
    constructor() {
        this.currentUser = null;
        this.isOnline = navigator.onLine;
        this.currentSection = 'home';
        this.userPreferences = {};
        this.notifications = [];
        this.isLoading = false;
        
        // Initialize the platform
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkConnection();
        this.loadUserData();
        this.initializeComponents();
        this.startPeriodicUpdates();
        
        // Show welcome message
        this.showNotification('مرحباً بك في منصة غرناطة الشاملة', 'info');
    }

    // ===================================================================
    // إدارة الاتصال والأحداث الأساسية
    // Connection Management and Core Events
    // ===================================================================

    setupEventListeners() {
        // Navigation events
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-section]')) {
                this.switchSection(e.target.dataset.section);
            }
        });

        // Connection events
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateConnectionStatus();
            this.syncWithServer();
            this.showNotification('تم الاتصال بالإنترنت', 'success');
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateConnectionStatus();
            this.showNotification('انقطع الاتصال بالإنترنت', 'warning');
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case '1': e.preventDefault(); this.switchSection('ai-generator'); break;
                    case '2': e.preventDefault(); this.switchSection('library'); break;
                    case '3': e.preventDefault(); this.switchSection('cloud-storage'); break;
                    case '4': e.preventDefault(); this.switchSection('profile'); break;
                }
            }
        });

        // Touch gestures for mobile
        this.setupTouchGestures();
    }

    setupTouchGestures() {
        let startX, startY, startTime;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        });

        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const deltaTime = Date.now() - startTime;
            const deltaX = startX - endX;
            const deltaY = startY - endY;

            // Swipe detection
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                if (deltaX > 0) {
                    this.showPreviousSection();
                } else {
                    this.showNextSection();
                }
            }
            
            startX = startY = null;
        });
    }

    // ===================================================================
    // إدارة الأقسام والتنقل
    // Section Management and Navigation
    // ===================================================================

    switchSection(sectionId) {
        if (this.isLoading) return;
        
        this.hideAllSections();
        this.showSection(sectionId);
        this.currentSection = sectionId;
        
        // Update active navigation
        this.updateActiveNavigation(sectionId);
        
        // Load section-specific data
        this.loadSectionData(sectionId);
        
        // Analytics tracking
        this.trackSectionVisit(sectionId);
    }

    hideAllSections() {
        const sections = document.querySelectorAll('.section');
        sections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });
    }

    showSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.style.display = 'block';
            section.classList.add('active');
            this.animateSectionEntry(section);
        }
    }

    animateSectionEntry(section) {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        
        requestAnimationFrame(() => {
            section.style.transition = 'all 0.3s ease';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        });
    }

    updateActiveNavigation(sectionId) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.section === sectionId) {
                item.classList.add('active');
            }
        });
    }

    loadSectionData(sectionId) {
        switch (sectionId) {
            case 'ai-generator':
                if (window.AIGenerator) {
                    window.AIGenerator.loadRecentImages();
                }
                break;
            case 'library':
                if (window.SmartLibrary) {
                    window.SmartLibrary.refreshLibrary();
                }
                break;
            case 'cloud-storage':
                if (window.CloudStorage) {
                    window.CloudStorage.refreshStorage();
                }
                break;
            case 'profile':
                this.loadUserProfile();
                break;
        }
    }

    // ===================================================================
    // إدارة المستخدمين والمصادقة
    // User Management and Authentication
    // ===================================================================

    async authenticate() {
        if (window.AuthManager) {
            return await window.AuthManager.authenticate();
        }
        return false;
    }

    async loadUserData() {
        try {
            // Load from localStorage
            const storedUser = localStorage.getItem('granada_user');
            if (storedUser) {
                this.currentUser = JSON.parse(storedUser);
                this.userPreferences = this.currentUser.preferences || {};
            }

            // Load from cloud if online
            if (this.isOnline && this.currentUser) {
                await this.syncUserData();
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.showNotification('خطأ في تحميل بيانات المستخدم', 'error');
        }
    }

    async syncUserData() {
        if (window.CloudStorage && this.currentUser) {
            try {
                const cloudData = await window.CloudStorage.getUserData(this.currentUser.id);
                if (cloudData) {
                    this.currentUser = { ...this.currentUser, ...cloudData };
                    localStorage.setItem('granada_user', JSON.stringify(this.currentUser));
                }
            } catch (error) {
                console.error('Error syncing user data:', error);
            }
        }
    }

    // ===================================================================
    // إدارة الإشعارات والواجهة
    // Notification and UI Management
    // ===================================================================

    showNotification(message, type = 'info', duration = 5000) {
        const notification = {
            id: Date.now(),
            message,
            type,
            timestamp: new Date()
        };

        this.notifications.push(notification);
        this.displayNotification(notification);

        // Auto remove after duration
        setTimeout(() => {
            this.removeNotification(notification.id);
        }, duration);
    }

    displayNotification(notification) {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notificationEl = document.createElement('div');
        notificationEl.className = `notification notification-${notification.type}`;
        notificationEl.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${notification.message}</span>
                <button class="notification-close" onclick="app.removeNotification(${notification.id})">×</button>
            </div>
        `;

        container.appendChild(notificationEl);

        // Animate in
        setTimeout(() => {
            notificationEl.classList.add('show');
        }, 10);
    }

    removeNotification(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification) {
            this.notifications = this.notifications.filter(n => n.id !== id);
            const element = document.querySelector(`[data-notification-id="${id}"]`);
            if (element) {
                element.classList.remove('show');
                setTimeout(() => element.remove(), 300);
            }
        }
    }

    // ===================================================================
    // حالة الاتصال والتزامن
    // Connection Status and Synchronization
    // ===================================================================

    checkConnection() {
        this.updateConnectionStatus();
        
        // Test connection periodically
        setInterval(() => {
            this.testConnection();
        }, 30000); // Every 30 seconds
    }

    async testConnection() {
        try {
            const response = await fetch('https://www.google.com/favicon.ico', {
                mode: 'no-cors',
                cache: 'no-cache'
            });
            this.isOnline = true;
        } catch (error) {
            this.isOnline = false;
        }
        
        this.updateConnectionStatus();
    }

    updateConnectionStatus() {
        const statusEl = document.getElementById('connection-status');
        if (statusEl) {
            statusEl.className = this.isOnline ? 'online' : 'offline';
            statusEl.textContent = this.isOnline ? 'متصل' : 'غير متصل';
        }
    }

    async syncWithServer() {
        if (!this.isOnline || !this.currentUser) return;

        try {
            this.setLoading(true);
            
            // Sync all components
            const syncPromises = [];
            
            if (window.AIGenerator) {
                syncPromises.push(window.AIGenerator.syncWithServer());
            }
            
            if (window.SmartLibrary) {
                syncPromises.push(window.SmartLibrary.syncWithServer());
            }
            
            if (window.CloudStorage) {
                syncPromises.push(window.CloudStorage.syncWithServer());
            }

            await Promise.all(syncPromises);
            this.showNotification('تمت مزامنة البيانات مع الخادم', 'success');
            
        } catch (error) {
            console.error('Sync error:', error);
            this.showNotification('فشل في مزامنة البيانات', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    // ===================================================================
    // إدارة التحميل والحالة
    // Loading and State Management
    // ===================================================================

    setLoading(loading) {
        this.isLoading = loading;
        const loadingEl = document.getElementById('loading-indicator');
        
        if (loadingEl) {
            loadingEl.style.display = loading ? 'flex' : 'none';
        }

        // Disable interactions during loading
        const interactiveElements = document.querySelectorAll('button, .nav-item, .section');
        interactiveElements.forEach(el => {
            el.disabled = loading;
            el.style.pointerEvents = loading ? 'none' : 'auto';
        });
    }

    // ===================================================================
    // المكونات الأولية والتحديثات
    // Component Initialization and Updates
    // ===================================================================

    initializeComponents() {
        // Initialize all components
        if (window.AIGenerator) {
            window.AIGenerator.init();
        }
        
        if (window.SmartLibrary) {
            window.SmartLibrary.init();
        }
        
        if (window.CloudStorage) {
            window.CloudStorage.init();
        }
        
        if (window.AuthManager) {
            window.AuthManager.init();
        }
    }

    startPeriodicUpdates() {
        // Update features every 5 minutes
        setInterval(() => {
            this.updateUserActivity();
            this.cleanupOldData();
        }, 300000); // 5 minutes
    }

    updateUserActivity() {
        if (this.currentUser) {
            this.currentUser.lastActivity = new Date().toISOString();
            localStorage.setItem('granada_user', JSON.stringify(this.currentUser));
        }
    }

    cleanupOldData() {
        // Clean up old notifications
        const now = Date.now();
        this.notifications = this.notifications.filter(n => 
            now - n.timestamp.getTime() < 24 * 60 * 60 * 1000 // 24 hours
        );
    }

    // ===================================================================
    // التحليلات والتتبع
    // Analytics and Tracking
    // ===================================================================

    trackSectionVisit(sectionId) {
        // Track user behavior for analytics
        if (!this.userPreferences.analytics) return;

        const event = {
            type: 'section_visit',
            section: sectionId,
            timestamp: new Date().toISOString(),
            userId: this.currentUser?.id
        };

        // Store locally for now (in real app, send to analytics service)
        const analytics = JSON.parse(localStorage.getItem('granada_analytics') || '[]');
        analytics.push(event);
        
        // Keep only last 100 events
        if (analytics.length > 100) {
            analytics.splice(0, analytics.length - 100);
        }
        
        localStorage.setItem('granada_analytics', JSON.stringify(analytics));
    }

    // ===================================================================
    // المساعدة والدعم
    // Help and Support
    // ===================================================================

    showHelp() {
        const helpContent = `
            <h3>دليل الاستخدام</h3>
            <div class="help-sections">
                <div class="help-section">
                    <h4>مولد الصور بالذكاء الاصطناعي</h4>
                    <p>استخدم واجهة سهلة لإنشاء صور مذهلة بالنصوص</p>
                </div>
                <div class="help-section">
                    <h4>المكتبة الذكية</h4>
                    <p>احفظ وأرتب ملفاتك مع بحث متقدم</p>
                </div>
                <div class="help-section">
                    <h4>التخزين السحابي</h4>
                    <p>احفظ بياناتك بأمان في السحابة</p>
                </div>
            </div>
            <div class="shortcuts">
                <h4>اختصارات لوحة المفاتيح</h4>
                <ul>
                    <li>Ctrl+1: مولد الصور</li>
                    <li>Ctrl+2: المكتبة</li>
                    <li>Ctrl+3: التخزين السحابي</li>
                    <li>Ctrl+4: الملف الشخصي</li>
                </ul>
            </div>
        `;

        this.showModal('help', 'المساعدة', helpContent);
    }

    showModal(id, title, content) {
        const modal = document.getElementById('modal') || this.createModal();
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="modal-close" onclick="app.hideModal()">×</button>
                </div>
                <div class="modal-body">${content}</div>
            </div>
        `;
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    hideModal() {
        const modal = document.getElementById('modal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    }

    createModal() {
        const modal = document.createElement('div');
        modal.id = 'modal';
        modal.className = 'modal';
        document.body.appendChild(modal);
        return modal;
    }

    // ===================================================================
    // الواردات والصادرات
    // Import/Export
    // ===================================================================

    async exportUserData() {
        if (!this.currentUser) {
            this.showNotification('يجب تسجيل الدخول أولاً', 'warning');
            return;
        }

        try {
            this.setLoading(true);
            
            const exportData = {
                user: this.currentUser,
                preferences: this.userPreferences,
                library: window.SmartLibrary?.getAllItems() || [],
                aiImages: window.AIGenerator?.getAllImages() || [],
                analytics: JSON.parse(localStorage.getItem('granada_analytics') || '[]'),
                exportDate: new Date().toISOString()
            };

            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `granada-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            this.showNotification('تم تصدير البيانات بنجاح', 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showNotification('فشل في تصدير البيانات', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    async importUserData(file) {
        try {
            this.setLoading(true);
            
            const text = await file.text();
            const data = JSON.parse(text);
            
            // Validate import data
            if (!data.user || !data.exportDate) {
                throw new Error('ملف غير صحيح');
            }

            // Import data
            this.currentUser = data.user;
            this.userPreferences = data.preferences || {};
            
            if (window.SmartLibrary && data.library) {
                await window.SmartLibrary.importItems(data.library);
            }
            
            if (window.AIGenerator && data.aiImages) {
                await window.AIGenerator.importImages(data.aiImages);
            }

            localStorage.setItem('granada_user', JSON.stringify(this.currentUser));
            
            this.showNotification('تم استيراد البيانات بنجاح', 'success');
            location.reload(); // Refresh to apply changes
            
        } catch (error) {
            console.error('Import error:', error);
            this.showNotification('فشل في استيراد البيانات: ' + error.message, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    // ===================================================================
    // التنظيف والتحرير
    // Cleanup and Utilities
    // ===================================================================

    logout() {
        this.currentUser = null;
        this.userPreferences = {};
        localStorage.removeItem('granada_user');
        
        // Clear component data
        if (window.AIGenerator) {
            window.AIGenerator.clearData();
        }
        
        if (window.SmartLibrary) {
            window.SmartLibrary.clearData();
        }
        
        if (window.CloudStorage) {
            window.CloudStorage.clearData();
        }

        this.showNotification('تم تسجيل الخروج', 'info');
        this.switchSection('home');
    }

    clearCache() {
        if (confirm('هل أنت متأكد من مسح جميع البيانات المحلية؟')) {
            localStorage.clear();
            sessionStorage.clear();
            this.showNotification('تم مسح البيانات المحلية', 'success');
            location.reload();
        }
    }
}

// ===================================================================
// تهيئة التطبيق
// Application Initialization
// ===================================================================

// Create global app instance
window.app = new GranadaPlatform();

// Make it available globally for other scripts
window.GranadaPlatform = GranadaPlatform;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('منصة غرناطة الشاملة جاهزة - Granada Platform Ready');
    });
} else {
    console.log('منصة غرناطة الشاملة جاهزة - Granada Platform Ready');
}