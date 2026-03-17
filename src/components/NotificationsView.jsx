import React from 'react';
import { ArrowLeft, Bell, MessageSquare, Heart, UserPlus } from 'lucide-react';
import './NotificationsView.css';

const NotificationsView = ({ onBack }) => {
    const notifications = []; // Removed fake notifications

    return (
        <div className="notifications-view-container glass">
            <div className="notifications-header">
                <button className="back-btn" onClick={onBack}><ArrowLeft /></button>
                <h2>Notifications</h2>
            </div>

            <div className="notifications-content">
                {notifications.length > 0 ? (
                    notifications.map(notif => (
                        <div key={notif.id} className="notification-item">
                            <div className="notif-icon">{notif.icon}</div>
                            <div className="notif-text">
                                <p>{notif.text}</p>
                                <span>{notif.time}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-notif">
                        <Bell size={48} opacity={0.3} />
                        <p>No new notifications</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsView;
