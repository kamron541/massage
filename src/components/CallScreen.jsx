import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhoneOff, Mic, MicOff, Video, VideoOff } from 'lucide-react';
import './CallScreen.css';

const CallScreen = ({ contact, type, onEndCall }) => {
    return (
        <motion.div
            className="call-screen-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <div className="call-screen-content">
                <div className="call-info">
                    <motion.img
                        src={contact.avatar}
                        alt={contact.name}
                        className="call-avatar"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                    <h2>{contact.name}</h2>
                    <p className="call-status">Calling...</p>
                </div>

                <div className="call-actions">
                    <button className="call-btn-circle secondary"><Mic size={24} /></button>
                    {type === 'video' && <button className="call-btn-circle secondary"><Video size={24} /></button>}
                    <button className="call-btn-circle end-call" onClick={onEndCall}>
                        <PhoneOff size={24} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default CallScreen;
