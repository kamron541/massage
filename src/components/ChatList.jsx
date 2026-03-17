import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ChatItem from './ChatItem';

const ChatList = ({ contacts, onSelectChat, activeChatId, onDeleteChat }) => {
    return (
        <div className="chat-list">
            <AnimatePresence>
                {contacts.map((contact) => (
                    <ChatItem
                        key={contact.id}
                        contact={contact}
                        active={contact.id === activeChatId}
                        onClick={() => onSelectChat(contact.id)}
                        onDelete={onDeleteChat}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default ChatList;
