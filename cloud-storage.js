/**
 * نظام التخزين السحابي المتقدم
 * Advanced Cloud Storage System
 * 
 * نظام متكامل لحفظ البيانات والمزامنة مع الخوادم السحابية
 * Integrated system for data storage and cloud server synchronization
 */

class CloudStorage {
    constructor() {
        this.cloudData = {};
        this.syncStatus = 'idle'; // 'idle', 'syncing', 'error', 'success'
        this.autoSync = true;
        this.syncInterval = 30000; // 30 seconds
        this.maxStorage = 1024 * 1024 * 1024; // 1GB
        this.usedStorage = 0;
        this.syncQueue = [];
        this.conflictResolution = 'latest'; // 'latest', 'manual', 'merge'
        this.encryptionEnabled = true;
        this.compressionEnabled = true;
        
        this.init();
    }

    init() {
        this.loadCloudData();
        this.setupEventListeners();
        this.startAutoSync();
        this.updateStorageUI();
        
        console.log('نظام التخزين السحابي جاهز - Cloud Storage Ready');
    }

    // ===================================================================
    // إدارة المزامنة والبيانات
    // Data Management and Synchronization
    // ===================================================================

    async saveUserData(dataType, data) {
        if (!this.currentUser) {
            throw new Error('يجب تسجيل الدخول أولاً');
        }

        const timestamp = new Date().toISOString();
        const recordId = this.generateId();
        
        const dataRecord = {
            id: recordId,
            userId: this.currentUser.id,
            type: dataType,
            data: data,
            timestamp: timestamp,
            size: this.calculateDataSize(data),
            compressed: this.compressionEnabled,
            encrypted: this.encryptionEnabled,
            version: this.getNextVersion(dataType)
        };

        // Add to sync queue
        this.syncQueue.push({
            action: 'save',
            data: dataRecord
        });

        // Process sync queue
        await this.processSyncQueue();

        // Store locally as backup
        this.localData[dataType] = dataRecord;
        this.updateStorage();
        
        return dataRecord;
    }

    async getUserData(dataType, userId = null) {
        const targetUserId = userId || this.currentUser?.id;
        
        if (!targetUserId) {
            return null;
        }

        // Try to get from cloud first
        if (this.isOnline) {
            try {
                const cloudRecord = await this.fetchFromCloud(dataType, targetUserId);
                if (cloudRecord) {
                    return this.processCloudData(cloudRecord);
                }
            } catch (error) {
                console.error('Cloud fetch error:', error);
            }
        }

        // Fallback to local data
        return this.getLocalData(dataType);
    }

    async deleteUserData(dataType, userId = null) {
        const targetUserId = userId || this.currentUser?.id;
        
        if (!targetUserId) {
            return false;
        }

        // Add to sync queue for deletion
        this.syncQueue.push({
            action: 'delete',
            data: { type: dataType, userId: targetUserId }
        });

        await this.processSyncQueue();

        // Remove from local storage
        delete this.localData[dataType];
        this.updateStorage();

        return true;
    }

    async processSyncQueue() {
        if (this.syncQueue.length === 0) return;

        this.setSyncStatus('syncing');

        const processedItems = [];
        
        while (this.syncQueue.length > 0) {
            const item = this.syncQueue.shift();
            
            try {
                switch (item.action) {
                    case 'save':
                        await this.syncSave(item.data);
                        break;
                    case 'delete':
                        await this.syncDelete(item.data);
                        break;
                }
                processedItems.push({ ...item, status: 'success' });
            } catch (error) {
                console.error('Sync item error:', error);
                processedItems.push({ ...item, status: 'error', error: error.message });
            }
        }

        this.setSyncStatus('success');
        this.updateSyncHistory(processedItems);
        
        // Clear queue
        this.syncQueue = [];
    }

    async syncSave(dataRecord) {
        // Simulate cloud API call
        await this.delay(500 + Math.random() * 1000);
        
        // In real implementation, this would call actual cloud API
        this.cloudData[`${dataRecord.userId}_${dataRecord.type}`] = dataRecord;
        
        // Update storage usage
        this.usedStorage += dataRecord.size;
    }

