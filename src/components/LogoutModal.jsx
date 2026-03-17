import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, X } from 'lucide-react';
import './LogoutModal.css';

const LogoutModal = ({ onConfirm, onCancel, t }) => {
    return (
        <div className="modal-overlay" onClick={onCancel}>
            <motion.div
                className="logout-modal glass"
                initial={{ opacity: 0, scale: 0.8, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 50 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <div className="logout-icon-bg">
                        <LogOut size={32} color="#ff4d4f" />
                    </div>
                    <button className="close-modal" onClick={onCancel}><X size={20} /></button>
                </div>

                <div className="modal-body">
                    <h2>{t.logout_title}</h2>
                    <p>{t.logout_message}</p>
                </div>

                <div className="modal-footer">
                    <button className="btn-cancel" onClick={onCancel}>{t.cancel}</button>
                    <button className="btn-confirm-logout" onClick={onConfirm}>
                        {t.logout_confirm}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default LogoutModal;
