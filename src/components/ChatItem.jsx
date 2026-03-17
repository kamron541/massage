import React from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import './ChatItem.css';

const ChatItem = ({ contact, onClick, active, onDelete }) => {
    const handleDelete = (e) => {
        e.stopPropagation();
        onDelete(contact.id);
    };

    return (
        <motion.div
            className={`chat-item ${active ? 'active' : ''}`}
            onClick={onClick}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            <div className="avatar-container">
                <img src={contact.avatar} alt={contact.name} className="avatar" />
                {contact.status === 'online' && <div className="online-dot" />}
            </div>
            <div className="chat-info">
                <div className="chat-info-top">
                    <span className="contact-name">{contact.name}</span>
                    <span className="timestamp">{contact.timestamp}</span>
                </div>
                <div className="chat-info-bottom">
                    <span className="last-message">{contact.lastMessage}</span>
                    {contact.unread > 0 && <div className="unread-badge">{contact.unread}</div>}
                    <div className="chat-item-actions">
                        <button className="chat-delete-btn" onClick={handleDelete} title="Delete Chat">
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ChatItem;