    async syncDelete(deleteData) {
        // Simulate cloud API call
        await this.delay(300);
        
        // Remove from cloud data
        delete this.cloudData[`${deleteData.userId}_${deleteData.type}`];
    }

    async fetchFromCloud(dataType, userId) {
        // Simulate cloud fetch
        await this.delay(1000);
        
        return this.cloudData[`${userId}_${dataType}`] || null;
    }

    processCloudData(cloudRecord) {
        // Decrypt if necessary
        if (cloudRecord.encrypted) {
            // In real implementation, decrypt the data
            console.log('Decrypting data...');
        }

        // Decompress if necessary
        if (cloudRecord.compressed) {
            // In real implementation, decompress the data
            console.log('Decompressing data...');
        }

        return cloudRecord.data;
    }

    // ===================================================================
    // إدارة التخزين والمساحة
    // Storage and Space Management
    // ===================================================================

    calculateDataSize(data) {
        const jsonString = JSON.stringify(data);
        return new Blob([jsonString]).size;
    }

    getStorageInfo() {
        return {
            used: this.usedStorage,
            available: this.maxStorage - this.usedStorage,
            total: this.maxStorage,
            percentage: (this.usedStorage / this.maxStorage) * 100
        };
    }

    async cleanupOldData() {
        // Remove old sync history
        const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
        const cutoffTime = new Date(Date.now() - maxAge).toISOString();

        // Clean sync history
        if (this.syncHistory) {
            this.syncHistory = this.syncHistory.filter(item => 
                new Date(item.timestamp) > new Date(cutoffTime)
            );
        }

        // Clean up expired cloud data
        for (const [key, record] of Object.entries(this.cloudData)) {
            if (new Date(record.timestamp) < new Date(cutoffTime)) {
                delete this.cloudData[key];
                this.usedStorage -= record.size;
            }
        }

        this.updateStorage();
    }

    // ===================================================================
    // واجهة المستخدم والأحداث
    // User Interface and Events
    // ===================================================================

    setupEventListeners() {
        // Sync controls
        document.addEventListener('click', (e) => {
            if (e.target.matches('.sync-now-btn')) {
                this.manualSync();
            } else if (e.target.matches('.auto-sync-toggle')) {
                this.toggleAutoSync();
            } else if (e.target.matches('.storage-cleanup-btn')) {
                this.cleanupOldData();
            } else if (e.target.matches('.export-data-btn')) {
                this.exportAllData();
            } else if (e.target.matches('.import-data-btn')) {
                this.importData();
            } else if (e.target.matches('.storage-settings-btn')) {
                this.showStorageSettings();
            }
        });

        // Storage usage update
        setInterval(() => {
            this.updateStorageUI();
        }, 5000); // Update every 5 seconds
    }

    manualSync() {
        if (this.syncStatus === 'syncing') {
            window.app.showNotification('المزامنة قيد التشغيل بالفعل', 'info');
            return;
        }

        this.processSyncQueue().then(() => {
            window.app.showNotification('تمت المزامنة بنجاح', 'success');
        }).catch((error) => {
            window.app.showNotification('فشل في المزامنة: ' + error.message, 'error');
        });
    }

    toggleAutoSync() {
        this.autoSync = !this.autoSync;
        
        const toggle = document.querySelector('.auto-sync-toggle');
        if (toggle) {
            toggle.textContent = this.autoSync ? 'إيقاف المزامنة التلقائية' : 'تفعيل المزامنة التلقائية';
            toggle.classList.toggle('active', this.autoSync);
        }

        this.updateStorage();
        window.app.showNotification(
            this.autoSync ? 'تم تفعيل المزامنة التلقائية' : 'تم إيقاف المزامنة التلقائية',
            'success'
        );
    }

