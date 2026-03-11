import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useStore from '../store/useStore';

const NAV_ITEMS = [
    { path: '/', icon: '⚡', label: 'Command Center', badge: null },
    { path: '/reports', icon: '📋', label: 'Reports', badge: 'live' },
    { path: '/emergency', icon: '🚨', label: 'Emergency', badge: null },
    { path: '/analytics', icon: '📊', label: 'Analytics', badge: null },
    { path: '/map', icon: '🗺️', label: 'Safety Map', badge: null },
    { path: '/community', icon: '👥', label: 'Community', badge: null },
    { path: '/ai', icon: '🤖', label: 'AI Insights', badge: 'new' },
    { path: '/stories', icon: '📚', label: 'Story Drive', badge: 'new' },
    { path: '/settings', icon: '⚙️', label: 'Settings', badge: null },
];

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { sidebarCollapsed, toggleSidebar, unreadCount, isConnected } = useStore();

    return (
        <aside style={{
            position: 'fixed',
            left: 0, top: 0, bottom: 0,
            width: sidebarCollapsed ? '68px' : '260px',
            background: 'rgba(10,10,18,0.97)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(255,255,255,0.07)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
            zIndex: 1000,
            overflow: 'hidden',
        }}>
            {/* Logo */}
            <div style={{
                padding: '20px 16px',
                borderBottom: '1px solid rgba(255,255,255,0.07)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                minHeight: '72px',
            }}>
                <div style={{
                    width: '36px', height: '36px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #00ff88, #00cc6e)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '18px',
                    flexShrink: 0,
                    boxShadow: '0 0 20px rgba(0,255,136,0.3)',
                }}>🛡️</div>

                {!sidebarCollapsed && (
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '15px', color: '#fff', letterSpacing: '-0.3px' }}>
                            Namma Suraksha
                        </div>
                        <div style={{ fontSize: '11px', color: '#00ff88', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>
                            v2.0 Platform
                        </div>
                    </div>
                )}

                {!sidebarCollapsed && (
                    <button
                        onClick={toggleSidebar}
                        style={{
                            marginLeft: 'auto',
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'rgba(255,255,255,0.4)', fontSize: '18px',
                            padding: '4px', borderRadius: '6px',
                            display: 'flex', alignItems: 'center',
                        }}
                    >‹</button>
                )}
            </div>

            {/* Connection status */}
            {!sidebarCollapsed && (
                <div style={{
                    margin: '12px 16px 0',
                    padding: '8px 12px',
                    background: isConnected ? 'rgba(0,255,136,0.08)' : 'rgba(255,51,102,0.08)',
                    border: `1px solid ${isConnected ? 'rgba(0,255,136,0.2)' : 'rgba(255,51,102,0.2)'}`,
                    borderRadius: '8px',
                    display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                    <div style={{
                        width: '8px', height: '8px',
                        borderRadius: '50%',
                        background: isConnected ? '#00ff88' : '#ff3366',
                        boxShadow: `0 0 8px ${isConnected ? '#00ff88' : '#ff3366'}`,
                        animation: 'pulse-dot 2s infinite',
                    }} />
                    <span style={{ fontSize: '11px', fontWeight: 600, color: isConnected ? '#00ff88' : '#ff3366', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {isConnected ? 'Live Connected' : 'Offline Mode'}
                    </span>
                </div>
            )}

            {/* Navigation */}
            <nav style={{ padding: '12px 8px', flex: 1, overflowY: 'auto' }}>
                {NAV_ITEMS.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            title={sidebarCollapsed ? item.label : ''}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: sidebarCollapsed ? '10px 16px' : '10px 14px',
                                marginBottom: '2px',
                                background: isActive ? 'rgba(0,255,136,0.1)' : 'transparent',
                                border: isActive ? '1px solid rgba(0,255,136,0.2)' : '1px solid transparent',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                color: isActive ? '#00ff88' : 'rgba(255,255,255,0.55)',
                                textAlign: 'left',
                                transition: 'all 0.2s ease',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: isActive ? 600 : 400,
                                justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                            }}
                            onMouseEnter={e => {
                                if (!isActive) {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
                                }
                            }}
                            onMouseLeave={e => {
                                if (!isActive) {
                                    e.currentTarget.style.background = 'transparent';
                                    e.currentTarget.style.color = 'rgba(255,255,255,0.55)';
                                }
                            }}
                        >
                            <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.icon}</span>

                            {!sidebarCollapsed && (
                                <>
                                    <span style={{ flex: 1 }}>{item.label}</span>
                                    {item.badge === 'live' && (
                                        <span style={{
                                            background: '#ff3366', color: '#fff',
                                            borderRadius: '99px', fontSize: '10px',
                                            fontWeight: 700, padding: '2px 7px',
                                            animation: 'blink 2s infinite',
                                        }}>LIVE</span>
                                    )}
                                    {item.badge === 'new' && (
                                        <span style={{
                                            background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)',
                                            color: '#fff', borderRadius: '99px',
                                            fontSize: '10px', fontWeight: 700, padding: '2px 7px',
                                        }}>NEW</span>
                                    )}
                                    {item.path === '/reports' && unreadCount > 0 && (
                                        <span style={{
                                            background: '#ff3366', color: '#fff',
                                            borderRadius: '99px', fontSize: '11px',
                                            fontWeight: 700, padding: '1px 7px',
                                            minWidth: '20px', textAlign: 'center',
                                        }}>{unreadCount}</span>
                                    )}
                                </>
                            )}
                            {isActive && (
                                <div style={{
                                    position: 'absolute',
                                    right: 0, top: '50%', transform: 'translateY(-50%)',
                                    width: '3px', height: '24px',
                                    background: 'linear-gradient(135deg,#00ff88,#00cc6e)',
                                    borderRadius: '99px 0 0 99px',
                                }} />
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Bottom collapse button when collapsed */}
            {sidebarCollapsed && (
                <button
                    onClick={toggleSidebar}
                    style={{
                        margin: '8px', padding: '10px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '8px', cursor: 'pointer',
                        color: 'rgba(255,255,255,0.4)', fontSize: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                >›</button>
            )}

            {/* Footer */}
            {!sidebarCollapsed && (
                <div style={{
                    padding: '16px',
                    borderTop: '1px solid rgba(255,255,255,0.07)',
                    fontSize: '11px',
                    color: 'rgba(255,255,255,0.25)',
                    textAlign: 'center',
                }}>
                    Bengaluru Civic Safety Platform<br />
                    <span style={{ color: 'rgba(0,255,136,0.5)' }}>Powered by AI & Community</span>
                </div>
            )}
        </aside>
    );
};

export default Sidebar;
