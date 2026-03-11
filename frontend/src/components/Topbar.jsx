import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';

const Topbar = ({ title, subtitle }) => {
    const navigate = useNavigate();
    const { sidebarCollapsed, notifications, unreadCount, markAllRead, theme, toggleTheme } = useStore();
    const [showNotifs, setShowNotifs] = useState(false);
    const [showUser, setShowUser] = useState(false);
    const notifRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotifs(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const sideW = sidebarCollapsed ? 68 : 260;

    return (
        <header style={{
            position: 'fixed',
            top: 0, right: 0,
            left: sideW,
            height: '64px',
            background: 'rgba(10,10,18,0.92)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            display: 'flex', alignItems: 'center',
            padding: '0 24px',
            zIndex: 900,
            transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1)',
            gap: '16px',
        }}>
            {/* Title */}
            <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '18px', color: '#fff', lineHeight: 1.2 }}>{title}</div>
                {subtitle && (
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '1px' }}>{subtitle}</div>
                )}
            </div>

            {/* Emergency SOS Quick Button */}
            <button
                onClick={() => navigate('/emergency')}
                style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 16px',
                    background: 'linear-gradient(135deg,#ff3366,#ff6666)',
                    border: 'none', borderRadius: '8px', cursor: 'pointer',
                    color: '#fff', fontWeight: 700, fontSize: '13px',
                    fontFamily: 'Inter, sans-serif',
                    boxShadow: '0 0 15px rgba(255,51,102,0.3)',
                    transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 0 25px rgba(255,51,102,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(255,51,102,0.3)'; }}
            >
                🚨 SOS
            </button>

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.7)',
                    width: '38px', height: '38px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px',
                    transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                title="Toggle theme"
            >
                {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Notifications */}
            <div ref={notifRef} style={{ position: 'relative' }}>
                <button
                    onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markAllRead(); }}
                    style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px', cursor: 'pointer',
                        color: 'rgba(255,255,255,0.7)',
                        width: '38px', height: '38px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '16px', position: 'relative',
                        transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                >
                    🔔
                    {unreadCount > 0 && (
                        <span style={{
                            position: 'absolute', top: '-4px', right: '-4px',
                            background: '#ff3366', color: '#fff',
                            borderRadius: '99px', fontSize: '10px',
                            fontWeight: 700, padding: '1px 5px',
                            minWidth: '18px', textAlign: 'center',
                            lineHeight: '16px', height: '16px',
                        }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                    )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifs && (
                    <div style={{
                        position: 'absolute', top: '48px', right: 0,
                        width: '340px', maxHeight: '420px',
                        background: '#111118',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
                        zIndex: 1000,
                    }}>
                        <div style={{
                            padding: '14px 16px',
                            borderBottom: '1px solid rgba(255,255,255,0.07)',
                            display: 'flex', alignItems: 'center',
                            fontWeight: 600, fontSize: '14px', color: '#fff',
                            justifyContent: 'space-between',
                        }}>
                            Notifications
                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontWeight: 400, cursor: 'pointer' }}
                                onClick={() => useStore.getState().clearNotifications()}>Clear all</span>
                        </div>
                        <div style={{ overflowY: 'auto', maxHeight: '340px' }}>
                            {notifications.length === 0 ? (
                                <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>
                                    📭 No notifications
                                </div>
                            ) : (
                                notifications.slice(0, 15).map((n) => (
                                    <div key={n.id} style={{
                                        padding: '12px 16px',
                                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                                        display: 'flex', gap: '12px', alignItems: 'flex-start',
                                        background: n.read ? 'transparent' : 'rgba(0,255,136,0.03)',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s',
                                    }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                                        onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(0,255,136,0.03)'}
                                    >
                                        <span style={{ fontSize: '20px' }}>{n.icon || '🔔'}</span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '2px' }}>{n.title}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{n.message}</div>
                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>
                                                {new Date(n.timestamp).toLocaleTimeString()}
                                            </div>
                                        </div>
                                        {!n.read && (
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00ff88', flexShrink: 0, marginTop: '4px' }} />
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* User Avatar */}
            <div
                onClick={() => setShowUser(!showUser)}
                style={{
                    width: '38px', height: '38px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '15px', color: '#fff',
                    cursor: 'pointer',
                    border: '2px solid rgba(156,107,255,0.4)',
                    flexShrink: 0,
                }}
                title="Your Profile"
            >
                A
            </div>
        </header>
    );
};

export default Topbar;
