import React from 'react';
import { ArrowLeft, Trash2, Shield, User, MapPin, Mail, Phone, Languages, Camera, Globe, LogOut } from 'lucide-react';
import { toast } from 'react-hot-toast';
import './ProfileView.css';

const ProfileView = ({ user, onBack, onDeleteChat, isMe, onUpdateUser, t, onLogout }) => {
    if (!user) return null;

    const languages = [
        { code: 'uz', name: 'O\'zbekcha', flag: '🇺🇿' },
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'ru', name: 'Русский', flag: '🇷🇺' },
        { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
        { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
        { code: 'fr', name: 'Français', flag: '🇫🇷' },
        { code: 'es', name: 'Español', flag: '🇪🇸' },
        { code: 'ar', name: 'العربية', flag: '🇸🇦' },
        { code: 'zh', name: '中文', flag: '🇨🇳' },
        { code: 'jp', name: '日本語', flag: '🇯🇵' },
        { code: 'kr', name: '한국어', flag: '🇰🇷' },
    ];

    const handleLanguageChange = (langCode) => {
        localStorage.setItem('appLanguage', langCode);
        // Refresh to apply translations
        window.location.reload();
    };

    const handleAvatarChange = () => {
        if (!isMe) return;
        const newSeed = Math.random().toString(36).substring(7);
        const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${newSeed}`;
        onUpdateUser({ ...user, avatar: newAvatar });
    };

    return (
        <div className="profile-view-container glass">
            <div className="profile-header">
                <button className="back-btn" onClick={onBack}><ArrowLeft /></button>
                <h2>{isMe ? t.my_profile : t.contact_profile}</h2>
            </div>

            <div className="profile-content">
                <div className="profile-main-info">
                    <div className="avatar-wrapper" onClick={handleAvatarChange}>
                        <img src={user.avatar} alt={user.name} className="large-avatar" />
                        {isMe && <div className="avatar-overlay"><Camera size={24} /></div>}
                    </div>
                    <h1
                        contentEditable={isMe}
                        onBlur={(e) => isMe && onUpdateUser({ ...user, name: e.target.innerText })}
                        suppressContentEditableWarning={true}
                        title={isMe ? "Click to edit name" : ""}
                    >
                        {user.name}
                    </h1>
                    <p className="status-tag">{user.status || t.active_now}</p>
                </div>

                <div className="profile-details">
                    <div className="detail-item">
                        <Mail size={20} />
                        <div>
                            <p className="detail-label">{t.email}</p>
                            <p className="detail-value">{user.email || t.no_email}</p>
                        </div>
                    </div>
                    <div className="detail-item">
                        <Phone size={20} />
                        <div>
                            <p className="detail-label">{t.phone}</p>
                            <p
                                className="detail-value"
                                contentEditable={isMe}
                                onBlur={(e) => isMe && onUpdateUser({ ...user, phone_number: e.target.innerText })}
                                suppressContentEditableWarning={true}
                                style={{ cursor: isMe ? 'text' : 'default', borderBottom: isMe ? '1px dashed #ccc' : 'none' }}
                            >
                                {user.phone_number || t.not_available}
                            </p>
                        </div>
                    </div>
                </div>

                {isMe ? (
                    <div className="profile-actions" style={{ marginTop: 'auto', paddingTop: '20px' }}>
                        <button className="danger-btn" onClick={onLogout}>
                            <LogOut size={20} />
                            {t?.log_out || 'Log Out'}
                        </button>
                    </div>
                ) : (
                    <div className="profile-actions">
                        <button className="danger-btn" onClick={onDeleteChat}>
                            <Trash2 size={20} />
                            {t?.chat_deleted || 'Delete Chat'}
                        </button>
                        <button className="secondary-btn">
                            <Shield size={20} />
                            {t.block_user}
                        </button>
                    </div>
                )}
            </div>
        </div >
    );
};

export default ProfileView;