    showStorageSettings() {
        const settings = `
            <div class="storage-settings">
                <div class="setting-group">
                    <label>
                        <input type="checkbox" id="encryption-toggle" ${this.encryptionEnabled ? 'checked' : ''}>
                        تشفير البيانات
                    </label>
                </div>
                <div class="setting-group">
                    <label>
                        <input type="checkbox" id="compression-toggle" ${this.compressionEnabled ? 'checked' : ''}>
                        ضغط البيانات
                    </label>
                </div>
                <div class="setting-group">
                    <label>فاصل المزامنة (ثانية):</label>
                    <input type="number" id="sync-interval" value="${this.syncInterval / 1000}" min="10" max="300">
                </div>
                <div class="setting-group">
                    <label>حل التعارضات:</label>
                    <select id="conflict-resolution">
                        <option value="latest" ${this.conflictResolution === 'latest' ? 'selected' : ''}>أحدث إصدار</option>
                        <option value="manual" ${this.conflictResolution === 'manual' ? 'selected' : ''}>يدوي</option>
                        <option value="merge" ${this.conflictResolution === 'merge' ? 'selected' : ''}>دمج</option>
                    </select>
                </div>
            </div>
        `;

        if (window.app) {
            window.app.showModal('storage-settings', 'إعدادات التخزين السحابي', settings);
            
            // Add event listeners for settings
            setTimeout(() => {
                document.getElementById('encryption-toggle').addEventListener('change', (e) => {
                    this.encryptionEnabled = e.target.checked;
                });
                
                document.getElementById('compression-toggle').addEventListener('change', (e) => {
                    this.compressionEnabled = e.target.checked;
                });
                
                document.getElementById('sync-interval').addEventListener('change', (e) => {
                    this.syncInterval = parseInt(e.target.value) * 1000;
                    this.updateStorage();
                });
                
                document.getElementById('conflict-resolution').addEventListener('change', (e) => {
                    this.conflictResolution = e.target.value;
                    this.updateStorage();
                });
            }, 100);
        }
    }

    // ===================================================================
    // واجهة التخزين السحابي
    // Cloud Storage Interface
    // ===================================================================

    renderStorageInterface() {
        const container = document.getElementById('cloud-storage-interface');
        if (!container) return;

        const storageInfo = this.getStorageInfo();
        const syncStatusClass = `sync-status ${this.syncStatus}`;

        container.innerHTML = `
            <div class="storage-dashboard">
                <div class="storage-header">
                    <h2>التخزين السحابي</h2>
                    <div class="sync-controls">
                        <button class="btn btn-primary sync-now-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                            </svg>
                            مزامنة الآن
                        </button>
                        <button class="btn ${this.autoSync ? 'active' : ''} auto-sync-toggle">
                            ${this.autoSync ? 'إيقاف' : 'تفعيل'} المزامنة التلقائية
                        </button>
                    </div>
                </div>

                <div class="storage-stats">
                    <div class="stat-card">
                        <h3>المساحة المستخدمة</h3>
                        <div class="storage-meter">
                            <div class="storage-fill" style="width: ${storageInfo.percentage}%"></div>
                        </div>
                        <p class="storage-details">
                            ${this.formatFileSize(storageInfo.used)} من ${this.formatFileSize(storageInfo.total)}
                        </p>
                    </div>
                    
                    <div class="stat-card">
                        <h3>حالة المزامنة</h3>
                        <div class="${syncStatusClass}">
                            ${this.getSyncStatusIcon()}
                            <span>${this.getSyncStatusText()}</span>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <h3>العناصر المحفوظة</h3>
                        <div class="data-stats">
                            <div class="stat-item">
                                <span class="stat-label">الصور المولدة</span>
                                <span class="stat-value">${this.getDataCount('ai_images')}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">عناصر المكتبة</span>
                                <span class="stat-value">${this.getDataCount('library_items')}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">ملفات المستخدم</span>
                                <span class="stat-value">${this.getUserFilesCount()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="storage-actions">
                    <button class="btn btn-outline storage-cleanup-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                        تنظيف البيانات القديمة
                    </button>
                    
                    <button class="btn btn-outline export-data-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                        </svg>
                        تصدير البيانات
                    </button>
                    
                    <button class="btn btn-outline import-data-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M9,13H11V17H9V13M13,13H15V17H13V13M17,13H19V17H17V13Z"/>
                        </svg>
                        استيراد البيانات
                    </button>
                    
                    <button class="btn btn-outline storage-settings-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.22,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.22,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.68 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/>
                        </svg>
                        الإعدادات
                    </button>
                </div>

                <div class="recent-syncs">
                    <h3>سجل المزامنة الأخيرة</h3>
                    <div class="sync-history">
                        ${this.renderSyncHistory()}
                    </div>
                </div>
            </div>
        `;
    }

