/**
 * المكتبة الذكية مع التأثيرات ثلاثية الأبعاد
 * Smart Library with 3D Space Effects
 * 
 * مكتبة متقدمة مع تأثيرات بصرية خلابة في الفضاء الخارجي
 * Advanced library with stunning visual effects in outer space
 */

class SmartLibrary {
    constructor() {
        this.items = [];
        this.categories = ['تطبيقات', 'مشاريع', 'أدوات', 'ألعاب', 'تعليم'];
        this.viewMode = '3d-space'; // 'grid', 'list', '3d-space'
        this.searchQuery = '';
        this.filteredItems = [];
        this.currentItem = null;
        this.spaceRotation = { x: 0, y: 0, z: 0 };
        this.cameraPosition = { x: 0, y: 0, z: 0 };
        this.animationFrame = null;
        this.starField = [];
        this.particleSystem = [];
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        this.loadUserItems();
        this.setupEventListeners();
        this.initializeSpaceEffects();
        this.initialize3DIntegration();
        this.updateUI();
        
        console.log('🌌 Granada Smart Library 3D Initialized');
    }

    // تكامل مع نظام التأثيرات ثلاثية الأبعاد
    initialize3DIntegration() {
        // الاستماع لأحداث اختيار التطبيق من النظام ثلاثي الأبعاد
        document.addEventListener('appSelected', (event) => {
            this.handleAppSelection(event.detail);
        });

        // التحقق من توفر تأثيرات ثلاثية الأبعاد
        if (window.GranadaSpace3D) {
            console.log('🚀 3D Space Effects Available - Integrating...');
        }
    }

    // معالجة اختيار التطبيق من النظام ثلاثي الأبعاد
    handleAppSelection(appData) {
        console.log(`🚀 فتح التطبيق من النظام ثلاثي الأبعاد: ${appData.name}`);
        
        // تأثيرات بصرية عند الاختيار
        this.showSelectionEffect(appData);
        
        // فتح التطبيق
        this.openApplication(appData);
    }

