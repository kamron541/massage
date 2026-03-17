import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, MessageSquare, Shield, Star, Ban, Trash2, Check, UserPlus, Search, TrendingUp, Activity } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';
import './AdminDashboard.css';

const AdminDashboard = ({ user, t }) => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalMessages: 0,
        premiumUsers: 0,
        onlineUsers: 0
    });
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            setLoading(true);
            try {
                // Fetch profiles
                const { data: profiles, error: pError } = await supabase
                    .from('profiles')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (pError) throw pError;
                setUsers(profiles || []);

                // Fetch message count
                const { count: mCount, error: mError } = await supabase
                    .from('messages')
                    .select('*', { count: 'exact', head: true });
                
                if (mError) throw mError;

                setStats({
                    totalUsers: profiles.length,
                    totalMessages: mCount || 0,
                    premiumUsers: profiles.filter(p => localStorage.getItem(`premium_${p.id}`) === 'true').length,
                    onlineUsers: Math.floor(profiles.length * 0.3) // Simulated online users
                });
            } catch (error) {
                console.error('Admin Fetch Error:', error);
                toast.error('Failed to load admin data');
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, []);

    const filteredUsers = users.filter(u => 
        (u.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const togglePremium = (userId) => {
        const isPremium = localStorage.getItem(`premium_${userId}`) === 'true';
        localStorage.setItem(`premium_${userId}`, !isPremium ? 'true' : 'false');
        toast.success(`User status updated!`);
        // Refresh local stats
        setStats(prev => ({
            ...prev,
            premiumUsers: prev.premiumUsers + (!isPremium ? 1 : -1)
        }));
    };

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <div className="admin-title-area">
                    <Shield className="admin-icon" />
                    <h1>PulseChat Admin Control</h1>
                </div>
                <div className="admin-search">
                    <Search size={18} />
                    <input 
                        type="text" 
                        placeholder="Search users..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </header>

            <div className="admin-grid">
                <motion.div className="stat-card" whileHover={{ y: -5 }}>
                    <div className="stat-icon users"><Users /></div>
                    <div className="stat-info">
                        <span className="stat-label">Total Users</span>
                        <span className="stat-value">{stats.totalUsers}</span>
                    </div>
                    <TrendingUp className="stat-trend" size={16} />
                </motion.div>

                <motion.div className="stat-card" whileHover={{ y: -5 }}>
                    <div className="stat-icon messages"><MessageSquare /></div>
                    <div className="stat-info">
                        <span className="stat-label">Total Messages</span>
                        <span className="stat-value">{stats.totalMessages}</span>
                    </div>
                    <Activity className="stat-trend" size={16} />
                </motion.div>

                <motion.div className="stat-card" whileHover={{ y: -5 }}>
                    <div className="stat-icon premium"><Star /></div>
                    <div className="stat-info">
                        <span className="stat-label">Premium Users</span>
                        <span className="stat-value">{stats.premiumUsers}</span>
                    </div>
                </motion.div>

                <motion.div className="stat-card" whileHover={{ y: -5 }}>
                    <div className="stat-icon online"><div className="pulse-dot"></div></div>
                    <div className="stat-info">
                        <span className="stat-label">Estimated Online</span>
                        <span className="stat-value">{stats.onlineUsers}</span>
                    </div>
                </motion.div>
            </div>

            <section className="admin-section users-section">
                <div className="section-header">
                    <h2>User Management</h2>
                    <span className="user-count">{filteredUsers.length} users found</span>
                </div>

                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Email</th>
                                <th>Created</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="loading-row">Loading users...</td></tr>
                            ) : filteredUsers.map(u => (
                                <tr key={u.id}>
                                    <td>
                                        <div className="user-cell">
                                            <img src={u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}`} alt="" />
                                            <span>{u.full_name || 'Unnamed User'}</span>
                                        </div>
                                    </td>
                                    <td>{u.email}</td>
                                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                                    <td>
                                        {localStorage.getItem(`premium_${u.id}`) === 'true' ? 
                                            <span className="badge premium">Premium</span> : 
                                            <span className="badge free">Free</span>
                                        }
                                    </td>
                                    <td className="actions-cell">
                                        <button 
                                            className={`action-btn ${localStorage.getItem(`premium_${u.id}`) === 'true' ? 'revoke' : 'grant'}`}
                                            onClick={() => togglePremium(u.id)}
                                            title="Toggle Premium Status"
                                        >
                                            {localStorage.getItem(`premium_${u.id}`) === 'true' ? <Ban size={16} /> : <Star size={16} />}
                                        </button>
                                        <button className="action-btn delete" title="Delete User"><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default AdminDashboard;
