import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Settings, Globe, Mail, Lock, User, Phone, Loader2, Send, ChevronRight, CheckCircle2 } from 'lucide-react';
import './Login.css';
import Logo from './Logo';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

const Login = ({ onLogin, t, currentLang, onLanguageChange }) => {
    const [step, setStep] = useState(0); // 0: Welcome, 1: QR/Option, 2: Email/Pass, 3: Phone Entry, 4: OTP Verify
    const [mode, setMode] = useState('login'); // 'login' or 'sign-up'
    const [loading, setLoading] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: ''
    });

    const [recentLogins, setRecentLogins] = useState(() => {
        return JSON.parse(localStorage.getItem('recentAccounts') || '[]');
    });

    const saveRecentLogin = (emailOrPhone, name, user) => {
        const identifier = emailOrPhone || user?.email || user?.phone;
        const displayName = name || user?.user_metadata?.full_name || identifier.split('@')[0];
        const newAcc = {
            email: identifier,
            name: displayName,
            avatar: user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}`
        };
        const updated = [newAcc, ...recentLogins.filter(a => a.email !== identifier)].slice(0, 3);
        setRecentLogins(updated);
        localStorage.setItem('recentAccounts', JSON.stringify(updated));
    };

    const handleRecentLoginClick = (email) => {
        if (email.includes('@')) {
            setFormData({ ...formData, email, password: '' });
            setMode('login');
            setStep(2);
        } else {
            setFormData({ ...formData, phone: email });
            setStep(3);
        }
    };

    const [isSimulated, setIsSimulated] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const [selectedCountry, setSelectedCountry] = useState({ name: 'Uzbekistan', code: '+998', flag: '🇺🇿' });
    const countries = [
        { name: 'Uzbekistan', code: '+998', flag: '🇺🇿' },
        { name: 'Russia', code: '+7', flag: '🇷🇺' },
        { name: 'USA', code: '+1', flag: '🇺🇸' },
        { name: 'Turkey', code: '+90', flag: '🇹🇷' },
        { name: 'Germany', code: '+49', flag: '🇩🇪' },
    ];

    const CustomDropdown = () => (
        <div className="custom-dropdown-container">
            <div className="outline-input-group" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                <div className="outline-input-label">{t.country}</div>
                <div className="selected-country-display">
                    <span className="country-flag">{selectedCountry.flag}</span>
                    <span className="country-name">{selectedCountry.name}</span>
                </div>
                <div className={`select-arrow ${isDropdownOpen ? 'open' : ''}`}><ChevronRight size={18} /></div>
            </div>
            
            <AnimatePresence>
                {isDropdownOpen && (
                    <motion.div 
                        className="dropdown-options-list glass"
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="dropdown-options-inner">
                            {countries.map(c => (
                                <div 
                                    key={c.name} 
                                    className={`dropdown-option ${selectedCountry.name === c.name ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedCountry(c);
                                        setIsDropdownOpen(false);
                                    }}
                                >
                                    <span className="option-flag">{c.flag}</span>
                                    <span className="option-name">{c.name}</span>
                                    <span className="option-code">{c.code}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );

    const handleSendOTP = async (e) => {
        e.preventDefault();
        const fullPhone = selectedCountry.code + formData.phone.replace(/\s/g, '');
        if (formData.phone.length < 5) {
            toast.error('Please enter a valid phone number');
            return;
        }
        setLoading(true);
        setIsSimulated(false);
        try {
            const { error } = await supabase.auth.signInWithOtp({
                phone: fullPhone,
            });
            if (error) {
                if (error.message.includes('provider') || error.message.includes('not found')) {
                    // Fallback to simulation mode if Supabase SMS provider is not configured
                    console.warn('SMS provider not configured, switching to simulation mode');
                    toast.success('Simulation Mode: Use code 123456');
                    setIsSimulated(true);
                    setStep(4);
                    return;
                }
                throw error;
            }
            toast.success(t.otp_sent);
            setStep(4);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        if (otpCode.length < 6) {
            toast.error('Please enter the 6-digit code');
            return;
        }
        setLoading(true);
        const fullPhone = selectedCountry.code + formData.phone.replace(/\s/g, '');
        try {
            if (isSimulated) {
                if (otpCode === '123456') {
                    // Mock a successful login object
                    const mockUser = {
                        id: 'demo-user-' + fullPhone,
                        phone: fullPhone,
                        user_metadata: {
                            full_name: `User ${fullPhone.slice(-4)}`
                        }
                    };
                    toast.success('Login successful (Demo Mode)!');
                    const fullName = mockUser.user_metadata.full_name;
                    saveRecentLogin(fullPhone, fullName, mockUser);
                    onLogin(fullName, mockUser);
                } else {
                    toast.error(t.invalid_code);
                }
                return;
            }

            const { data, error } = await supabase.auth.verifyOtp({
                phone: fullPhone,
                token: otpCode,
                type: 'sms',
            });
            if (error) throw error;
            if (data.user) {
                toast.success('Login successful!');
                const fullName = data.user.user_metadata?.full_name || `User ${fullPhone.slice(-4)}`;
                saveRecentLogin(fullPhone, fullName, data.user);
                onLogin(fullName, data.user);
            }
        } catch (error) {
            toast.error(t.invalid_code || error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (mode === 'sign-up') {
                if (!formData.name || !formData.email || !formData.password || !formData.phone) {
                    toast.error('Please fill in all fields');
                    setLoading(false);
                    return;
                }

                const { data, error } = await supabase.auth.signUp({
                    email: formData.email,
                    password: formData.password,
                    options: {
                        data: {
                            full_name: formData.name,
                            phone_number: formData.phone,
                        },
                    },
                });

                if (error) throw error;

                if (data.user) {
                    toast.success('Registration successful!');
                    saveRecentLogin(formData.email, formData.name, data.user);
                    onLogin(formData.name, data.user);
                }
            } else {
                // Login mode
                if (!formData.email || !formData.password) {
                    toast.error('Please enter email and password');
                    setLoading(false);
                    return;
                }

                const { data, error } = await supabase.auth.signInWithPassword({
                    email: formData.email,
                    password: formData.password,
                });

                if (error) throw error;

                if (data.user) {
                    toast.success('Login successful!');
                    const fullName = data.user.user_metadata?.full_name || data.user.email.split('@')[0];
                    saveRecentLogin(formData.email, fullName, data.user);
                    onLogin(fullName, data.user);
                }
            }
        } catch (error) {
            console.error('Auth error:', error.message);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setMode(prev => (prev === 'login' ? 'sign-up' : 'login'));
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <motion.div
                        className="login-step welcome-step"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="premium-logo-wrapper">
                            <div className="logo-glow"></div>
                            <Logo size={100} />
                        </div>
                        
                        <div className="welcome-text">
                            <h1>{t.welcome_to_pc}</h1>
                            <p>{t.login_subtitle}</p>
                        </div>

                        {recentLogins.length > 0 && (
                            <div className="recent-logins-container">
                                <span className="recent-badge">{t.recent_accounts}</span>
                                <div className="recent-logins-list">
                                    {recentLogins.map((acc, idx) => (
                                        <motion.div 
                                            key={idx} 
                                            className="recent-login-card" 
                                            onClick={() => handleRecentLoginClick(acc.email)}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <div className="recent-avatar-wrapper">
                                                <img src={acc.avatar} alt="avatar" />
                                                <div className="online-indicator"></div>
                                            </div>
                                            <div className="recent-login-info">
                                                <span className="recent-name">{acc.name}</span>
                                                <span className="recent-email">{acc.email}</span>
                                            </div>
                                            <div className="recent-action">
                                                <ChevronRight size={18} />
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="welcome-actions">
                            <motion.button 
                                className="premium-btn-primary" 
                                onClick={() => setStep(1)}
                                whileHover={{ scale: 1.02, boxShadow: "0 10px 25px rgba(51, 161, 222, 0.4)" }}
                                whileTap={{ scale: 0.98 }}
                            >
                                {t.start_messaging}
                            </motion.button>
                            
                            <button className="lang-toggle-btn" onClick={() => {
                                let next;
                                if (currentLang === 'uz') next = 'en';
                                else if (currentLang === 'en') next = 'ru';
                                else next = 'uz';
                                onLanguageChange(next);
                            }}>
                                <Globe size={16} />
                                {currentLang === 'uz' ? 'English' : currentLang === 'en' ? 'Русский' : 'O\'zbek'}
                            </button>
                        </div>
                    </motion.div>
                );
            case 1:
                return (
                    <motion.div
                        className="login-step qr-step"
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -40, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="step-header">
                            <button className="icon-btn" onClick={() => setStep(0)}><ArrowLeft size={22} /></button>
                            <span className="step-title">{t.auth_title}</span>
                            <button className="icon-btn"><Settings size={22} /></button>
                        </div>

                        <div className="qr-content">
                            <motion.div 
                                className="qr-container"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                            >
                                <div className="qr-scanner-overlay"></div>
                                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=pulsechat_auth&color=1a1a1a&bgcolor=ffffff`} alt="QR" className="qr-image" />
                            </motion.div>

                            <h2 className="qr-title">{t.scan_qr}</h2>
                            
                            <ul className="premium-instructions">
                                <li>
                                    <span className="instruction-num">1</span>
                                    {t.qr_step_1}
                                </li>
                                <li>
                                    <span className="instruction-num">2</span>
                                    {t.qr_step_2}
                                </li>
                                <li>
                                    <span className="instruction-num">3</span>
                                    {t.qr_step_3}
                                </li>
                            </ul>

                            <div className="auth-divider">
                                <span>{t.or_continue_with}</span>
                            </div>

                            <div className="auth-options">
                                <motion.button 
                                    className="outline-btn" 
                                    onClick={() => { setMode('login'); setStep(2); }}
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    {t.sign_in}
                                </motion.button>
                                <motion.button 
                                    className="outline-btn primary" 
                                    onClick={() => setStep(3)}
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    {t.phone_auth_title}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                );
            case 2:
                return (
                    <motion.div
                        className="login-step form-step"
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -40, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="step-header">
                            <button className="icon-btn" onClick={() => setStep(1)}><ArrowLeft size={22} /></button>
                            <span className="step-title">{mode === 'login' ? t.sign_in : t.sign_up}</span>
                            <div style={{ width: 22 }}></div>
                        </div>

                        <div className="form-content">
                            <div className="form-header-text">
                                <h2>{mode === 'login' ? t.welcome_back : t.create_account}</h2>
                                <p>{mode === 'login' ? t.welcome_back_desc : t.create_account_desc}</p>
                            </div>

                            <form className="premium-form" onSubmit={handleSubmit}>
                                <AnimatePresence mode="popLayout">
                                    {mode === 'sign-up' && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0, y: -10 }}
                                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                                            exit={{ opacity: 0, height: 0, y: -10 }}
                                            className="signup-fields"
                                        >
                                            <div className="input-field-wrapper">
                                                <User className="input-icon" size={20} />
                                                <input
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    required={mode === 'sign-up'}
                                                    placeholder={t.name_placeholder}
                                                />
                                            </div>
                                            <div className="input-field-wrapper">
                                                <Phone className="input-icon" size={20} />
                                                <input
                                                    type="tel"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    required={mode === 'sign-up'}
                                                    placeholder={t.phone_placeholder}
                                                />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="input-field-wrapper">
                                    <Mail className="input-icon" size={20} />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                        placeholder={t.email_placeholder}
                                    />
                                </div>
                                <div className="input-field-wrapper">
                                    <Lock className="input-icon" size={20} />
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                        placeholder={t.password_placeholder}
                                    />
                                </div>

                                <motion.button 
                                    type="submit" 
                                    className="premium-btn-primary full" 
                                    disabled={loading}
                                    whileHover={!loading ? { scale: 1.02, boxShadow: "0 10px 25px rgba(51, 161, 222, 0.4)" } : {}}
                                    whileTap={!loading ? { scale: 0.98 } : {}}
                                >
                                    {loading ? <Loader2 className="animate-spin" size={24} /> : (mode === 'login' ? t.sign_in : t.sign_up)}
                                </motion.button>
                            </form>

                            <div className="form-footer">
                                <p>
                                    {mode === 'login' ? t.dont_have_account : t.already_have_account}
                                    <button type="button" className="switch-mode-btn" onClick={toggleMode}>
                                        {mode === 'login' ? t.sign_up_now : t.sign_in}
                                    </button>
                                </p>
                            </div>
                        </div>
                    </motion.div>
                );
            case 3: // Phone Entry (Telegram-like)
                return (
                    <motion.div
                        className="login-step form-step"
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -40, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="step-header">
                            <button className="icon-btn" onClick={() => setStep(1)}><ArrowLeft size={22} /></button>
                            <span className="step-title">{t.phone_auth_title}</span>
                            <div style={{ width: 22 }}></div>
                        </div>

                        <div className="form-content">
                            <div className="form-header-text">
                                <h2>{t.your_phone}</h2>
                                <p>{t.welcome_back_desc}</p>
                            </div>

                            <form className="telegram-form" onSubmit={handleSendOTP}>
                                <CustomDropdown />

                                <div className="outline-input-group phone-input-row">
                                    <div className="outline-input-label">{t.phone_placeholder}</div>
                                    <div className="phone-prefix">
                                        <span>{selectedCountry.code}</span>
                                    </div>
                                    <input
                                        type="tel"
                                        className="outline-input"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                                        required
                                        placeholder="-- --- -- --"
                                        autoFocus
                                    />
                                    <div className="input-icon-right">
                                        <div className="country-indicator-icon">
                                            <Globe size={20} />
                                        </div>
                                    </div>
                                </div>

                                <motion.button 
                                    type="submit" 
                                    className="premium-btn-primary full" 
                                    disabled={loading}
                                    style={{ marginTop: '20px' }}
                                    whileHover={!loading ? { scale: 1.02, boxShadow: "0 10px 25px rgba(51, 161, 222, 0.4)" } : {}}
                                    whileTap={!loading ? { scale: 0.98 } : {}}
                                >
                                    {loading ? <Loader2 className="animate-spin" size={24} /> : t.continue_btn}
                                </motion.button>
                            </form>
                        </div>
                    </motion.div>
                );
            case 4: // OTP Verification
                return (
                    <motion.div
                        className="login-step form-step"
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -40, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="step-header">
                            <button className="icon-btn" onClick={() => setStep(3)}><ArrowLeft size={22} /></button>
                            <span className="step-title">{t.confirm_code}</span>
                            <div style={{ width: 22 }}></div>
                        </div>

                        <div className="form-content">
                            <div className="form-header-text">
                                <h2>{t.enter_code}</h2>
                                <p>{t.otp_sent} to <b>{selectedCountry.code} {formData.phone}</b></p>
                            </div>

                            <form className="premium-form" onSubmit={handleVerifyOTP}>
                                <div className="input-field-wrapper">
                                    <Lock className="input-icon" size={20} />
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={otpCode}
                                        onChange={(e) => setOtpCode(e.target.value)}
                                        required
                                        placeholder="123456"
                                        style={{ textAlign: 'center', letterSpacing: '8px', fontSize: '24px' }}
                                        autoFocus
                                    />
                                </div>

                                <motion.button 
                                    type="submit" 
                                    className="premium-btn-primary full" 
                                    disabled={loading}
                                    whileHover={!loading ? { scale: 1.02, boxShadow: "0 10px 25px rgba(51, 161, 222, 0.4)" } : {}}
                                    whileTap={!loading ? { scale: 0.98 } : {}}
                                >
                                    {loading ? <Loader2 className="animate-spin" size={24} /> : t.confirm_code}
                                </motion.button>
                            </form>

                            <div className="form-footer">
                                <button type="button" className="switch-mode-btn" onClick={() => setStep(3)}>
                                    Resend code
                                </button>
                            </div>
                        </div>
                    </motion.div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="premium-login-container">
            <div className="ambient-background">
                <div className="ambient-orb orb-1"></div>
                <div className="ambient-orb orb-2"></div>
                <div className="ambient-orb orb-3"></div>
                <div className="glass-overlay"></div>
            </div>

            <motion.div 
                className="premium-login-window"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="login-window-inner">
                    <AnimatePresence mode="wait">
                        {renderStep()}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;