    renderSyncHistory() {
        if (!this.syncHistory || this.syncHistory.length === 0) {
            return '<p class="empty-message">لا توجد مزامنة حتى الآن</p>';
        }

        return this.syncHistory.slice(0, 5).map(item => `
            <div class="sync-item">
                <div class="sync-icon ${item.status}">
                    ${item.status === 'success' ? '✓' : item.status === 'error' ? '✗' : '↻'}
                </div>
                <div class="sync-content">
                    <p class="sync-action">${this.getSyncActionText(item)}</p>
                    <span class="sync-time">${this.formatDate(item.timestamp)}</span>
                </div>
            </div>
        `).join('');
    }

    // ===================================================================
    // تصدير واستيراد البيانات
    // Data Export and Import
    // ===================================================================

    async exportAllData() {
        if (!this.currentUser) {
            window.app.showNotification('يجب تسجيل الدخول أولاً', 'warning');
            return;
        }

        try {
            const exportData = {
                user: this.currentUser,
                timestamp: new Date().toISOString(),
                data: {}
            };

            // Get all user data types
            const dataTypes = ['ai_images', 'library_items', 'user_preferences', 'sync_history'];
            
            for (const dataType of dataTypes) {
                const data = await this.getUserData(dataType);
                if (data) {
                    exportData.data[dataType] = data;
                }
            }

            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `granada-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            window.app.showNotification('تم تصدير البيانات بنجاح', 'success');
        } catch (error) {
            console.error('Export error:', error);
            window.app.showNotification('فشل في تصدير البيانات', 'error');
        }
    }

    async importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const text = await file.text();
                const data = JSON.parse(text);
                
                if (!data.data || !data.timestamp) {
                    throw new Error('ملف غير صحيح');
                }

                // Process each data type
                for (const [dataType, content] of Object.entries(data.data)) {
                    await this.saveUserData(dataType, content);
                }

                window.app.showNotification('تم استيراد البيانات بنجاح', 'success');
                
                // Refresh all components
                if (window.app) {
                    window.app.syncWithServer();
                }
            } catch (error) {
                console.error('Import error:', error);
                window.app.showNotification('فشل في استيراد البيانات: ' + error.message, 'error');
            }
        };
        
        input.click();
    }

    // ===================================================================
    // إدارة الحالة
    // State Management
    // ===================================================================

    setSyncStatus(status) {
        this.syncStatus = status;
        this.updateStorageUI();
    }

    getSyncStatusText() {
        const statusMap = {
            'idle': 'جاهز',
            'syncing': 'جاري المزامنة...',
            'error': 'خطأ في المزامنة',
            'success': 'تمت المزامنة'
        };
        return statusMap[this.syncStatus] || 'غير معروف';
    }

    getSyncStatusIcon() {
        const iconMap = {
            'idle': '⚡',
            'syncing': '🔄',
            'error': '❌',
            'success': '✅'
        };
        return iconMap[this.syncStatus] || '❓';
    }

    updateSyncHistory(items) {
        if (!this.syncHistory) {
            this.syncHistory = [];
        }
        
        this.syncHistory.unshift(...items.map(item => ({
            ...item,
            timestamp: new Date().toISOString()
        })));
        
        // Keep only last 20 items
        this.syncHistory = this.syncHistory.slice(0, 20);
        
        this.updateStorage();
    }

    updateStorageUI() {
        const storageInfo = this.getStorageInfo();
        const syncStatus = document.querySelector('.sync-status');
        
        if (syncStatus) {
            syncStatus.className = `sync-status ${this.syncStatus}`;
            syncStatus.innerHTML = `
                ${this.getSyncStatusIcon()}
                <span>${this.getSyncStatusText()}</span>
            `;
        }

        const storageFill = document.querySelector('.storage-fill');
        if (storageFill) {
            storageFill.style.width = `${storageInfo.percentage}%`;
        }

        const storageDetails = document.querySelector('.storage-details');
        if (storageDetails) {
            storageDetails.textContent = `${this.formatFileSize(storageInfo.used)} من ${this.formatFileSize(storageInfo.total)}`;
        }
    }

    startAutoSync() {
        if (!this.autoSync) return;

        setInterval(() => {
            if (this.syncQueue.length > 0 && this.syncStatus === 'idle') {
                this.processSyncQueue();
            }
        }, this.syncInterval);
    }

    // ===================================================================
    // التخزين المحلي
    // Local Storage
    // ===================================================================

    loadCloudData() {
        const stored = localStorage.getItem('cloud_storage_data');
        if (stored) {
            try {
                const data = JSON.parse(stored);
                this.cloudData = data.cloudData || {};
                this.usedStorage = data.usedStorage || 0;
                this.syncHistory = data.syncHistory || [];
                this.localData = data.localData || {};
                this.autoSync = data.autoSync !== false;
                this.syncInterval = data.syncInterval || 30000;
                this.conflictResolution = data.conflictResolution || 'latest';
                this.encryptionEnabled = data.encryptionEnabled !== false;
                this.compressionEnabled = data.compressionEnabled !== false;
            } catch (error) {
                console.error('Error loading cloud data:', error);
                this.initializeDefaultData();
            }
        } else {
            this.initializeDefaultData();
        }
    }

    initializeDefaultData() {
        this.cloudData = {};
        this.usedStorage = 0;
        this.syncHistory = [];
        this.localData = {};
        this.autoSync = true;
        this.syncInterval = 30000;
        this.conflictResolution = 'latest';
        this.encryptionEnabled = true;
        this.compressionEnabled = true;
    }

    updateStorage() {
        const data = {
            cloudData: this.cloudData,
            usedStorage: this.usedStorage,
            syncHistory: this.syncHistory,
            localData: this.localData,
            autoSync: this.autoSync,
            syncInterval: this.syncInterval,
            conflictResolution: this.conflictResolution,
            encryptionEnabled: this.encryptionEnabled,
            compressionEnabled: this.compressionEnabled
        };
        
        localStorage.setItem('cloud_storage_data', JSON.stringify(data));
    }

    getLocalData(dataType) {
        return this.localData[dataType]?.data || null;
    }

    // ===================================================================
    // الأدوات المساعدة
    // Utility Functions
    // ===================================================================

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    getNextVersion(dataType) {
        return Date.now();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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

    getSyncActionText(item) {
        const actionMap = {
            'save': 'حفظ البيانات',
            'delete': 'حذف البيانات',
            'update': 'تحديث البيانات'
        };
        return actionMap[item.action] || 'عملية غير معروفة';
    }

    getDataCount(dataType) {
        const data = this.getLocalData(dataType);
        if (Array.isArray(data)) {
            return data.length;
        } else if (data && typeof data === 'object') {
            return Object.keys(data).length;
        }
        return 0;
    }

    getUserFilesCount() {
        // Count all user data files
        let count = 0;
        for (const [key, record] of Object.entries(this.cloudData)) {
            if (record.userId === this.currentUser?.id) {
                count++;
            }
        }
        return count;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ===================================================================
    // APIs العامة
    // Public APIs
    // ===================================================================

    refreshStorage() {
        this.renderStorageInterface();
        this.updateStorageUI();
    }

    clearData() {
        this.cloudData = {};
        this.localData = {};
        this.usedStorage = 0;
        this.syncHistory = [];
        localStorage.removeItem('cloud_storage_data');
    }

    // Getters for other components
    get isOnline() {
        return navigator.onLine;
    }

    get currentUser() {
        return window.app?.currentUser || null;
    }
}

// Initialize when script loads
window.CloudStorage = new CloudStorage();