    // عرض تأثيرات الاختيار
    showSelectionEffect(appData) {
        const effects = document.createElement('div');
        effects.className = 'selection-effects';
        effects.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 10000;
            pointer-events: none;
        `;
        
        effects.innerHTML = `
            <div class="selection-pulse"></div>
            <div class="selection-text">فتح ${appData.name}...</div>
        `;
        
        document.body.appendChild(effects);
        
        // إزالة التأثير بعد ثانية
        setTimeout(() => {
            document.body.removeChild(effects);
        }, 2000);
    }

    // فتح التطبيق المحدد
    openApplication(appData) {
        // التنقل إلى القسم المناسب
        const section = appData.name.includes('مولد') ? 'ai-generator' :
                       appData.name.includes('مكتبة') ? 'library' :
                       appData.name.includes('تخزين') ? 'cloud-storage' :
                       appData.name.includes('دردشة') ? 'chat' :
                       appData.name.includes('إعدادات') ? 'settings' : 'home';
        
        // الانتقال إلى القسم
        this.navigateToSection(section);
        
        // عرض إشعار نجاح
        this.showNotification(`تم فتح ${appData.name} بنجاح!`, 'success');
    }

    // التنقل إلى قسم معين
    navigateToSection(section) {
        const currentSection = document.querySelector('.section.active');
        const targetSection = document.querySelector(`[data-section="${section}"]`);
        
        if (targetSection) {
            if (currentSection) {
                currentSection.classList.remove('active');
            }
            targetSection.classList.add('active');
            
            // تحديث شريط التنقل
            this.updateNavigation(section);
        }
    }

    // تحديث شريط التنقل
    updateNavigation(activeSection) {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === activeSection) {
                link.classList.add('active');
            }
        });
    }

    // عرض إشعار
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #d4af37, #c0a062);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(212, 175, 55, 0.3);
            z-index: 10001;
            font-family: 'Cairo', 'Noto Sans Arabic', Arial, sans-serif;
            font-weight: 500;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // ===================================================================
    // التهيئة والتأثيرات البصرية
    // Initialization and Visual Effects
    // ===================================================================

    initializeSpaceEffects() {
        this.createStarField();
        this.createParticleSystem();
        this.setup3DTransitions();
        this.startSpaceAnimation();
    }

    createStarField() {
        // Create dynamic star field for space background
        const starCount = 200;
        for (let i = 0; i < starCount; i++) {
            this.starField.push({
                x: (Math.random() - 0.5) * 2000,
                y: (Math.random() - 0.5) * 2000,
                z: (Math.random() - 0.5) * 2000,
                size: Math.random() * 2 + 0.5,
                opacity: Math.random() * 0.8 + 0.2,
                twinkle: Math.random() * 0.5 + 0.5
            });
        }
    }

    createParticleSystem() {
        // Create floating particles for ambient effect
        const particleCount = 50;
        for (let i = 0; i < particleCount; i++) {
            this.particleSystem.push({
                x: (Math.random() - 0.5) * 1500,
                y: (Math.random() - 0.5) * 1500,
                z: (Math.random() - 0.5) * 1500,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                vz: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 3 + 1,
                color: this.getRandomParticleColor(),
                life: Math.random() * 1000 + 500
            });
        }
    }

    getRandomParticleColor() {
        const colors = [
            'rgba(102, 126, 234, 0.6)',
            'rgba(118, 75, 162, 0.6)',
            'rgba(240, 147, 251, 0.6)',
            'rgba(67, 233, 123, 0.6)',
            'rgba(79, 172, 254, 0.6)'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    setup3DTransitions() {
        // Setup smooth 3D transitions for item interactions
        this.touchStart = { x: 0, y: 0 };
        this.isDragging = false;
        
        // Add touch/mouse event listeners for 3D navigation
        const spaceContainer = document.getElementById('space-library');
        if (spaceContainer) {
            spaceContainer.addEventListener('mousedown', (e) => this.startDrag(e));
            spaceContainer.addEventListener('mousemove', (e) => this.drag(e));
            spaceContainer.addEventListener('mouseup', () => this.endDrag());
            spaceContainer.addEventListener('mouseleave', () => this.endDrag());
            
            // Touch events
            spaceContainer.addEventListener('touchstart', (e) => this.startDrag(e.touches[0]));
            spaceContainer.addEventListener('touchmove', (e) => {
                e.preventDefault();
                this.drag(e.touches[0]);
            });
            spaceContainer.addEventListener('touchend', () => this.endDrag());
            
            // Mouse wheel for zoom
            spaceContainer.addEventListener('wheel', (e) => this.handleZoom(e));
        }
    }

    // ===================================================================
    // واجهة المستخدم والأحداث
    // User Interface and Events
    // ===================================================================

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('library-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.filterItems();
            });
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }

        // View mode switches
        document.addEventListener('click', (e) => {
            if (e.target.matches('.view-mode-btn')) {
                const mode = e.target.dataset.view;
                this.switchViewMode(mode);
            } else if (e.target.matches('.category-filter')) {
                const category = e.target.dataset.category;
                this.filterByCategory(category);
            } else if (e.target.matches('.library-item')) {
                this.selectItem(e.target.dataset.itemId);
            } else if (e.target.matches('.add-item-btn')) {
                this.showAddItemForm();
            } else if (e.target.matches('.export-library-btn')) {
                this.exportLibrary();
            } else if (e.target.matches('.import-library-btn')) {
                this.importLibrary();
            }
        });

        // Advanced search filters
        this.setupAdvancedFilters();
    }

    setupAdvancedFilters() {
        const filterContainer = document.getElementById('advanced-filters');
        if (filterContainer) {
            // Date range filter
            const dateFrom = document.getElementById('filter-date-from');
            const dateTo = document.getElementById('filter-date-to');
            
            if (dateFrom && dateTo) {
                dateFrom.addEventListener('change', () => this.applyAdvancedFilters());
                dateTo.addEventListener('change', () => this.applyAdvancedFilters());
            }

            // Size filter
            const sizeFilter = document.getElementById('filter-size');
            if (sizeFilter) {
                sizeFilter.addEventListener('change', () => this.applyAdvancedFilters());
            }

            // Type filter
            const typeFilter = document.getElementById('filter-type');
            if (typeFilter) {
                typeFilter.addEventListener('change', () => this.applyAdvancedFilters());
            }
        }
    }

    // ===================================================================
    // عرض البيانات ثلاثية الأبعاد
    // 3D Space Data Display
    // ===================================================================

    render3DSpace() {
        const container = document.getElementById('space-library');
        if (!container) return;

        container.innerHTML = `
            <div class="space-scene">
                <div class="star-field" id="star-field"></div>
                <div class="particle-field" id="particle-field"></div>
                <div class="library-items-3d" id="items-3d-container">
                    ${this.renderItems3D()}
                </div>
                <div class="space-controls">
                    <div class="control-panel">
                        <button class="control-btn zoom-in" title="تكبير">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                            </svg>
                        </button>
                        <button class="control-btn zoom-out" title="تصغير">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v5H7z"/>
                            </svg>
                        </button>
                        <button class="control-btn reset-view" title="إعادة تعيين العرض">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                            </svg>
                        </button>
                        <button class="control-btn auto-rotate" title="دوران تلقائي">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.updateStarField();
        this.updateParticleField();
        this.updateItems3D();
    }

