/**
 * نظام إدارة المستخدمين والمصادقة
 * User Management and Authentication System
 * 
 * نظام آمن ومتقدم لإدارة الحسابات والمصادقة
 * Secure and advanced account management and authentication system
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.authMethods = {
            local: this.authenticateLocal,
            google: this.authenticateGoogle,
            facebook: this.authenticateFacebook,
            github: this.authenticateGitHub
        };
        this.userData = {
            profile: {},
            preferences: {},
            activity: [],
            sessions: []
        };
        this.securitySettings = {
            twoFactorEnabled: false,
            sessionTimeout: 30, // minutes
            maxLoginAttempts: 5,
            lockoutDuration: 15 // minutes
        };
        this.init();
    }

    init() {
        this.loadStoredAuth();
        this.setupEventListeners();
        this.updateAuthUI();
        
        console.log('نظام المصادقة جاهز - Authentication System Ready');
    }

    // ===================================================================
    // واجهة المستخدم والأحداث
    // User Interface and Events
    // ===================================================================

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Register form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Auth method buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('.auth-method')) {
                const method = e.target.dataset.method;
                this.switchAuthMethod(method);
            } else if (e.target.matches('.login-btn')) {
                this.showLoginForm();
            } else if (e.target.matches('.register-btn')) {
                this.showRegisterForm();
            } else if (e.target.matches('.logout-btn')) {
                this.logout();
            } else if (e.target.matches('.profile-btn')) {
                this.showProfile();
            } else if (e.target.matches('.settings-btn')) {
                this.showSettings();
            } else if (e.target.matches('.security-btn')) {
                this.showSecurity();
            }
        });

        // Form validation
        this.setupFormValidation();
    }

    setupFormValidation() {
        const inputs = document.querySelectorAll('.auth-input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    // ===================================================================
    // المصادقة والدخول
    // Authentication and Login
    // ===================================================================

    async authenticate() {
        if (this.isAuthenticated && this.currentUser) {
            return true;
        }

        // Check if stored session is still valid
        if (this.validateStoredSession()) {
            return true;
        }

        // Show login form
        this.showLoginModal();
        return false;
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');
        const rememberMe = formData.get('remember-me') === 'on';

        if (!this.validateLoginInput(email, password)) {
            return;
        }

        try {
            this.setLoading(true);
            this.clearErrors();

            // Attempt login
            const user = await this.authenticateUser(email, password);
            
            if (user) {
                this.currentUser = user;
                this.isAuthenticated = true;
                this.storeAuth(user, rememberMe);
                this.updateAuthUI();
                this.hideLoginModal();
                
                // Log activity
                this.logActivity('login', { method: 'email', timestamp: new Date() });
                
                window.app.showNotification('تم تسجيل الدخول بنجاح', 'success');
                
                // Redirect to main app
                if (window.app) {
                    window.app.loadUserData();
                }
            } else {
                this.showError('login-error', 'بيانات الدخول غير صحيحة');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showError('login-error', 'حدث خطأ أثناء تسجيل الدخول');
        } finally {
            this.setLoading(false);
        }
    }

    async authenticateUser(email, password) {
        // Simulate authentication process
        await this.delay(1500);

        // Check against stored users or demo users
        const users = this.getStoredUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Create session
            const session = {
                id: this.generateId(),
                userId: user.id,
                startTime: new Date(),
                lastActivity: new Date(),
                expiresAt: new Date(Date.now() + this.securitySettings.sessionTimeout * 60 * 1000)
            };

            this.userData.sessions.push(session);
            this.storeUsers(users);

            return {
                ...user,
                currentSession: session
            };
        }

        return null;
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirm-password'),
            terms: formData.get('terms') === 'on'
        };

        if (!this.validateRegisterInput(userData)) {
            return;
        }

        try {
            this.setLoading(true);
            this.clearErrors();

            // Create new user
            const newUser = await this.createUser(userData);
            
            if (newUser) {
                this.currentUser = newUser;
                this.isAuthenticated = true;
                this.storeAuth(newUser, true);
                this.updateAuthUI();
                this.hideLoginModal();
                
                // Log activity
                this.logActivity('register', { method: 'email', timestamp: new Date() });
                
                window.app.showNotification('تم إنشاء الحساب بنجاح', 'success');
                
                // Redirect to main app
                if (window.app) {
                    window.app.loadUserData();
                }
            }
        } catch (error) {
            console.error('Register error:', error);
            this.showError('register-error', 'حدث خطأ أثناء إنشاء الحساب');
        } finally {
            this.setLoading(false);
        }
    }

    async createUser(userData) {
        // Simulate user creation process
        await this.delay(2000);

        const users = this.getStoredUsers();
        
        // Check if user already exists
        if (users.find(u => u.email === userData.email)) {
            this.showError('email-error', 'هذا البريد الإلكتروني مستخدم بالفعل');
            return null;
        }

        // Create new user
        const newUser = {
            id: this.generateId(),
            name: userData.name,
            email: userData.email,
            password: userData.password,
            avatar: this.generateAvatar(userData.name),
            createdAt: new Date().toISOString(),
            lastLogin: null,
            preferences: {
                language: 'ar',
                theme: 'auto',
                notifications: true,
                privacy: 'friends'
            },
            profile: {
                bio: '',
                location: '',
                website: '',
                socialLinks: {}
            }
        };

        users.push(newUser);
        this.storeUsers(users);

        return newUser;
    }

    logout() {
        if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
            // Clear current session
            if (this.currentUser?.currentSession) {
                this.logActivity('logout', { sessionId: this.currentUser.currentSession.id });
            }

            // Clear stored authentication
            localStorage.removeItem('granada_auth');
            sessionStorage.removeItem('granada_session');

            // Reset state
            this.currentUser = null;
            this.isAuthenticated = false;

            this.updateAuthUI();
            this.showLoginForm();
            
            window.app.showNotification('تم تسجيل الخروج', 'info');
        }
    }

    // ===================================================================
    // التحقق من صحة البيانات
    // Input Validation
    // ===================================================================

    validateLoginInput(email, password) {
        let isValid = true;

        if (!email) {
            this.showError('email-error', 'يرجى إدخال البريد الإلكتروني');
            isValid = false;
        } else if (!this.isValidEmail(email)) {
            this.showError('email-error', 'يرجى إدخال بريد إلكتروني صحيح');
            isValid = false;
        }

        if (!password) {
            this.showError('password-error', 'يرجى إدخال كلمة المرور');
            isValid = false;
        } else if (password.length < 6) {
            this.showError('password-error', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            isValid = false;
        }

        return isValid;
    }

    validateRegisterInput(userData) {
        let isValid = true;

        // Name validation
        if (!userData.name || userData.name.length < 2) {
            this.showError('name-error', 'يرجى إدخال اسم صحيح');
            isValid = false;
        }

        // Email validation
        if (!userData.email) {
            this.showError('email-error', 'يرجى إدخال البريد الإلكتروني');
            isValid = false;
        } else if (!this.isValidEmail(userData.email)) {
            this.showError('email-error', 'يرجى إدخال بريد إلكتروني صحيح');
            isValid = false;
        }

        // Password validation
        if (!userData.password) {
            this.showError('password-error', 'يرجى إدخال كلمة المرور');
            isValid = false;
        } else if (userData.password.length < 6) {
            this.showError('password-error', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            isValid = false;
        }

        // Confirm password
        if (userData.password !== userData.confirmPassword) {
            this.showError('confirm-password-error', 'كلمتا المرور غير متطابقتين');
            isValid = false;
        }

        // Terms agreement
        if (!userData.terms) {
            this.showError('terms-error', 'يرجى الموافقة على الشروط والأحكام');
            isValid = false;
        }

        return isValid;
    }

    validateField(input) {
        const value = input.value.trim();
        const fieldName = input.name;

        switch (fieldName) {
            case 'email':
                if (value && !this.isValidEmail(value)) {
                    this.showFieldError(input, 'بريد إلكتروني غير صحيح');
                    return false;
                }
                break;
            case 'password':
                if (value && value.length < 6) {
                    this.showFieldError(input, 'كلمة المرور قصيرة');
                    return false;
                }
                break;
            case 'name':
                if (value && value.length < 2) {
                    this.showFieldError(input, 'اسم قصير جداً');
                    return false;
                }
                break;
        }

        this.clearFieldError(input);
        return true;
    }

    // ===================================================================
    // واجهة المستخدم للمصادقة
    // Authentication UI
    // ===================================================================

    showLoginModal() {
        const modal = document.getElementById('auth-modal') || this.createAuthModal();
        modal.innerHTML = this.getLoginForm();
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    hideLoginModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    }

    createAuthModal() {
        const modal = document.createElement('div');
        modal.id = 'auth-modal';
        modal.className = 'modal auth-modal';
        modal.innerHTML = `
            <div class="modal-content auth-content">
                <div class="auth-header">
                    <h2>منصة غرناطة الشاملة</h2>
                    <p>مرحباً بك في المنصة الشاملة</p>
                </div>
                <div class="auth-body">
                    <!-- Dynamic content will be inserted here -->
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        return modal;
    }

    getLoginForm() {
        return `
            <div class="auth-forms">
                <div class="auth-tabs">
                    <button class="auth-tab active" data-tab="login">تسجيل الدخول</button>
                    <button class="auth-tab" data-tab="register">إنشاء حساب</button>
                </div>
                
                <div class="auth-form-container">
                    <form id="login-form" class="auth-form">
                        <div class="form-group">
                            <label for="login-email">البريد الإلكتروني</label>
                            <input type="email" id="login-email" name="email" class="auth-input" required>
                            <div class="field-error" id="email-error"></div>
                        </div>
                        
                        <div class="form-group">
                            <label for="login-password">كلمة المرور</label>
                            <input type="password" id="login-password" name="password" class="auth-input" required>
                            <div class="field-error" id="password-error"></div>
                        </div>
                        
                        <div class="form-group checkbox-group">
                            <label class="checkbox-label">
                                <input type="checkbox" name="remember-me">
                                <span class="checkmark"></span>
                                تذكرني
                            </label>
                        </div>
                        
                        <button type="submit" class="auth-submit-btn" id="login-submit">
                            <span class="btn-text">تسجيل الدخول</span>
                            <div class="loading-spinner"></div>
                        </button>
                        
                        <div class="auth-error" id="login-error"></div>
                    </form>
                    
                    <form id="register-form" class="auth-form" style="display: none;">
                        <div class="form-group">
                            <label for="register-name">الاسم الكامل</label>
                            <input type="text" id="register-name" name="name" class="auth-input" required>
                            <div class="field-error" id="name-error"></div>
                        </div>
                        
                        <div class="form-group">
                            <label for="register-email">البريد الإلكتروني</label>
                            <input type="email" id="register-email" name="email" class="auth-input" required>
                            <div class="field-error" id="email-error"></div>
                        </div>
                        
                        <div class="form-group">
                            <label for="register-password">كلمة المرور</label>
                            <input type="password" id="register-password" name="password" class="auth-input" required>
                            <div class="field-error" id="password-error"></div>
                        </div>
                        
                        <div class="form-group">
                            <label for="register-confirm">تأكيد كلمة المرور</label>
                            <input type="password" id="register-confirm" name="confirm-password" class="auth-input" required>
                            <div class="field-error" id="confirm-password-error"></div>
                        </div>
                        
                        <div class="form-group checkbox-group">
                            <label class="checkbox-label">
                                <input type="checkbox" name="terms" required>
                                <span class="checkmark"></span>
                                أوافق على <a href="#" class="auth-link">الشروط والأحكام</a>
                            </label>
                            <div class="field-error" id="terms-error"></div>
                        </div>
                        
                        <button type="submit" class="auth-submit-btn" id="register-submit">
                            <span class="btn-text">إنشاء حساب</span>
                            <div class="loading-spinner"></div>
                        </button>
                        
                        <div class="auth-error" id="register-error"></div>
                    </form>
                </div>
                
                <div class="auth-divider">
                    <span>أو</span>
                </div>
                
                <div class="social-auth">
                    <button class="social-btn google-btn" data-method="google">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        الدخول مع Google
                    </button>
                    
                    <button class="social-btn github-btn" data-method="github">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                        الدخول مع GitHub
                    </button>
                </div>
            </div>
        `;

        // Add tab switching functionality
        setTimeout(() => {
            const tabs = modal.querySelectorAll('.auth-tab');
            const forms = modal.querySelectorAll('.auth-form');
            
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    const targetTab = tab.dataset.tab;
                    
                    // Update tabs
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    
                    // Update forms
                    forms.forEach(f => f.style.display = 'none');
                    const targetForm = modal.querySelector(`#${targetTab}-form`);
                    if (targetForm) {
                        targetForm.style.display = 'block';
                    }
                });
            });
        }, 0);

        return modal.querySelector('.auth-body').innerHTML;
    }

    updateAuthUI() {
        const authElements = document.querySelectorAll('.auth-required');
        const userElements = document.querySelectorAll('.user-authenticated');
        
        if (this.isAuthenticated && this.currentUser) {
            // Show authenticated state
            authElements.forEach(el => el.style.display = 'none');
            userElements.forEach(el => el.style.display = 'block');
            
            // Update user info
            this.updateUserDisplay();
        } else {
            // Show unauthenticated state
            authElements.forEach(el => el.style.display = 'block');
            userElements.forEach(el => el.style.display = 'none');
        }
    }

    updateUserDisplay() {
        if (!this.currentUser) return;

        // Update user name
        const userNameElements = document.querySelectorAll('.user-name');
        userNameElements.forEach(el => {
            el.textContent = this.currentUser.name;
        });

        // Update user avatar
        const userAvatarElements = document.querySelectorAll('.user-avatar');
        userAvatarElements.forEach(el => {
            if (this.currentUser.avatar) {
                el.innerHTML = `<img src="${this.currentUser.avatar}" alt="${this.currentUser.name}">`;
            } else {
                el.innerHTML = `<div class="avatar-placeholder">${this.currentUser.name.charAt(0)}</div>`;
            }
        });
    }

    // ===================================================================
    // إعدادات الأمان
    // Security Settings
    // ===================================================================

    async enableTwoFactor() {
        if (!this.currentUser) return;

        try {
            // Generate 2FA secret
            const secret = this.generate2FASecret();
            const qrCode = this.generateQRCode(secret);

            // Show 2FA setup modal
            this.show2FASetupModal(secret, qrCode);
        } catch (error) {
            console.error('2FA setup error:', error);
            window.app.showNotification('فشل في إعداد التحقق الثنائي', 'error');
        }
    }

    async validate2FACode(code) {
        if (!this.currentUser?.twoFASecret) return false;

        // In real implementation, validate against TOTP
        // For demo, accept any 6-digit code
        return /^\d{6}$/.test(code);
    }

    // ===================================================================
    // إدارة البيانات والتخزين
    // Data Management and Storage
    // ===================================================================

    storeAuth(user, rememberMe) {
        const authData = {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                preferences: user.preferences
            },
            session: {
                startTime: new Date().toISOString(),
                expiresAt: new Date(Date.now() + this.securitySettings.sessionTimeout * 60 * 1000).toISOString()
            }
        };

        if (rememberMe) {
            localStorage.setItem('granada_auth', JSON.stringify(authData));
        } else {
            sessionStorage.setItem('granada_session', JSON.stringify(authData));
        }
    }

    loadStoredAuth() {
        // Try to load from localStorage first
        let authData = localStorage.getItem('granada_auth');
        if (!authData) {
            // Try sessionStorage
            authData = sessionStorage.getItem('granada_session');
        }

        if (authData) {
            try {
                const data = JSON.parse(authData);
                
                // Check if session is still valid
                if (this.isValidSession(data.session)) {
                    this.currentUser = data.user;
                    this.isAuthenticated = true;
                } else {
                    // Clear expired session
                    this.clearStoredAuth();
                }
            } catch (error) {
                console.error('Error loading stored auth:', error);
                this.clearStoredAuth();
            }
        }
    }

    validateStoredSession() {
        if (!this.currentUser) return false;

        // Check session timeout
        const sessionData = this.getSessionData();
        if (!sessionData) return false;

        return this.isValidSession(sessionData);
    }

    getSessionData() {
        const sessionData = localStorage.getItem('granada_auth') || sessionStorage.getItem('granada_session');
        return sessionData ? JSON.parse(sessionData).session : null;
    }

    isValidSession(session) {
        if (!session?.expiresAt) return false;
        return new Date(session.expiresAt) > new Date();
    }

    clearStoredAuth() {
        localStorage.removeItem('granada_auth');
        sessionStorage.removeItem('granada_session');
    }

    // ===================================================================
    // إدارة المستخدمين
    // User Management
    // ===================================================================

    getStoredUsers() {
        return JSON.parse(localStorage.getItem('granada_users') || '[]');
    }

    storeUsers(users) {
        localStorage.setItem('granada_users', JSON.stringify(users));
    }

    // ===================================================================
    // الأنشطة والسجلات
    // Activity and Logging
    // ===================================================================

    logActivity(action, details = {}) {
        if (!this.currentUser) return;

        const activity = {
            id: this.generateId(),
            userId: this.currentUser.id,
            action,
            details,
            timestamp: new Date().toISOString(),
            ip: this.getClientIP(),
            userAgent: navigator.userAgent
        };

        this.userData.activity.unshift(activity);
        
        // Keep only last 100 activities
        if (this.userData.activity.length > 100) {
            this.userData.activity = this.userData.activity.slice(0, 100);
        }

        this.storeUserData();
    }

    // ===================================================================
    // أدوات مساعدة
    // Utility Functions
    // ===================================================================

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    generateAvatar(name) {
        // Generate avatar from name using canvas
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');

        // Generate colors from name
        const colors = this.getColorsFromName(name);
        const gradient = ctx.createLinearGradient(0, 0, 100, 100);
        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(1, colors[1]);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 100, 100);

        // Add initial letter
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(name.charAt(0).toUpperCase(), 50, 50);

        return canvas.toDataURL();
    }

    getColorsFromName(name) {
        const hash = name.split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);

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

        return colorPairs[Math.abs(hash) % colorPairs.length];
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Error handling
    showError(elementId, message) {
        const errorEl = document.getElementById(elementId);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
    }

    clearErrors() {
        const errorEls = document.querySelectorAll('.field-error, .auth-error');
        errorEls.forEach(el => {
            el.textContent = '';
            el.style.display = 'none';
        });
    }

    showFieldError(input, message) {
        const errorEl = input.parentNode.querySelector('.field-error');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
        input.classList.add('error');
    }

    clearFieldError(input) {
        const errorEl = input.parentNode.querySelector('.field-error');
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.style.display = 'none';
        }
        input.classList.remove('error');
    }

    setLoading(loading) {
        const submitBtns = document.querySelectorAll('.auth-submit-btn');
        submitBtns.forEach(btn => {
            btn.disabled = loading;
            const spinner = btn.querySelector('.loading-spinner');
            if (spinner) {
                spinner.style.display = loading ? 'inline-block' : 'none';
            }
            const text = btn.querySelector('.btn-text');
            if (text) {
                text.textContent = loading ? 'جاري المعالجة...' : (btn.id === 'login-submit' ? 'تسجيل الدخول' : 'إنشاء حساب');
            }
        });
    }

    // Placeholder functions for real implementation
    generate2FASecret() { return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; }
    generateQRCode(secret) { return `data:image/svg+xml;base64,${btoa('<svg>QR Code</svg>')}`; }
    getClientIP() { return '127.0.0.1'; }
    show2FASetupModal(secret, qrCode) { /* Implementation for 2FA setup */ }
    switchAuthMethod(method) { /* Implementation for social auth */ }
    showLoginForm() { /* Implementation */ }
    showRegisterForm() { /* Implementation */ }
    showProfile() { /* Implementation */ }
    showSettings() { /* Implementation */ }
    showSecurity() { /* Implementation */ }
    storeUserData() { /* Implementation */ }
}

// Initialize when script loads
window.AuthManager = new AuthManager();