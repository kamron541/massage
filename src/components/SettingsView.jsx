import React, { useState } from 'react';
import { ArrowLeft, Bell, Lock, Eye, Monitor, HelpCircle, User, Star, Languages, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import './SettingsView.css';

const SettingsView = ({ onBack, t, user, onViewChange, toggleTheme }) => {
    const phoneNumber = user?.phone_number || '+998 77 334 45 45';
    const emailStr = user?.email || 'user@example.com';

    const handleItemClick = (id) => {
        switch (id) {
            case 'personal':
                onViewChange('profile');
                break;
            case 'notifications':
                onViewChange('notifications');
                break;
            case 'theme':
                toggleTheme();
                break;
            case 'security':
                toast.error(t.security + ' : Feature under development');
                break;
            case 'privacy':
                toast.info(t.privacy + ' : Your data is encrypted end-to-end');
                break;
            case 'help':
                window.open('https://t.me/pulsechat_support', '_blank');
                break;
            default:
                break;
        }
    };

    const settingsGroups = [
        {
            title: t.account,
            items: [
                { id: 'personal', icon: <User size={18} />, label: t.personal_info, subvalue: phoneNumber },
                { id: 'security', icon: <Lock size={18} />, label: t.security, subvalue: emailStr }
            ]
        },
        {
            title: t.preferences,
            items: [
                { id: 'notifications', icon: <Bell size={18} />, label: t.notifications },
                { id: 'privacy', icon: <Eye size={18} />, label: t.privacy },
                { id: 'theme', icon: <Monitor size={18} />, label: t.display_theme }
            ]
        },
        {
            title: t.support,
            items: [
                { id: 'help', icon: <HelpCircle size={18} />, label: t.help_center }
            ]
        },
    ];

    const currentLang = localStorage.getItem('appLanguage') || 'uz';

    const renderLanguages = () => {
        const languages = [
            { code: 'uz', name: "O'zbekcha", flag: '🇺🇿' },
            { code: 'ru', name: 'Русский', flag: '🇷🇺' },
            { code: 'en', name: 'English', flag: '🇺🇸' },
        ];

        const handleLanguageChange = (langCode) => {
            localStorage.setItem('appLanguage', langCode);
            window.location.reload();
        };

        return (
            <div className="settings-group">
                <h3>{t?.language_section || 'Language'}</h3>
                <div className="languages-grid">
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            className={`lang-btn glass ${currentLang === lang.code ? 'active' : ''}`}
                            onClick={() => handleLanguageChange(lang.code)}
                        >
                            <span className="lang-flag">{lang.flag}</span>
                            <span className="lang-name">{lang.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    const [showPremium, setShowPremium] = useState(false);

    const handleNotifyAdmin = () => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 2000)),
            {
                loading: 'Admin xabardor qilinmoqda...',
                success: 'Xabar yuborildi! Admin tasdiqlashini kuting.',
                error: 'Xatolik yuz berdi.',
            }
        );
        // Simulate sending request to admin
        const requests = JSON.parse(localStorage.getItem('premium_requests') || '[]');
        requests.push({
            userId: user?.id,
            userName: user?.user_metadata?.full_name || 'Foydalanuvchi',
            timestamp: new Date().toISOString(),
            status: 'pending'
        });
        localStorage.setItem('premium_requests', JSON.stringify(requests));
        setShowPremium(false);
    };

    if (showPremium) {
        return (
            <div className="settings-view-container glass">
                <div className="settings-header">
                    <button className="back-btn" onClick={() => setShowPremium(false)}><ArrowLeft /></button>
                    <h2>Premium olish</h2>
                </div>
                <div className="premium-purchase-content">
                    <div className="card-payment-view">
                        <div className="card-illustration">
                            <div className="card-chip"></div>
                            <div className="card-number">8600 1234 5678 9012</div>
                            <div className="card-holder">PulseChat Card</div>
                            <div className="card-brand">UzCard / Humo</div>
                        </div>
                        <div className="payment-instructions">
                            <p>To'lovni amalga oshirish uchun yuqoridagi karta raqamiga <b>50,000 UZS</b> yuboring va "Adminga xabar berish" tugmasini bosing.</p>
                        </div>
                        <button className="premium-btn primary full" onClick={handleNotifyAdmin}>
                            Adminga xabar berish
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="settings-view-container glass">
            <div className="settings-header">
                <button className="back-btn" onClick={onBack}><ArrowLeft /></button>
                <h2>{t?.settings || 'Settings'}</h2>
            </div>

            <div className="settings-content">
                {/* Modern Premium Banner */}
                <div className="premium-banner">
                    <div className="premium-icon-wrapper">
                        <Star className="premium-star" size={32} fill="url(#premiumGrad)" stroke="none" />
                        <svg width="0" height="0">
                            <linearGradient id="premiumGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop stopColor="#ffb347" offset="0%" />
                                <stop stopColor="#ffcc33" offset="100%" />
                            </linearGradient>
                        </svg>
                    </div>
                    <div className="premium-info">
                        <h3>{t?.premium_title || 'PulseChat Premium'}</h3>
                        <p>{t?.premium_desc || 'Unlock exclusive features'}</p>
                    </div>
                    <button className="premium-btn" onClick={() => setShowPremium(true)}>
                        {t?.get_premium || 'Get Premium'}
                    </button>
                </div>

                {renderLanguages()}

                {settingsGroups.map((group, idx) => (
                    <div key={idx} className="settings-group">
                        <h3>{group.title}</h3>
                        <div className="settings-items">
                            {group.items.map((item, i) => (
                                <div key={i} className="settings-item" onClick={() => handleItemClick(item.id)}>
                                    <div className="item-left">
                                        <div className="settings-icon-box">{item.icon}</div>
                                        <div className="item-text-stack">
                                            <span>{item.label}</span>
                                            {item.subvalue && <span className="item-subvalue">{item.subvalue}</span>}
                                        </div>
                                    </div>
                                    <div className="item-arrow"><ChevronRight size={18} /></div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SettingsView;
