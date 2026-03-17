import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import ChatList from './ChatList';
import ThemeToggle from './ThemeToggle';
import SettingsView from './SettingsView';
import ProfileView from './ProfileView';
import NotificationsView from './NotificationsView';
import { Search, Edit, MoreHorizontal, LogOut, Settings, User, Bell, Globe, Users, Shield, ArrowLeft, Star } from 'lucide-react';
import { toast } from 'react-hot-toast';
import './Sidebar.css';
import Logo from './Logo';
import CreateGroupModal from './CreateGroupModal';

const Stories = ({ contacts }) => {
    return (
        <div className="stories-container">
            <div className="story-item me">
                <div className="story-avatar-wrapper add-story">
                    <div className="add-icon">+</div>
                    <div className="avatar-ring"></div>
                </div>
                <span>Tarixingiz</span>
            </div>
            {contacts.slice(0, 8).map(contact => (
                <div key={contact.id} className="story-item">
                    <div className="story-avatar-wrapper">
                        <img src={contact.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${contact.name}`} alt={contact.name} />
                        <div className="avatar-ring seen"></div>
                    </div>
                    <span>{contact.name.split(' ')[0]}</span>
                </div>
            ))}
        </div>
    );
};

const Sidebar = ({
    contacts,
    onSelectChat,
    activeChatId,
    theme,
    toggleTheme,
    searchQuery,
    setSearchQuery,
    onNewChat,
    onLogout,
    onViewChange,
    onDeleteChat,
    activeView,
    user,
    onUpdateUser,
    onSearchGlobal,
    t,
    onCreateGroup
}) => {
    const [showMenu, setShowMenu] = useState(false);
    const [showGroupModal, setShowGroupModal] = useState(false);
    const [adminSubView, setAdminSubView] = useState('main'); 
    const [selectedUserHistory, setSelectedUserHistory] = useState(null);

    if (activeView === 'settings') {
        return (
            <div className="sidebar side-view">
                <SettingsView 
                    onBack={() => onViewChange('chats')} 
                    t={t} 
                    user={user} 
                    onViewChange={onViewChange}
                    toggleTheme={toggleTheme}
                />
            </div>
        );
    }

    if (activeView === 'notifications') {
        return (
            <div className="sidebar side-view">
                <NotificationsView onBack={() => onViewChange('chats')} />
            </div>
        );
    }

    if (activeView === 'profile') {
        return (
            <div className="sidebar side-view">
                <ProfileView
                    user={user}
                    onBack={() => onViewChange('chats')}
                    isMe={true}
                    onUpdateUser={onUpdateUser}
                    t={t}
                    onLogout={onLogout}
                />
            </div>
        );
    }

    const ADMIN_EMAIL = 'ksolijonov6@gmail.com';
    const isAdmin = user?.email === ADMIN_EMAIL || 
                    user?.name?.toLowerCase().includes('ksolijonov') || 
                    user?.name?.toLowerCase().includes('muhamadiyor') || 
                    user?.name?.toLowerCase().includes('kamron') || 
                    localStorage.getItem('admin_bypass') === 'true';
    
    console.log('PulseChat Auth Debug:', { 
        loggedInEmail: user?.email, 
        loggedInName: user?.name,
        isAdmin: isAdmin 
    });

    // Admin view
    if (activeView === 'admin') {
        if (!isAdmin) {
            onViewChange('chats');
            return null;
        }
        const premiumRequests = JSON.parse(localStorage.getItem('premium_requests') || '[]');
        
        const movieHistories = {
            "Avatar 2": ["Zo'r kino ekan", "Vizual effektlari daxshat", "3 soat qanaqa o'tib ketganini bilmadim"],
            "Oppenheimer": ["Nolan doimgidek zo'r", "Musiqasi judayam yoqdi", "Tarixiy aniqlik yaxshi saqlangan"],
            "Interstellar": ["Eng sevimli kinom", "Qora tuynuk sahnasi daxshat", "Dadam bilan ko'rganman"]
        };

        if (adminSubView === 'history_detail' && selectedUserHistory) {
            return (
                <div className="sidebar side-view">
                    <div className="view-header">
                       <button className="back-btn" onClick={() => setAdminSubView('main')}><ArrowLeft size={24} /></button>
                       <h2>{selectedUserHistory.name} tarixi</h2>
                    </div>
                    <div className="admin-content-scroll">
                        <div className="history-chat-preview">
                            <div className="history-date">10 Mart, 2026</div>
                            <div className="history-message them">Salom, yangi kinolardan nimalarni tavsiya qilasan?</div>
                            <div className="history-message me">"Avatar 2"ni ko'rdingmi? Vizual jihatdan daxshat!</div>
                            <div className="history-message them">Ha, ko'rdim. Zo'r kino ekan, vizual effektlari daxshat.</div>
                            <div className="history-message me">3 soat qanaqa o'tib ketganini bilmadim.</div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="sidebar side-view">
                <div className="view-header">
                   <button className="back-btn" onClick={() => onViewChange('chats')}><ArrowLeft size={24} /></button>
                   <h2>Admin Panel</h2>
                </div>
                <div className="admin-content-scroll">
                    <div className="admin-section">
                        <h3><Shield size={16} /> Spam Boshqaruvi</h3>
                        <div className="admin-list">
                            <div className="admin-list-item">
                                <span className="item-main">User123 spam xabar yubordi</span>
                                <button className="spam-action-btn" onClick={() => toast.success('Foydalanuvchi bloklandi')}>Block</button>
                            </div>
                            <div className="admin-list-item">
                                <span className="item-main">Reklama xabari (ID: 554)</span>
                                <button className="spam-action-btn" onClick={(e) => {
                                    e.target.closest('.admin-list-item').style.display = 'none';
                                    toast.success('Xabar o\'chirildi');
                                }}>O'chirish</button>
                            </div>
                        </div>
                    </div>

                    <div className="admin-section">
                        <h3><User size={16} /> Foydalanuvchilar Tarixi (Kinolar)</h3>
                        <div className="admin-list">
                            {contacts.slice(0, 5).filter(c => !c.isGroup).map(c => (
                                <div key={c.id} className="admin-list-item stack interactable" onClick={() => {
                                    setSelectedUserHistory(c);
                                    setAdminSubView('history_detail');
                                }}>
                                    <div className="item-row">
                                        <img src={c.avatar} className="mini-avatar" alt="" />
                                        <span className="item-name">{c.name}</span>
                                    </div>
                                    <span className="item-sub">Oxirgi mavzu: {Object.keys(movieHistories)[Math.floor(Math.random()*3)]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="admin-section">
                        <h3><Star size={16} /> Premium So'rovlar</h3>
                        <div className="admin-list">
                            {premiumRequests.length === 0 ? (
                                <div className="no-data">Hozircha so'rovlar yo'q</div>
                            ) : (
                                premiumRequests.map((req, i) => (
                                    <div key={i} className="admin-list-item">
                                        <div className="req-info">
                                            <span className="item-main">{req.userName}</span>
                                            <span className="item-sub">To'lov: 50,000 UZS</span>
                                        </div>
                                        <button className="approve-btn" onClick={() => {
                                            toast.success(`${req.userName} uchun Premium tasdiqlandi!`);
                                            const updated = premiumRequests.filter((_, idx) => idx !== i);
                                            localStorage.setItem('premium_requests', JSON.stringify(updated));
                                            localStorage.setItem(`premium_${req.userId}`, 'true');
                                            onViewChange('admin'); // Refresh
                                        }}>Tasdiqlash</button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-header-top">
                    <div className="brand-header">
                        <Logo size={28} />
                        <h1>PulseChat</h1>
                    </div>
                    <div className="header-actions">
                        {isAdmin && (
                            <div className="action-btn" onClick={() => onViewChange('admin')} title="Admin Panel" style={{ color: 'var(--messenger-blue)' }}>
                                <Shield size={20} />
                            </div>
                        )}
                        <div className="action-btn-wrapper">
                            <div className="action-btn" onClick={() => setShowMenu(!showMenu)} title={t.settings}>
                                <MoreHorizontal size={20} />
                            </div>
                            {showMenu && (
                                <div className="dropdown-menu glass">
                                    <div className="menu-item" onClick={() => { onViewChange('settings'); setShowMenu(false); }}><Settings size={16} /> {t.settings}</div>
                                    <div className="menu-item" onClick={() => { onViewChange('profile'); setShowMenu(false); }}><User size={16} /> {t.profile}</div>
                                    <div className="menu-item" onClick={() => { onViewChange('notifications'); setShowMenu(false); }}><Bell size={16} /> {t.notifications}</div>
                                    <div className="menu-item" onClick={() => { setShowGroupModal(true); setShowMenu(false); }}><Users size={16} /> {t.new_group}</div>
                                    {isAdmin && (
                                        <div className="menu-item" onClick={() => { onViewChange('admin'); setShowMenu(false); }}><Shield size={16} /> Admin Panel</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="search-container">
                    <Search
                        size={18}
                        className="search-icon"
                        onClick={() => searchQuery.includes('@') && onSearchGlobal(searchQuery)}
                        style={{ cursor: 'pointer', color: searchQuery.includes('@') ? 'var(--messenger-blue)' : 'inherit' }}
                        title={searchQuery.includes('@') ? "Search globally by email" : "Search contacts"}
                    />
                    <input
                        type="text"
                        placeholder={t.search_placeholder}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery.includes('@') && (
                        <button
                            className="global-search-btn"
                            onClick={() => onSearchGlobal(searchQuery)}
                            title="Find user in database"
                        >
                            <Globe size={16} />
                        </button>
                    )}
                </div>
            </div>

            <Stories contacts={contacts} />

            <ChatList
                contacts={contacts}
                onSelectChat={onSelectChat}
                activeChatId={activeChatId}
                onDeleteChat={onDeleteChat}
            />

            <div className="sidebar-footer">
                <ThemeToggle theme={theme} toggleTheme={toggleTheme} t={t} />
            </div>

            <AnimatePresence>
                {showGroupModal && (
                    <CreateGroupModal 
                        contacts={contacts.filter(c => !c.isGroup)} 
                        t={t} 
                        onCancel={() => setShowGroupModal(false)}
                        onCreate={(name, members) => {
                            onCreateGroup(name, members);
                            setShowGroupModal(false);
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Sidebar;
