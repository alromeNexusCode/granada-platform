/**
 * مولد الصور بالذكاء الاصطناعي - الميزة الأساسية
 * AI Image Generator - Core Feature
 * 
 * نظام متقدم لتوليد الصور باستخدام الذكاء الاصطناعي
 * Advanced system for generating images using artificial intelligence
 */

class AIGenerator {
    constructor() {
        this.images = [];
        this.currentImage = null;
        this.isGenerating = false;
        this.generationHistory = [];
        this.favoriteImages = [];
        this.apiEndpoints = {
            openai: 'https://api.openai.com/v1/images/generations',
            stability: 'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
            replicate: 'https://api.replicate.com/v1/predictions'
        };
        this.settings = {
            model: 'openai-dall-e-3',
            size: '1024x1024',
            quality: 'standard',
            style: 'vivid',
            steps: 50
        };
        
        this.init();
    }

    init() {
        this.loadUserImages();
        this.setupEventListeners();
        this.updateUI();
        
        console.log('مولد الصور بالذكاء الاصطناعي جاهز - AI Image Generator Ready');
    }

    // ===================================================================
    // واجهة المستخدم والأحداث
    // User Interface and Events
    // ===================================================================

    setupEventListeners() {
        // Generate button
        const generateBtn = document.getElementById('generate-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateImage());
        }

        // Prompt input
        const promptInput = document.getElementById('image-prompt');
        if (promptInput) {
            promptInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    this.generateImage();
                }
            });
            
            // Auto-suggestions
            promptInput.addEventListener('input', (e) => {
                this.showPromptSuggestions(e.target.value);
            });
        }

        // Settings
        const modelSelect = document.getElementById('ai-model');
        const sizeSelect = document.getElementById('image-size');
        const styleSelect = document.getElementById('image-style');
        const qualitySelect = document.getElementById('image-quality');

        if (modelSelect) modelSelect.addEventListener('change', (e) => this.updateSettings({ model: e.target.value }));
        if (sizeSelect) sizeSelect.addEventListener('change', (e) => this.updateSettings({ size: e.target.value }));
        if (styleSelect) styleSelect.addEventListener('change', (e) => this.updateSettings({ style: e.target.value }));
        if (qualitySelect) qualitySelect.addEventListener('change', (e) => this.updateSettings({ quality: e.target.value }));

        // Quick actions
        document.addEventListener('click', (e) => {
            if (e.target.matches('.download-image')) {
                this.downloadImage(e.target.dataset.imageId);
            } else if (e.target.matches('.favorite-image')) {
                this.toggleFavorite(e.target.dataset.imageId);
            } else if (e.target.matches('.delete-image')) {
                this.deleteImage(e.target.dataset.imageId);
            } else if (e.target.matches('.regenerate-image')) {
                this.regenerateImage(e.target.dataset.imageId);
            } else if (e.target.matches('.variation-image')) {
                this.createVariation(e.target.dataset.imageId);
            }
        });

        // Drag and drop
        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        const promptContainer = document.getElementById('prompt-container');
        if (promptContainer) {
            promptContainer.addEventListener('dragover', (e) => {
                e.preventDefault();
                promptContainer.classList.add('drag-over');
            });

            promptContainer.addEventListener('dragleave', () => {
                promptContainer.classList.remove('drag-over');
            });

            promptContainer.addEventListener('drop', (e) => {
                e.preventDefault();
                promptContainer.classList.remove('drag-over');
                this.handleImageDrop(e);
            });
        }
    }

    // ===================================================================
    // توليد الصور
    // Image Generation
    // ===================================================================

    async generateImage() {
        const prompt = document.getElementById('image-prompt')?.value.trim();
        if (!prompt) {
            window.app.showNotification('يرجى إدخال وصف للصورة', 'warning');
            return;
        }

        if (this.isGenerating) {
            window.app.showNotification('جاري توليد صورة أخرى...', 'info');
            return;
        }

        try {
            this.setGenerating(true);
            
            // Enhance prompt for better results
            const enhancedPrompt = this.enhancePrompt(prompt);
            
            // Generate image
            const imageData = await this.callGenerationAPI(enhancedPrompt);
            
            // Process and save image
            const imageRecord = await this.saveImage(imageData, prompt, enhancedPrompt);
            
            this.images.unshift(imageRecord);
            this.generationHistory.push({
                prompt,
                enhancedPrompt,
                timestamp: new Date(),
                settings: { ...this.settings }
            });

            this.updateUI();
            window.app.showNotification('تم توليد الصورة بنجاح!', 'success');
            
        } catch (error) {
            console.error('Generation error:', error);
            window.app.showNotification('فشل في توليد الصورة: ' + error.message, 'error');
        } finally {
            this.setGenerating(false);
        }
    }

    enhancePrompt(basePrompt) {
        const enhancements = {
            'artist': ', professional art, high quality, detailed, masterpiece',
            'photography': ', professional photography, high resolution, detailed, sharp focus',
            'digital': ', digital art, concept art, trending on artstation, highly detailed',
            'realistic': ', photorealistic, ultra detailed, 8k resolution, professional photography'
        };

        // Check for style keywords
        let enhanced = basePrompt;
        for (const [keyword, enhancement] of Object.entries(enhancements)) {
            if (basePrompt.toLowerCase().includes(keyword)) {
                enhanced += enhancement;
                break;
            }
        }

        // Add general quality boosters
        if (!enhanced.includes('high quality')) {
            enhanced += ', high quality, detailed, professional';
        }

        // Add negative prompt for better results
        const negativePrompt = 'low quality, blurry, distorted, ugly, bad anatomy, extra limbs, poorly drawn hands';
        
        return { positive: enhanced, negative: negativePrompt };
    }

    async callGenerationAPI(promptData) {
        // In a real implementation, this would call actual AI APIs
        // For demo purposes, we'll simulate the process
        
        const loadingSteps = [
            'تحليل الوصف...',
            'إعداد النماذج...',
            'توليد الصورة...',
            'تحسين الجودة...',
            'إنهاء العملية...'
        ];

        for (let i = 0; i < loadingSteps.length; i++) {
            await this.delay(800);
            this.updateGenerationProgress((i + 1) / loadingSteps.length * 100, loadingSteps[i]);
        }

        // Simulate API call with realistic response
        return await this.simulateAPICall(promptData);
    }

    async simulateAPICall(promptData) {
        // Simulate network delay
        await this.delay(2000 + Math.random() * 3000);
        
        // In real implementation, this would be actual API response
        // For demo, create a canvas with generated content
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        
        // Create a gradient background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        const colors = this.getRandomColors();
        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(1, colors[1]);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add some visual elements
        this.addVisualElements(ctx, canvas.width, canvas.height);
        
        // Add prompt text
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Generated with AI', canvas.width/2, 50);
        ctx.fillText(promptData.positive.substring(0, 50) + '...', canvas.width/2, canvas.height - 50);
        
        return {
            url: canvas.toDataURL(),
            revised_prompt: promptData.positive
        };
    }

    getRandomColors() {
        const colorPairs = [
            ['#667eea', '#764ba2'],
            ['#f093fb', '#f5576c'],
            ['#4facfe', '#00f2fe'],
            ['#43e97b', '#38f9d7'],
            ['#fa709a', '#fee140'],
            ['#a8edea', '#fed6e3'],
            ['#ff9a9e', '#fecfef'],
            ['#fec163', '#de6163']
        ];
        
        return colorPairs[Math.floor(Math.random() * colorPairs.length)];
    }

    addVisualElements(ctx, width, height) {
        // Add some abstract shapes
        const shapes = Math.floor(Math.random() * 5) + 3;
        
        for (let i = 0; i < shapes; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 100 + 50;
            const opacity = Math.random() * 0.3 + 0.1;
            
            ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
            
            if (Math.random() > 0.5) {
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillRect(x - size/2, y - size/2, size, size);
            }
        }
    }

    async saveImage(imageData, originalPrompt, enhancedPrompt) {
        const imageRecord = {
            id: this.generateId(),
            url: imageData.url,
            originalPrompt,
            enhancedPrompt: enhancedPrompt.positive,
            negativePrompt: enhancedPrompt.negative,
            settings: { ...this.settings },
            timestamp: new Date().toISOString(),
            isFavorite: false,
            metadata: {
                size: this.settings.size,
                quality: this.settings.quality,
                style: this.settings.style,
                model: this.settings.model
            }
        };

        // Save to localStorage for persistence
        const storedImages = JSON.parse(localStorage.getItem('ai_images') || '[]');
        storedImages.unshift(imageRecord);
        
        // Keep only last 50 images
        if (storedImages.length > 50) {
            storedImages.splice(50);
        }
        
        localStorage.setItem('ai_images', JSON.stringify(storedImages));
        
        return imageRecord;
    }

    // ===================================================================
    // إدارة الصور
    // Image Management
    // ===================================================================

    loadUserImages() {
        const storedImages = JSON.parse(localStorage.getItem('ai_images') || '[]');
        this.images = storedImages;
        this.favoriteImages = storedImages.filter(img => img.isFavorite);
    }

    toggleFavorite(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (image) {
            image.isFavorite = !image.isFavorite;
            this.updateImageInStorage(image);
            this.updateUI();
            
            const message = image.isFavorite ? 'تمت إضافتها للمفضلة' : 'تم إزالتها من المفضلة';
            window.app.showNotification(message, 'success');
        }
    }

    downloadImage(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (image) {
            const link = document.createElement('a');
            link.href = image.url;
            link.download = `ai-image-${imageId}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            window.app.showNotification('تم تحميل الصورة', 'success');
        }
    }

    deleteImage(imageId) {
        if (confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
            this.images = this.images.filter(img => img.id !== imageId);
            this.updateStorage();
            this.updateUI();
            window.app.showNotification('تم حذف الصورة', 'info');
        }
    }

    async regenerateImage(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (image) {
            // Set the prompt and regenerate
            const promptInput = document.getElementById('image-prompt');
            if (promptInput) {
                promptInput.value = image.originalPrompt;
            }
            
            this.updateSettings(image.settings);
            await this.generateImage();
        }
    }

    async createVariation(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (image) {
            const variationPrompt = `${image.originalPrompt}, variation, different angle, artistic interpretation`;
            const promptInput = document.getElementById('image-prompt');
            if (promptInput) {
                promptInput.value = variationPrompt;
            }
            
            await this.generateImage();
        }
    }

    // ===================================================================
    // واجهة المستخدم
    // User Interface
    // ===================================================================

    updateUI() {
        this.updateGenerationProgress(0);
        this.renderImages();
        this.renderFavorites();
        this.renderHistory();
    }

    updateGenerationProgress(progress, status = '') {
        const progressEl = document.getElementById('generation-progress');
        const statusEl = document.getElementById('generation-status');
        
        if (progressEl) {
            progressEl.style.width = `${progress}%`;
        }
        
        if (statusEl) {
            statusEl.textContent = status;
        }
    }

    setGenerating(generating) {
        this.isGenerating = generating;
        const generateBtn = document.getElementById('generate-btn');
        const promptInput = document.getElementById('image-prompt');
        
        if (generateBtn) {
            generateBtn.disabled = generating;
            generateBtn.textContent = generating ? 'جاري التوليد...' : 'توليد صورة';
        }
        
        if (promptInput) {
            promptInput.disabled = generating;
        }
    }

    renderImages() {
        const container = document.getElementById('generated-images');
        if (!container) return;

        container.innerHTML = this.images.map(image => `
            <div class="image-card" data-image-id="${image.id}">
                <div class="image-container">
                    <img src="${image.url}" alt="${image.originalPrompt}" loading="lazy">
                    <div class="image-overlay">
                        <div class="image-actions">
                            <button class="action-btn download-image" data-image-id="${image.id}" title="تحميل">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2m1 15h-2v-2h2m0-4h-2V7h2z"/>
                                </svg>
                            </button>
                            <button class="action-btn favorite-image ${image.isFavorite ? 'favorited' : ''}" data-image-id="${image.id}" title="${image.isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                                </svg>
                            </button>
                            <button class="action-btn regenerate-image" data-image-id="${image.id}" title="إعادة توليد">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/>
                                </svg>
                            </button>
                            <button class="action-btn variation-image" data-image-id="${image.id}" title="إنشاء متغير">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                                </svg>
                            </button>
                            <button class="action-btn delete-image" data-image-id="${image.id}" title="حذف">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="image-info">
                    <p class="image-prompt" title="${image.originalPrompt}">${this.truncateText(image.originalPrompt, 50)}</p>
                    <div class="image-meta">
                        <span class="image-date">${this.formatDate(image.timestamp)}</span>
                        <span class="image-size">${image.metadata.size}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderFavorites() {
        const container = document.getElementById('favorite-images');
        if (!container) return;

        const favorites = this.images.filter(img => img.isFavorite);
        
        if (favorites.length === 0) {
            container.innerHTML = '<p class="empty-message">لا توجد صور مفضلة بعد</p>';
            return;
        }

        container.innerHTML = favorites.map(image => `
            <div class="favorite-image-card" data-image-id="${image.id}">
                <img src="${image.url}" alt="${image.originalPrompt}" loading="lazy">
                <div class="favorite-overlay">
                    <p class="favorite-prompt">${this.truncateText(image.originalPrompt, 30)}</p>
                    <button class="btn btn-sm btn-outline" onclick="window.AIGenerator.toggleFavorite('${image.id}')">
                        إزالة من المفضلة
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderHistory() {
        const container = document.getElementById('generation-history');
        if (!container) return;

        if (this.generationHistory.length === 0) {
            container.innerHTML = '<p class="empty-message">لا توجد محاولات توليد بعد</p>';
            return;
        }

        container.innerHTML = this.generationHistory.slice(0, 10).map((item, index) => `
            <div class="history-item">
                <div class="history-content">
                    <p class="history-prompt">${this.truncateText(item.prompt, 60)}</p>
                    <div class="history-meta">
                        <span class="history-date">${this.formatDate(item.timestamp)}</span>
                        <span class="history-model">${item.settings.model}</span>
                    </div>
                </div>
                <button class="btn btn-sm btn-outline" onclick="window.AIGenerator.useHistoryPrompt(${index})">
                    استخدام
                </button>
            </div>
        `).join('');
    }

    // ===================================================================
    // المساعدة والاقتراحات
    // Help and Suggestions
    // ===================================================================

    showPromptSuggestions(input) {
        const suggestions = this.getPromptSuggestions(input);
        // Implementation for showing suggestions dropdown
    }

    getPromptSuggestions(input) {
        const categories = {
            'فن': [
                'لوحة فنية رقمية، منظر طبيعي، ألوان زاهية',
                'صورة فوتوغرافية، بورتريه، إضاءة احترافية',
                'فن حديث، تجريد، خطوط ملونة'
            ],
            'طبيعة': [
                'منظر طبيعي، جبال، غروب الشمس',
                'غابة سحرية، أشجار كثيفة، ضباب',
                'شاطئ، أمواج، رمال ذهبية'
            ],
            'معمار': [
                'مبنى حديث، زجاج ومعادن، تصميم معاصر',
                'قصر عربي، زخارف إسلامية، فناء داخلي',
                'مدينة مستقبلية، مباني طائرة، أضواء نيون'
            ],
            'خيال': [
                'مخلوقات خيالية، تنانين، غرف سحرية',
                'مركبة فضائية، كواكب، نجوم',
                'عالم خيالي، جبال عائمة، قلاع'
            ]
        };

        // Return suggestions that match the input
        const suggestions = [];
        for (const [category, prompts] of Object.entries(categories)) {
            if (input.toLowerCase().includes(category.toLowerCase()) || input.length < 2) {
                suggestions.push(...prompts.slice(0, 1));
            }
        }
        
        return suggestions.slice(0, 6);
    }

    useHistoryPrompt(index) {
        const historyItem = this.generationHistory[index];
        if (historyItem) {
            const promptInput = document.getElementById('image-prompt');
            if (promptInput) {
                promptInput.value = historyItem.prompt;
                promptInput.focus();
            }
        }
    }

    // ===================================================================
    // المزامنة والتخزين
    // Synchronization and Storage
    // ===================================================================

    async syncWithServer() {
        if (!window.app.isOnline) return;

        try {
            // Sync with cloud storage
            if (window.CloudStorage) {
                await window.CloudStorage.saveUserData('ai_images', this.images);
            }
        } catch (error) {
            console.error('Sync error:', error);
        }
    }

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        localStorage.setItem('ai_generator_settings', JSON.stringify(this.settings));
    }

    updateImageInStorage(updatedImage) {
        const storedImages = JSON.parse(localStorage.getItem('ai_images') || '[]');
        const index = storedImages.findIndex(img => img.id === updatedImage.id);
        
        if (index !== -1) {
            storedImages[index] = updatedImage;
            localStorage.setItem('ai_images', JSON.stringify(storedImages));
        }
    }

    updateStorage() {
        localStorage.setItem('ai_images', JSON.stringify(this.images));
    }

    clearData() {
        this.images = [];
        this.generationHistory = [];
        this.favoriteImages = [];
        localStorage.removeItem('ai_images');
        localStorage.removeItem('ai_generator_settings');
    }

    // ===================================================================
    // الأدوات المساعدة
    // Utility Functions
    // ===================================================================

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    truncateText(text, maxLength) {
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    handleImageDrop(e) {
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                // Process dropped image
                this.processDroppedImage(file);
            } else {
                window.app.showNotification('يرجى إسقاط ملف صورة صالح', 'warning');
            }
        }
    }

    async processDroppedImage(file) {
        // In a real implementation, this would analyze the dropped image
        // and suggest similar prompts for generation
        window.app.showNotification(`تم استقبال الصورة: ${file.name}`, 'info');
    }

    // ===================================================================
    // الواردات والصادرات
    // Import/Export
    // ===================================================================

    getAllImages() {
        return this.images;
    }

    async importImages(images) {
        this.images = [...images, ...this.images];
        this.updateStorage();
        this.updateUI();
    }
}

// Initialize when script loads
window.AIGenerator = new AIGenerator();