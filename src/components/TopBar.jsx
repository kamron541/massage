import React from 'react';
import { Phone, Video, Info, Maximize2, Minimize2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import './TopBar.css';

const TopBar = ({ contact, onViewProfile, onStartCall, onToggleSidebar, isSidebarHidden }) => {
    return (
        <div className="top-bar glass">
            <div className="top-bar-left">
                <button className="icon-btn toggle-sidebar" onClick={onToggleSidebar} title={isSidebarHidden ? "Show Sidebar" : "Hide Sidebar"}>
                    {isSidebarHidden ? <Maximize2 size={20} /> : <Minimize2 size={20} />}
                </button>
                <div className="contact-info" onClick={onViewProfile} style={{ cursor: 'pointer' }}>
                    <div className="top-bar-avatar-container">
                        <img src={contact.avatar} alt={contact.name} className="top-bar-avatar" />
                        {contact.status === 'online' && <div className="online-dot-small" />}
                    </div>
                    <div className="name-status">
                        <h3>{contact.name}</h3>
                        <span className="status-text">{contact.status === 'online' ? 'Active now' : contact.status === 'away' ? 'Away' : 'Offline'}</span>
                    </div>
                </div>
            </div>

            <div className="top-bar-actions">
                <button className="icon-btn" onClick={() => onStartCall('audio')} title="Audio Call">
                    <Phone size={20} />
                </button>
                <button className="icon-btn" onClick={() => onStartCall('video')} title="Video Call">
                    <Video size={20} />
                </button>
                <button className="icon-btn" onClick={onViewProfile} title="Info">
                    <Info size={20} />
                </button>
            </div>
        </div>
    );
};

export default TopBar;