    renderItems3D() {
        if (this.filteredItems.length === 0) {
            return `
                <div class="empty-space-state">
                    <div class="floating-graphic">
                        <div class="orbital-rings">
                            <div class="ring ring-1"></div>
                            <div class="ring ring-2"></div>
                            <div class="ring ring-3"></div>
                        </div>
                        <div class="center-content">
                            <h3>لا توجد عناصر في المكتبة</h3>
                            <p>ابدأ بإضافة تطبيقاتك ومشاريعك المفضلة</p>
                            <button class="btn btn-primary add-item-btn" onclick="window.SmartLibrary.showAddItemForm()">
                                إضافة أول عنصر
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        return this.filteredItems.map((item, index) => {
            // Calculate 3D position in space
            const angle = (index / this.filteredItems.length) * Math.PI * 2;
            const radius = 300 + (index % 3) * 100;
            const x = Math.cos(angle) * radius;
            const y = (Math.sin(angle * 0.3) * 200);
            const z = Math.sin(angle) * radius;

            return `
                <div class="library-item-3d" 
                     data-item-id="${item.id}"
                     style="
                        transform: translate3d(${x}px, ${y}px, ${z}px) 
                                   rotateY(${angle * 30}deg) 
                                   rotateX(${Math.sin(angle) * 15}deg);
                        animation-delay: ${index * 0.1}s;
                     ">
                    <div class="item-card">
                        <div class="item-preview">
                            <img src="${item.thumbnail || this.getDefaultThumbnail(item.type)}" 
                                 alt="${item.name}" 
                                 onerror="this.src='${this.getDefaultThumbnail(item.type)}'">
                            <div class="item-overlay">
                                <div class="item-actions">
                                    <button class="action-btn" onclick="window.SmartLibrary.openItem('${item.id}')" title="فتح">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
                                        </svg>
                                    </button>
                                    <button class="action-btn" onclick="window.SmartLibrary.editItem('${item.id}')" title="تحرير">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                                        </svg>
                                    </button>
                                    <button class="action-btn" onclick="window.SmartLibrary.shareItem('${item.id}')" title="مشاركة">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.50-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
                                        </svg>
                                    </button>
                                    <button class="action-btn" onclick="window.SmartLibrary.deleteItem('${item.id}')" title="حذف">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="item-info">
                            <h3 class="item-name">${item.name}</h3>
                            <p class="item-description">${this.truncateText(item.description, 60)}</p>
                            <div class="item-meta">
                                <span class="item-category">${item.category}</span>
                                <span class="item-date">${this.formatDate(item.createdAt)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateStarField() {
        const starField = document.getElementById('star-field');
        if (!starField) return;

        starField.innerHTML = this.starField.map(star => `
            <div class="star" 
                 style="
                    left: ${(star.x + 1000) / 2000 * 100}%;
                    top: ${(star.y + 1000) / 2000 * 100}%;
                    width: ${star.size}px;
                    height: ${star.size}px;
                    opacity: ${star.opacity};
                    animation-duration: ${star.twinkle}s;
                 "></div>
        `).join('');
    }

    updateParticleField() {
        const particleField = document.getElementById('particle-field');
        if (!particleField) return;

        particleField.innerHTML = this.particleSystem.map(particle => `
            <div class="particle" 
                 style="
                    left: ${(particle.x + 750) / 1500 * 100}%;
                    top: ${(particle.y + 750) / 1500 * 100}%;
                    width: ${particle.size}px;
                    height: ${particle.size}px;
                    background: ${particle.color};
                 "></div>
        `).join('');
    }

    // ===================================================================
    // تحكم ثلاثي الأبعاد
    // 3D Controls
    // ===================================================================

    startDrag(e) {
        this.isDragging = true;
        this.touchStart.x = e.clientX;
        this.touchStart.y = e.clientY;
    }

    drag(e) {
        if (!this.isDragging) return;

        const deltaX = e.clientX - this.touchStart.x;
        const deltaY = e.clientY - this.touchStart.y;

        this.spaceRotation.y += deltaX * 0.5;
        this.spaceRotation.x += deltaY * 0.5;

        this.updateItems3D();

        this.touchStart.x = e.clientX;
        this.touchStart.y = e.clientY;
    }

    endDrag() {
        this.isDragging = false;
    }

    handleZoom(e) {
        e.preventDefault();
        const zoomFactor = e.deltaY > 0 ? 1.1 : 0.9;
        
        this.cameraPosition.z += (this.cameraPosition.z + 100) * (zoomFactor - 1);
        this.cameraPosition.z = Math.max(-500, Math.min(500, this.cameraPosition.z));
        
        this.updateItems3D();
    }

    resetView() {
        this.spaceRotation = { x: 0, y: 0, z: 0 };
        this.cameraPosition = { x: 0, y: 0, z: 0 };
        this.updateItems3D();
    }

    toggleAutoRotate() {
        this.isAnimating = !this.isAnimating;
        if (this.isAnimating) {
            this.startSpaceAnimation();
        } else {
            this.stopSpaceAnimation();
        }
    }

    startSpaceAnimation() {
        if (this.animationFrame) return;
        
        const animate = () => {
            if (!this.isAnimating) return;
            
            this.spaceRotation.y += 0.3;
            this.updateItems3D();
            this.updateParticleSystem();
            
            this.animationFrame = requestAnimationFrame(animate);
        };
        
        animate();
    }

    stopSpaceAnimation() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }

    updateItems3D() {
        const items3D = document.querySelectorAll('.library-item-3d');
        items3D.forEach((item, index) => {
            const baseAngle = (index / this.filteredItems.length) * Math.PI * 2;
            const angle = baseAngle + (this.spaceRotation.y * Math.PI / 180);
            
            const radius = 300 + (index % 3) * 100;
            const x = Math.cos(angle) * radius + this.cameraPosition.x;
            const y = Math.sin(angle * 0.3) * 200 + this.cameraPosition.y;
            const z = Math.sin(angle) * radius + this.cameraPosition.z;

            item.style.transform = `
                translate3d(${x}px, ${y}px, ${z}px) 
                rotateY(${angle * 30 + this.spaceRotation.y}deg) 
                rotateX(${Math.sin(angle) * 15 + this.spaceRotation.x}deg)
                translateZ(${Math.abs(z) / 10}px)
            `;
        });
    }

    updateParticleSystem() {
        this.particleSystem.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.z += particle.vz;
            particle.life--;

            // Reset particles that are out of bounds
            if (Math.abs(particle.x) > 800 || 
                Math.abs(particle.y) > 800 || 
                Math.abs(particle.z) > 800 || 
                particle.life <= 0) {
                particle.x = (Math.random() - 0.5) * 1500;
                particle.y = (Math.random() - 0.5) * 1500;
                particle.z = (Math.random() - 0.5) * 1500;
                particle.life = Math.random() * 1000 + 500;
            }
        });

        this.updateParticleField();
    }

