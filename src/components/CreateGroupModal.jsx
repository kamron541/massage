import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Check, Search } from 'lucide-react';
import './LogoutModal.css'; // Reusing modal base styles if possible, or create a new one

const CreateGroupModal = ({ contacts, onCreate, onCancel, t }) => {
    const [groupName, setGroupName] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const toggleUser = (userId) => {
        setSelectedUsers(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId) 
                : [...prev, userId]
        );
    };

    const handleCreate = () => {
        if (!groupName.trim()) {
            alert(t.group_name + ' required');
            return;
        }
        if (selectedUsers.length < 1) {
            alert('Select at least one member');
            return;
        }
        onCreate(groupName, selectedUsers);
    };

    const filteredContacts = contacts.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <motion.div 
                className="modal-content glass group-modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
            >
                <div className="modal-header">
                    <h2>{t.new_group}</h2>
                    <button className="close-btn" onClick={onCancel}><X size={20} /></button>
                </div>

                <div className="group-form">
                    <div className="group-input-wrapper">
                        <Users size={20} className="input-icon" />
                        <input 
                            type="text" 
                            placeholder={t.group_name} 
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className="member-selection">
                        <div className="member-search">
                            <Search size={16} />
                            <input 
                                type="text" 
                                placeholder={t.search_placeholder}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        
                        <div className="contacts-mini-list">
                            {filteredContacts.map(contact => (
                                <div 
                                    key={contact.id} 
                                    className={`member-item ${selectedUsers.includes(contact.id) ? 'selected' : ''}`}
                                    onClick={() => toggleUser(contact.id)}
                                >
                                    <img src={contact.avatar} alt="" className="mini-avatar" />
                                    <span className="mini-name">{contact.name}</span>
                                    <div className="checkbox">
                                        {selectedUsers.includes(contact.id) && <Check size={14} />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="modal-btn cancel" onClick={onCancel}>{t.cancel}</button>
                    <button className="modal-btn confirm" onClick={handleCreate}>{t.create_group}</button>
                </div>
            </motion.div>

            <style jsx>{`
                .group-modal {
                    width: 400px;
                    max-height: 80vh;
                    display: flex;
                    flex-direction: column;
                }
                .group-form {
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }
                .group-input-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .group-input-wrapper .input-icon {
                    position: absolute;
                    left: 12px;
                    color: var(--text-secondary);
                }
                .group-input-wrapper input {
                    width: 100%;
                    padding: 12px 12px 12px 40px;
                    border-radius: 10px;
                    border: 1px solid var(--border);
                    background: rgba(255,255,255,0.05);
                    color: var(--text-primary);
                    font-size: 1rem;
                }
                .member-selection {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .member-search {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px 12px;
                    background: rgba(255,255,255,0.05);
                    border-radius: 8px;
                    border: 1px solid var(--border);
                }
                .member-search input {
                    background: none;
                    border: none;
                    color: var(--text-primary);
                    width: 100%;
                }
                .contacts-mini-list {
                    max-height: 250px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }
                .member-item {
                    display: flex;
                    align-items: center;
                    padding: 8px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: background 0.2s;
                    gap: 12px;
                }
                .member-item:hover {
                    background: rgba(255,255,255,0.05);
                }
                .member-item.selected {
                    background: rgba(56, 189, 248, 0.1);
                }
                .mini-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                }
                .mini-name {
                    flex: 1;
                    font-size: 0.9rem;
                    color: var(--text-primary);
                }
                .checkbox {
                    width: 20px;
                    height: 20px;
                    border: 2px solid var(--border);
                    border-radius: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--messenger-blue);
                }
                .member-item.selected .checkbox {
                    border-color: var(--messenger-blue);
                    background: var(--messenger-blue);
                    color: white;
                }
            `}</style>
        </motion.div>
    );
};

export default CreateGroupModal;
