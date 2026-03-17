import React from 'react';
import { Sun, Moon } from 'lucide-react';
import './ThemeToggle.css';

const ThemeToggle = ({ theme, toggleTheme, t }) => {
    return (
        <div className="theme-toggle" onClick={toggleTheme}>
            <div className={`toggle-track ${theme}`}>
                <div className="toggle-thumb">
                    {theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
                </div>
            </div>
            <span className="toggle-label">{theme === 'light' ? t.light_mode : t.dark_mode}</span>
        </div>
    );
};

export default ThemeToggle;
