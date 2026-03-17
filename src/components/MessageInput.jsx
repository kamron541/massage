import React, { useState } from 'react';
import { PlusCircle, Image, StickyNote, Mic, ThumbsUp, Send, Square } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { supabase } from '../supabaseClient';
import './MessageInput.css';

const stickers = [
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqNGp4bjlybmJpZ2p4bjlybmJpZ2p4bjlybmJpZ2p4bjlybmJpZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3o7TKMGpxP5OqP6E5q/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqNGp4bjlybmJpZ2p4bjlybmJpZ2p4bjlybmJpZ2p4bjlybmJpZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/l41lTjJ8d8iN78Xl6/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqNGp4bjlybmJpZ2p4bjlybmJpZ2p4bjlybmJpZ2p4bjlybmJpZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3o7TKVUn7iM8FMEU24/giphy.gif'
];

const mockImages = [
    'https://images.unsplash.com/photo-1579546678183-a84849959364?w=400',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400'
];

const MessageInput = ({ onSendMessage, onTyping, userId }) => {
    const [text, setText] = useState('');
    const [showStickers, setShowStickers] = useState(false);
    const [showImages, setShowImages] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const typingTimeoutRef = React.useRef(null);

    const handleTextChange = (e) => {
        const value = e.target.value;
        setText(value);

        if (onTyping) {
            onTyping(true);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                onTyping(false);
            }, 2000);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim()) {
            onSendMessage(text);
            setText('');
            if (onTyping) {
                onTyping(false);
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            }
        }
    };

    const mediaRecorderRef = React.useRef(null);
    const audioChunksRef = React.useRef([]);
    const [recordingTime, setRecordingTime] = useState(0);
    const timerRef = React.useRef(null);

    React.useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
            }
        };
    }, []);

    const startRecord = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Do not hardcode webm, let browser pick its default format (fix for iOS Safari)
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            audioChunksRef.current = [];
            setRecordingTime(0);

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunksRef.current.push(e.data);
                }
            };

            recorder.onstop = () => {
                clearInterval(timerRef.current);
                
                // Avoid empty recordings
                if (audioChunksRef.current.length === 0) {
                    stream.getTracks().forEach(track => track.stop());
                    setIsRecording(false);
                    return;
                }

                const mimeType = recorder.mimeType || 'audio/webm';
                const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
                setLoading(true);

                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => {
                    const base64Audio = reader.result;
                    onSendMessage(base64Audio, 'voice');
                    toast.success('Voice message sent');
                    setLoading(false);
                    stream.getTracks().forEach(track => track.stop());
                    setIsRecording(false);
                };

                reader.onerror = (err) => {
                    console.error('File reading error:', err);
                    toast.error('Failed to process voice message.');
                    setLoading(false);
                    stream.getTracks().forEach(track => track.stop());
                    setIsRecording(false);
                };
            };

            recorder.start();
            setIsRecording(true);
            
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
            
        } catch (err) {
            console.error('Mic error:', err);
            toast.error('Could not access microphone');
            setIsRecording(false);
        }
    };

    const stopRecord = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    };

    const toggleRecord = () => {
        if (isRecording) {
            stopRecord();
        } else {
            startRecord();
        }
    };

    const formatRecordTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const [loading, setLoading] = useState(false);

    const chatStickers = [
        'https://media.giphy.com/media/cfuL5gqFDreXxkWQ4o/giphy.gif', // Hi
        'https://media.giphy.com/media/VekcnHOwOI5cA/giphy.gif',     // Laugh
        'https://media.giphy.com/media/M90mJvfWfd5mbUuUUy/giphy.gif', // OK
        'https://media.giphy.com/media/11s7Ke7jcNxCHS/giphy.gif',     // Sad
        'https://media.giphy.com/media/Is1O1TWV0IGM0/giphy.gif',      // Love
        'https://media.giphy.com/media/xT5LMHfqQrYRMrAEr6/giphy.gif'  // Clap
    ];

    return (
        <div className="message-input-container">
            <button className={`action-btn-small left-mic ${isRecording ? 'recording' : ''}`} onClick={toggleRecord} title="Voice message">
                {isRecording ? <Square size={24} fill="#ff4d4d" color="#ff4d4d" /> : <Mic size={24} />}
            </button>

            <form className="input-wrapper" onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center' }}>
                {isRecording ? (
                    <div className="recording-indicator" style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '10px' }}>
                        <div className="recording-dot" style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ff4d4d', animation: 'pulse 1.5s infinite' }}></div>
                        <span style={{ color: '#ff4d4d', fontWeight: '500' }}>Recording... {formatRecordTime(recordingTime)}</span>
                    </div>
                ) : (
                    <input
                        type="text"
                        placeholder="Aa"
                        value={text}
                        onChange={handleTextChange}
                        disabled={loading}
                    />
                )}
            </form>

            <div className="input-actions-right">
                <div className="popover-wrapper">
                    <button className="action-btn-small" type="button" onClick={() => setShowStickers(!showStickers)} title="Stickers" disabled={isRecording}>
                        <StickyNote size={24} />
                    </button>
                    {showStickers && (
                        <div className="sticker-repository glass">
                            <div className="sticker-header">Stickers</div>
                            <div className="sticker-grid">
                                {chatStickers.map((s, i) => (
                                    <img key={i} src={s} alt="sticker" onClick={() => { onSendMessage(s, 'sticker'); setShowStickers(false); }} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {text.trim() ? (
                    <button className="send-btn" onClick={handleSubmit} title="Send" disabled={isRecording}>
                        <Send size={24} fill="currentColor" />
                    </button>
                ) : (
                    <button className="action-btn-small" onClick={() => onSendMessage('👍')} title="Send Thumbs Up" disabled={isRecording}>
                        <ThumbsUp size={24} fill="currentColor" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default MessageInput;
