// Granada Platform - 3D Space Effects
// تأثيرات بصرية ثلاثية الأبعاد للفضاء الخارجي

class SpaceEffects3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.container = null;
        this.apps = [];
        this.stars = [];
        this.particles = [];
        this.animId = null;
        this.mouse = { x: 0, y: 0 };
        this.isInitialized = false;
        
        // إعدادات الكوكبا
        this.config = {
            starCount: 2000,
            appCount: 12,
            particleCount: 100,
            rotationSpeed: 0.001,
            floatSpeed: 0.002,
            glowIntensity: 1.5,
            backgroundColor: 0x0a0e27,
            goldenColor: 0xd4af37,
            blueColor: 0x0066cc
        };
        
        this.init();
    }
    
    async init() {
        if (this.isInitialized) return;
        
        try {
            // انتظار تحميل Three.js
            if (typeof THREE === 'undefined') {
                await this.loadThreeJS();
            }
            
            this.setupScene();
            this.createBackground();
            this.createApps();
            this.createParticles();
            this.createLighting();
            this.setupEventListeners();
            this.animate();
            
            this.isInitialized = true;
            console.log('🌌 Granada Space 3D Effects Initialized Successfully');
            
        } catch (error) {
            console.error('❌ Error initializing 3D effects:', error);
            this.fallbackTo2D();
        }
    }
    
    async loadThreeJS() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    
    setupScene() {
        // إعداد الكوكبا
        this.container = document.getElementById('space-canvas');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'space-canvas';
            document.body.appendChild(this.container);
        }
        
        // إعداد الكوكبا والكاميرا
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 50;
        
        // إعداد الرندر
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        this.container.appendChild(this.renderer.domElement);
    }
    
    createBackground() {
        // إنشاء الخلفية星光
        const starGeometry = new THREE.BufferGeometry();
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.5,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        const starVertices = [];
        
        for (let i = 0; i < this.config.starCount; i++) {
            const x = (Math.random() - 0.5) * 200;
            const y = (Math.random() - 0.5) * 200;
            const z = (Math.random() - 0.5) * 200;
            starVertices.push(x, y, z);
        }
        
        starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
        this.stars.push(stars);
        
        // إنشاء حزمة نجمية
        const nebulaGeometry = new THREE.BufferGeometry();
        const nebulaMaterial = new THREE.PointsMaterial({
            color: 0x4a90e2,
            size: 2,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        });
        
        const nebulaVertices = [];
        for (let i = 0; i < 500; i++) {
            const x = (Math.random() - 0.5) * 100;
            const y = (Math.random() - 0.5) * 100;
            const z = (Math.random() - 0.5) * 100;
            nebulaVertices.push(x, y, z);
        }
        
        nebulaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nebulaVertices, 3));
        const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
        this.scene.add(nebula);
        this.stars.push(nebula);
    }
    
    createApps() {
        // إنشاء التطبيقات في شكل ثلاثي الأبعاد
        const appData = [
            { name: 'مولد الصور', icon: '🎨', color: 0xff6b6b, position: { x: -20, y: 15, z: -10 } },
            { name: 'المكتبة', icon: '📚', color: 0x4ecdc4, position: { x: 20, y: 15, z: -10 } },
            { name: 'التخزين', icon: '☁️', color: 0x45b7d1, position: { x: -15, y: -5, z: 5 } },
            { name: 'الدردشة', icon: '💬', color: 0x96ceb4, position: { x: 15, y: -5, z: 5 } },
            { name: 'الملاحة', icon: '🗺️', color: 0xfeca57, position: { x: 0, y: 10, z: 15 } },
            { name: 'الأمان', icon: '🔒', color: 0xff9ff3, position: { x: -10, y: 0, z: -15 } },
            { name: 'الطقس', icon: '🌤️', color: 0x54a0ff, position: { x: 10, y: 0, z: -15 } },
            { name: 'الملفات', icon: '📁', color: 0x5f27cd, position: { x: 0, y: -10, z: 0 } },
            { name: 'التقدم', icon: '📈', color: 0x00d2d3, position: { x: 25, y: 5, z: 10 } },
            { name: 'الإعدادات', icon: '⚙️', color: 0xee5a52, position: { x: -25, y: 5, z: 10 } },
            { name: 'التقويم', icon: '📅', color: 0x0abde3, position: { x: 0, y: 20, z: -5 } },
            { name: 'اللغة', icon: '🗣️', color: 0x006ba6, position: { x: 0, y: -20, z: -5 } }
        ];
        
        appData.forEach((app, index) => {
            this.createApp3D(app, index);
        });
    }
    
    createApp3D(appData, index) {
        // إنشاء شكل هندسي للتطبيق
        const geometry = new THREE.BoxGeometry(2, 2, 0.1);
        const material = new THREE.MeshLambertMaterial({
            color: appData.color,
            transparent: true,
            opacity: 0.8
        });
        
        const app = new THREE.Mesh(geometry, material);
        app.position.set(
            appData.position.x + (Math.random() - 0.5) * 5,
            appData.position.y + (Math.random() - 0.5) * 5,
            appData.position.z + (Math.random() - 0.5) * 5
        );
        app.castShadow = true;
        app.receiveShadow = true;
        
        // إضافة الإضاءة الداخلية
        const innerLight = new THREE.PointLight(appData.color, 1, 5);
        innerLight.position.set(0, 0, 0.5);
        app.add(innerLight);
        
        // إضافة تأثير التوهج
        const glowGeometry = new THREE.BoxGeometry(2.2, 2.2, 0.15);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: appData.color,
            transparent: true,
            opacity: 0.2
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        app.add(glow);
        
        // إضافة النقطة المحورية للتطبيق
        const pivot = new THREE.Group();
        pivot.add(app);
        pivot.userData = {
            app: appData,
            rotationSpeed: (Math.random() - 0.5) * 0.02,
            floatSpeed: 0.005 + Math.random() * 0.005,
            initialPosition: { ...appData.position },
            time: 0
        };
        
        this.scene.add(pivot);
        this.apps.push(pivot);
        
        // إضافة النصوص (إذا كان ذلك متاحاً)
        this.addAppText(appData, app);
    }
    
    addAppText(appData, app) {
        // إضافة نص للتطبيق باستخدام Canvas
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        // رسم الخلفية
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, 256, 128);
        
        // رسم الإطار الذهبي
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 3;
        ctx.strokeRect(3, 3, 250, 122);
        
        // رسم الأيقونة
        ctx.font = '48px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(appData.icon, 128, 70);
        
        // رسم النص
        ctx.font = '16px Arial';
        ctx.fillText(appData.name, 128, 100);
        
        // تحويل إلى texture
        const texture = new THREE.CanvasTexture(canvas);
        const textMaterial = new THREE.MeshLambertMaterial({
            map: texture,
            transparent: true
        });
        
        const textGeometry = new THREE.PlaneGeometry(1.5, 0.75);
        const textMesh = new THREE.Mesh(textGeometry, textMaterial);
        textMesh.position.set(0, 1.5, 0);
        
        app.add(textMesh);
    }
    
    createParticles() {
        // إنشاء جسيمات فضائية
        const particleGeometry = new THREE.BufferGeometry();
        const particleMaterial = new THREE.PointsMaterial({
            color: 0xd4af37,
            size: 0.5,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        const particleVertices = [];
        
        for (let i = 0; i < this.config.particleCount; i++) {
            const x = (Math.random() - 0.5) * 100;
            const y = (Math.random() - 0.5) * 100;
            const z = (Math.random() - 0.5) * 100;
            particleVertices.push(x, y, z);
        }
        
        particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particleVertices, 3));
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(particles);
        this.particles.push(particles);
    }
    
    createLighting() {
        // إضافة الإضاءة المحيطة
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // إضافة ضوء направية
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(50, 50, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // إضافة ضوء هالة
        const haloLight = new THREE.PointLight(0xd4af37, 2, 30);
        haloLight.position.set(0, 0, 0);
        this.scene.add(haloLight);
        
        // إضافة أقمار صناعية
        this.createSatellites();
    }
    
    createSatellites() {
        // إنشاء أقمار صناعية محيطة
        const satelliteColors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4];
        
        for (let i = 0; i < 6; i++) {
            const geometry = new THREE.SphereGeometry(0.5, 8, 8);
            const material = new THREE.MeshLambertMaterial({
                color: satelliteColors[i % satelliteColors.length],
                emissive: satelliteColors[i % satelliteColors.length],
                emissiveIntensity: 0.3
            });
            
            const satellite = new THREE.Mesh(geometry, material);
            satellite.userData = {
                angle: (i / 6) * Math.PI * 2,
                speed: 0.01 + Math.random() * 0.02,
                radius: 40 + Math.random() * 20
            };
            
            this.scene.add(satellite);
            this.satellites = this.satellites || [];
            this.satellites.push(satellite);
        }
    }
    
    setupEventListeners() {
        // تتبع حركة الماوس
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        });
        
        // النقر على التطبيق
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        
        document.addEventListener('click', (event) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            
            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.scene.children);
            
            if (intersects.length > 0) {
                const clickedApp = intersects[0].object.parent.userData?.app;
                if (clickedApp) {
                    this.onAppClick(clickedApp);
                }
            }
        });
        
        // تحديث حجم الشاشة
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    onAppClick(app) {
        // تأثير النقر
        console.log(`🚀 فتح التطبيق: ${app.name}`);
        
        // تأثير بصري
        this.createClickEffect(app.position);
        
        // فتح التطبيق في الواجهة
        this.openAppInUI(app);
    }
    
    createClickEffect(position) {
        // إنشاء تأثير النقر
        const geometry = new THREE.SphereGeometry(1, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            transparent: true,
            opacity: 0.5
        });
        
        const effect = new THREE.Mesh(geometry, material);
        effect.position.set(position.x, position.y, position.z);
        this.scene.add(effect);
        
        // تحريك التأثير
        let scale = 0;
        const animate = () => {
            scale += 0.1;
            effect.scale.set(scale, scale, scale);
            material.opacity = 0.5 - (scale * 0.1);
            
            if (scale > 5) {
                this.scene.remove(effect);
                geometry.dispose();
                material.dispose();
            } else {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
    
    openAppInUI(app) {
        // فتح التطبيق في الواجهة الرئيسية
        const event = new CustomEvent('appSelected', { detail: app });
        document.dispatchEvent(event);
    }
    
    animate() {
        if (!this.isInitialized) return;
        
        this.animId = requestAnimationFrame(() => this.animate());
        
        const time = Date.now() * 0.001;
        
        // تدوير الخلفية星光
        this.stars.forEach((star, index) => {
            star.rotation.y += this.config.rotationSpeed * (index + 1);
            star.rotation.x += this.config.rotationSpeed * 0.5;
        });
        
        // تحريك الجسيمات
        this.particles.forEach((particle, index) => {
            particle.rotation.y += this.config.rotationSpeed * 0.3;
            particle.rotation.x += this.config.rotationSpeed * 0.1;
            
            // تحريك الجسيمات في شكل الموجة
            const positions = particle.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(time + positions[i] * 0.01) * 0.1;
            }
            particle.geometry.attributes.position.needsUpdate = true;
        });
        
        // تحريك التطبيقات
        this.apps.forEach((app) => {
            const data = app.userData;
            app.rotation.y += data.rotationSpeed;
            app.rotation.x += data.rotationSpeed * 0.3;
            
            // تحريك التطبيق في شكل دائري
            data.time += data.floatSpeed;
            app.position.x = data.initialPosition.x + Math.cos(data.time) * 2;
            app.position.y = data.initialPosition.y + Math.sin(data.time * 1.5) * 1;
            app.position.z = data.initialPosition.z + Math.sin(data.time) * 2;
        });
        
        // تحريك الأقمار الصناعية
        if (this.satellites) {
            this.satellites.forEach((satellite) => {
                const data = satellite.userData;
                data.angle += data.speed;
                satellite.position.x = Math.cos(data.angle) * data.radius;
                satellite.position.z = Math.sin(data.angle) * data.radius;
                satellite.position.y = Math.sin(data.angle * 0.5) * 10;
            });
        }
        
        // تحديث الكاميرا بناء على حركة الماوس
        this.camera.position.x += (this.mouse.x * 5 - this.camera.position.x) * 0.05;
        this.camera.position.y += (this.mouse.y * 3 - this.camera.position.y) * 0.05;
        this.camera.lookAt(0, 0, 0);
        
        this.renderer.render(this.scene, this.camera);
    }
    
    fallbackTo2D() {
        // في حالة فشل تحميل Three.js، استخدم تأثيرات ثنائية الأبعاد
        console.log('🔄 Falling back to 2D effects');
        
        const container = document.getElementById('space-canvas');
        if (container) {
            container.style.background = 'radial-gradient(ellipse at center, #1a1a2e 0%, #0a0e27 100%)';
            container.style.position = 'fixed';
            container.style.top = '0';
            container.style.left = '0';
            container.style.width = '100%';
            container.style.height = '100%';
            container.style.zIndex = '-1';
            container.style.opacity = '0.7';
        }
    }
    
    destroy() {
        if (this.animId) {
            cancelAnimationFrame(this.animId);
        }
        
        if (this.container) {
            this.container.remove();
        }
        
        this.isInitialized = false;
        console.log('🗑️ Granada Space 3D Effects Destroyed');
    }
}

// تصدير الكلاس للاستخدام
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SpaceEffects3D;
}

// إنشاء instance عام
window.GranadaSpace3D = new SpaceEffects3D();

// إضافة دعم التحميل التلقائي
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('granada-page')) {
        window.GranadaSpace3D.init();
    }
});

// إضافة دعم PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('✅ SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('❌ SW registration failed: ', registrationError);
            });
    });
}