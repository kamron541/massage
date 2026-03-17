import React from 'react';

const Logo = ({ size = 40, className = "" }) => {
    return (
        <div className={`logo-container ${className}`} style={{ width: size, height: size, position: 'relative' }}>
            <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="mainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#00d2ff" />
                        <stop offset="100%" stopColor="#3a7bd5" />
                    </linearGradient>
                    <linearGradient id="innerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Main Shape - Modern Rounded Chat Bubble */}
                <path
                    d="M50 10C27.9 10 10 27.9 10 50C10 72.1 27.9 90 50 90C55.8 90 61.3 88.8 66.3 86.6L85 92L79.6 73.3C86.1 67 90 58.7 90 50C90 27.9 72.1 10 50 10Z"
                    fill="url(#mainGrad)"
                    filter="url(#glow)"
                />

                {/* Inner Lightning Bolt / Pulse Icon */}
                <path
                    d="M55 25L35 55H50L45 75L65 45H50L55 25Z"
                    fill="white"
                    style={{ filter: 'drop-shadow(0px 4px 8px rgba(0,0,0,0.2))' }}
                />

                {/* Subtle Glassmorphism Shine */}
                <circle cx="35" cy="35" r="15" fill="white" fillOpacity="0.1" />
            </svg>
        </div>
    );
};

export default Logo;
