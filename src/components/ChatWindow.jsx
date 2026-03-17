import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TopBar from './TopBar';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import Logo from './Logo';
import './ChatWindow.css';

const ChatWindow = ({ chat, messages, onSendMessage, onTyping, isTyping, onDeleteMessage, onViewProfile, onStartCall, onToggleSidebar, isSidebarHidden, theme, userId }) => {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);


    if (!chat) {
        return (
            <div className="chat-window empty">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="empty-state"
                >
                    <div className="empty-icon-container">
                        <Logo size={100} />
                    </div>
                    <h2>Welcome to PulseChat</h2>
                    <p>Select a chat to start messaging or start a new conversation.</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="chat-window">
            <TopBar
                contact={chat}
                onViewProfile={onViewProfile}
                onStartCall={onStartCall}
                onToggleSidebar={onToggleSidebar}
                isSidebarHidden={isSidebarHidden}
            />

            <div className="messages-area">
                <div className="messages-container">
                    <AnimatePresence initial={false}>
                        {messages.map((msg) => (
                            <MessageBubble
                                key={msg.id}
                                message={msg}
                                onDelete={() => onDeleteMessage(msg.id)}
                                isGroup={chat.isGroup}
                            />
                        ))}
                    </AnimatePresence>

                    {isTyping && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="typing-indicator"
                        >
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                        </motion.div>
                    )}
                </div>

                <div ref={messagesEndRef} />
            </div>

            <MessageInput onSendMessage={onSendMessage} onTyping={onTyping} userId={userId} />
        </div>
    );
};

export default ChatWindow;