    // ===================================================================
    // إدارة العناصر
    // Item Management
    // ===================================================================

    async addItem(itemData) {
        const newItem = {
            id: this.generateId(),
            name: itemData.name,
            description: itemData.description,
            category: itemData.category,
            type: itemData.type,
            thumbnail: itemData.thumbnail,
            url: itemData.url,
            tags: itemData.tags || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            size: this.calculateItemSize(itemData),
            downloads: 0,
            rating: 0,
            isFavorite: false
        };

        this.items.unshift(newItem);
        this.filterItems();
        this.updateStorage();
        this.updateUI();

        window.app.showNotification('تم إضافة العنصر بنجاح', 'success');
    }

    editItem(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (!item) return;

        // Show edit form
        this.showItemForm(item);
    }

    deleteItem(itemId) {
        if (confirm('هل أنت متأكد من حذف هذا العنصر؟')) {
            this.items = this.items.filter(i => i.id !== itemId);
            this.filterItems();
            this.updateStorage();
            this.updateUI();
            window.app.showNotification('تم حذف العنصر', 'info');
        }
    }

    selectItem(itemId) {
        this.currentItem = this.items.find(i => i.id === itemId);
        if (this.currentItem) {
            this.showItemDetails(this.currentItem);
        }
    }

    openItem(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (item) {
            // Track usage
            item.downloads++;
            this.updateStorage();
            
            // Open item
            if (item.url) {
                window.open(item.url, '_blank');
            } else {
                this.showItemPreview(item);
            }
        }
    }

    // ===================================================================
    // البحث والتصفية
    // Search and Filtering
    // ===================================================================

    filterItems() {
        const query = this.searchQuery.toLowerCase().trim();
        
        if (!query) {
            this.filteredItems = [...this.items];
        } else {
            this.filteredItems = this.items.filter(item => {
                return item.name.toLowerCase().includes(query) ||
                       item.description.toLowerCase().includes(query) ||
                       item.category.toLowerCase().includes(query) ||
                       item.tags.some(tag => tag.toLowerCase().includes(query));
            });
        }

        this.updateUI();
    }

