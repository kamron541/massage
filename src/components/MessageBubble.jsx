import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Check, CheckCheck, Play, Pause } from 'lucide-react';
import './MessageBubble.css';

const CustomAudioPlayer = ({ src, isMe }) => {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [speed, setSpeed] = useState(1);

    const speeds = [1, 1.5, 2, 0.5];

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const setAudioData = () => {
            if (audio.duration !== Infinity && !isNaN(audio.duration)) {
                setDuration(audio.duration);
            }
        };

        const setAudioTime = () => setCurrentTime(audio.currentTime);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('loadedmetadata', setAudioData);
        audio.addEventListener('durationchange', setAudioData);
        audio.addEventListener('timeupdate', setAudioTime);
        audio.addEventListener('ended', handleEnded);

        audio.addEventListener('canplay', () => {
            if (audio.duration !== Infinity && !isNaN(audio.duration)) {
                setDuration(audio.duration);
            }
        });

        return () => {
            audio.removeEventListener('loadedmetadata', setAudioData);
            audio.removeEventListener('durationchange', setAudioData);
            audio.removeEventListener('timeupdate', setAudioTime);
            audio.removeEventListener('ended', handleEnded);
        };
    }, []);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSpeedToggle = () => {
        const currentIndex = speeds.indexOf(speed);
        const nextIndex = (currentIndex + 1) % speeds.length;
        const nextSpeed = speeds[nextIndex];
        setSpeed(nextSpeed);
        if (audioRef.current) {
            audioRef.current.playbackRate = nextSpeed;
        }
    };

    const handleProgressChange = (e) => {
        if (!audioRef.current || !duration) return;
        const newTime = (e.target.value / 100) * duration;
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const formatTime = (time) => {
        if (!time || isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    return (
        <div className={`custom-audio-player ${isMe ? 'me' : 'them'}`}>
            <audio ref={audioRef} src={src} preload="metadata" />
            <div className="audio-controls-left">
                <button className="play-pause-btn" onClick={togglePlay}>
                    {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="play-icon" />}
                </button>
                <button className="speed-toggle-btn" onClick={handleSpeedToggle}>
                    {speed}x
                </button>
            </div>
            <div className="audio-progress-container">
                <input
                    type="range"
                    className="audio-timeline"
                    min="0"
                    max="100"
                    value={duration ? (currentTime / duration) * 100 : 0}
                    onChange={handleProgressChange}
                />
                <div className="audio-time-info">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                </div>
            </div>
        </div>
    );
};

const MessageBubble = ({ message, onDelete, isGroup }) => {
    const isMe = message.sender === 'me';
    const [reaction, setReaction] = React.useState(null);
    const [audioUrl, setAudioUrl] = React.useState(null);

    React.useEffect(() => {
        if (message.type === 'voice') {
            let audioSrc = message.text;
            setAudioUrl(audioSrc);
        }
    }, [message]);

    const handleDoubleClick = () => {
        setReaction(reaction === '❤️' ? null : '❤️');
    };

    const renderContent = () => {
        switch (message.type) {
            case 'image':
                return <img src={message.text} alt="sent" className="bubble-image" />;
            case 'sticker':
                return <img src={message.text} alt="sticker" className="bubble-sticker" />;
            case 'voice':
                return (
                    <div className="voice-message-bubble">
                        <CustomAudioPlayer src={audioUrl || message.text} isMe={isMe} />
                    </div>
                );
            default:
                return message.text;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`message-container ${isMe ? 'me' : 'them'} ${message.type}`}
            onDoubleClick={handleDoubleClick}
        >
            <div className="bubble-wrapper">
                <div className={`message-bubble ${message.type === 'sticker' ? 'none' : ''}`}>
                    <div className="bubble-content">
                        {isGroup && !isMe && (
                            <div className="sender-name-inline">
                                {message.senderName || 'User'}
                            </div>
                        )}
                        {renderContent()}
                    </div>

                    <div className="message-status">
                        <span className="message-time">{message.timestamp}</span>
                        {isMe && (
                            <span className="status-icon">
                                {message.status === 'read' ? <CheckCheck size={14} color="#45c270" /> : <Check size={14} />}
                            </span>
                        )}
                    </div>

                    {reaction && (
                        <div className="bubble-reaction">
                            {reaction}
                        </div>
                    )}

                    {isMe && (
                        <button className="delete-msg" onClick={onDelete}>
                            <Trash2 size={14} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default MessageBubble;