    filterByCategory(category) {
        if (category === 'all') {
            this.filteredItems = [...this.items];
        } else {
            this.filteredItems = this.items.filter(item => item.category === category);
        }
        
        this.updateUI();
    }

    applyAdvancedFilters() {
        // Implementation for advanced filtering
        // Date range, size, type filters
        this.updateUI();
    }

    performSearch() {
        if (this.searchQuery.trim()) {
            this.filterItems();
            window.app.showNotification(`تم العثور على ${this.filteredItems.length} عنصر`, 'info');
        }
    }

    // ===================================================================
    // واجهة المستخدم
    // User Interface
    // ===================================================================

    updateUI() {
        if (this.viewMode === '3d-space') {
            this.render3DSpace();
        } else {
            this.renderLegacyViews();
        }
    }

    switchViewMode(mode) {
        this.viewMode = mode;
        
        // Update active button
        document.querySelectorAll('.view-mode-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.view === mode) {
                btn.classList.add('active');
            }
        });

        this.updateUI();
    }

    // ===================================================================
    // التخزين والمزامنة
    // Storage and Synchronization
    // ===================================================================

    loadUserItems() {
        const stored = localStorage.getItem('smart_library_items');
        if (stored) {
            try {
                this.items = JSON.parse(stored);
            } catch (error) {
                console.error('Error loading library items:', error);
                this.items = [];
            }
        }
        
        this.filteredItems = [...this.items];
    }

    updateStorage() {
        localStorage.setItem('smart_library_items', JSON.stringify(this.items));
    }

    async syncWithServer() {
        if (!window.app.isOnline) return;

        try {
            if (window.CloudStorage) {
                await window.CloudStorage.saveUserData('library_items', this.items);
            }
        } catch (error) {
            console.error('Library sync error:', error);
        }
    }

    clearData() {
        this.items = [];
        this.filteredItems = [];
        localStorage.removeItem('smart_library_items');
    }

    // ===================================================================
    // الأدوات المساعدة
    // Utility Functions
    // ===================================================================

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    getDefaultThumbnail(type) {
        const defaults = {
            'تطبيقات': 'data:image/svg+xml;base64,' + btoa('<svg width="64" height="64" fill="#667eea"><rect width="64" height="64" rx="8"/><text x="32" y="40" text-anchor="middle" fill="white" font-size="24">📱</text></svg>'),
            'مشاريع': 'data:image/svg+xml;base64,' + btoa('<svg width="64" height="64" fill="#764ba2"><rect width="64" height="64" rx="8"/><text x="32" y="40" text-anchor="middle" fill="white" font-size="24">🚀</text></svg>'),
            'ألعاب': 'data:image/svg+xml;base64,' + btoa('<svg width="64" height="64" fill="#f093fb"><rect width="64" height="64" rx="8"/><text x="32" y="40" text-anchor="middle" fill="white" font-size="24">🎮</text></svg>'),
            'أدوات': 'data:image/svg+xml;base64,' + btoa('<svg width="64" height="64" fill="#43e97b"><rect width="64" height="64" rx="8"/><text x="32" y="40" text-anchor="middle" fill="white" font-size="24">🛠️</text></svg>'),
            'تعليم': 'data:image/svg+xml;base64,' + btoa('<svg width="64" height="64" fill="#4facfe"><rect width="64" height="64" rx="8"/><text x="32" y="40" text-anchor="middle" fill="white" font-size="24">📚</text></svg>')
        };
        return defaults[type] || defaults['تطبيقات'];
    }

    calculateItemSize(itemData) {
        // Simulate size calculation
        return Math.floor(Math.random() * 50) + 5; // 5-55 MB
    }

    truncateText(text, maxLength) {
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Placeholder methods for forms and modals
    showAddItemForm() { /* Implementation for add item form */ }
    showItemForm(item) { /* Implementation for edit item form */ }
    showItemDetails(item) { /* Implementation for item details modal */ }
    showItemPreview(item) { /* Implementation for item preview */ }
    shareItem(itemId) { /* Implementation for sharing */ }
    renderLegacyViews() { /* Implementation for grid/list views */ }
    exportLibrary() { /* Implementation for export */ }
    importLibrary() { /* Implementation for import */ }
    getAllItems() { return this.items; }
    async importItems(items) { this.items = [...items, ...this.items]; this.updateStorage(); this.updateUI(); }
}

// Initialize when script loads
window.SmartLibrary = new SmartLibrary();