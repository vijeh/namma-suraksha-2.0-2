import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import { communityAPI } from '../services/api';
import usePageBackground from '../hooks/usePageBackground';

const BADGE_COLORS = {
    Gold: { bg: 'rgba(255,170,0,0.1)', color: '#ffaa00' },
    Silver: { bg: 'rgba(180,180,200,0.1)', color: '#b0b0c0' },
    Bronze: { bg: 'rgba(180,100,40,0.1)', color: '#cd7f32' },
};
const RANK_COLORS = { 1: '#ffaa00', 2: '#b0b0c0', 3: '#cd7f32' };

const Community = () => {
    const { sidebarCollapsed, addNotification } = useStore();
    const sideW = sidebarCollapsed ? 68 : 260;
    usePageBackground('community');

    const [pods, setPods] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setTab] = useState('pods');
    const [search, setSearch] = useState('');

    /* ─── Fetch all data from real backend ─────────────────────── */
    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [podsRes, lbRes, actRes] = await Promise.all([
                communityAPI.pods(),
                communityAPI.leaderboard(),
                communityAPI.activity(),
            ]);
            setPods(podsRes.data?.data?.pods || []);
            setLeaderboard(lbRes.data?.data?.leaderboard || []);
            setActivity(actRes.data?.data?.feed || []);
        } catch (err) {
            console.error('Community fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    /* ─── Join / Leave Pod → real backend ──────────────────────── */
    const handleJoin = async (pod) => {
        try {
            const res = await communityAPI.joinPod(pod.id);
            const joined = res.data?.joined;
            setPods(ps => ps.map(p =>
                p.id === pod.id
                    ? { ...p, joined, members: joined ? p.members + 1 : p.members - 1 }
                    : p
            ));
            addNotification({
                icon: joined ? '🏘️' : '👋',
                title: joined ? 'Joined Pod!' : 'Left Pod',
                message: `You ${joined ? 'joined' : 'left'} "${pod.name}"`,
            });
        } catch {
            addNotification({ icon: '❌', title: 'Error', message: 'Could not update pod membership.' });
        }
    };

    /* ─── Derived stats ─────────────────────────────────────────── */
    const totalMembers = pods.reduce((s, p) => s + (p.members || 0), 0);
    const joinedCount = pods.filter(p => p.joined).length;
    const totalReports = pods.reduce((s, p) => s + (p.reports || 0), 0);
    const displayedPods = pods.filter(p =>
        !search || p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.zone?.toLowerCase().includes(search.toLowerCase())
    );

    const bc = (badge) => BADGE_COLORS[badge] || {};

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
                <Topbar title="👥 Community" subtitle="Safety pods, leaderboard & neighbourhood action network" />

                <div style={{ padding: '88px 24px 24px' }} className="page-enter">

                    {/* ─── Stats strip ────────────────────────────────────── */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '24px' }}>
                        {[
                            { v: pods.length, l: 'Active Pods', e: '🏘️', c: '#00ff88' },
                            { v: totalMembers, l: 'Total Members', e: '👥', c: '#00b4ff' },
                            { v: joinedCount, l: 'Pods Joined', e: '✅', c: '#9c6bff' },
                            { v: totalReports, l: 'Reports Filed', e: '📋', c: '#ffaa00' },
                        ].map(s => (
                            <div key={s.l} className="glass-card" style={{ padding: '18px', borderLeft: `3px solid ${s.c}`, display: 'flex', alignItems: 'center', gap: '14px' }}>
                                <div style={{ fontSize: '28px' }}>{s.e}</div>
                                <div>
                                    <div style={{ fontSize: '26px', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{s.v}</div>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', marginTop: '3px' }}>{s.l}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ─── Tabs ───────────────────────────────────────────── */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '12px' }}>
                        {['pods', 'leaderboard', 'activity'].map(t => (
                            <button key={t} onClick={() => setTab(t)}
                                style={{
                                    padding: '8px 18px', border: 'none', borderRadius: '8px', cursor: 'pointer',
                                    fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, textTransform: 'capitalize',
                                    background: activeTab === t ? 'rgba(0,255,136,0.12)' : 'rgba(255,255,255,0.04)',
                                    color: activeTab === t ? '#00ff88' : 'rgba(255,255,255,0.5)',
                                    borderBottom: activeTab === t ? '2px solid #00ff88' : '2px solid transparent',
                                }}>
                                {t === 'pods' ? '🏘️ Pods' : t === 'leaderboard' ? '🏆 Leaderboard' : '📡 Activity'}
                            </button>
                        ))}
                        <button onClick={fetchAll} style={{ marginLeft: 'auto', padding: '6px 12px', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '6px', cursor: 'pointer', color: '#00ff88', fontFamily: 'inherit', fontSize: '11px', fontWeight: 600 }}>
                            {loading ? '⏳' : '↻'} Refresh
                        </button>
                    </div>

                    {/* ─── PODS TAB ───────────────────────────────────────── */}
                    {activeTab === 'pods' && (
                        <>
                            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'center' }}>
                                <input className="ns-input" placeholder="🔍 Search pods or zones..." value={search}
                                    onChange={e => setSearch(e.target.value)} style={{ maxWidth: '320px' }} />
                                <div style={{ marginLeft: 'auto', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                                    {loading ? 'Loading…' : `${displayedPods.length} pods · `}
                                    {!loading && <span style={{ color: '#00ff88' }}>Live from database</span>}
                                </div>
                            </div>

                            {loading ? (
                                <div style={{ padding: '60px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>⏳ Loading pods from database…</div>
                            ) : displayedPods.length === 0 ? (
                                <div style={{ padding: '60px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                                    <div style={{ fontSize: '40px', marginBottom: '10px' }}>🏘️</div>
                                    <div style={{ fontWeight: 700, color: '#fff' }}>No Pods Found</div>
                                    <div style={{ fontSize: '13px', marginTop: '6px' }}>No safety pods match your search.</div>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: '16px' }}>
                                    {displayedPods.map(pod => {
                                        const badge = pod.badge || 'Bronze';
                                        const badgeStyle = bc(badge);
                                        const resRate = pod.reports > 0 ? Math.round((pod.resolved || 0) / pod.reports * 100) : 0;
                                        return (
                                            <div key={pod.id} className="glass-card" style={{ padding: '20px', borderTop: pod.joined ? '3px solid #00ff88' : '3px solid rgba(255,255,255,0.07)' }}>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '14px' }}>
                                                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(0,255,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>🏘️</div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px', marginBottom: '2px' }}>{pod.name}</div>
                                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                                                            📍 {pod.zone}{pod.leader_name ? ` · 👑 ${pod.leader_name}` : ''}
                                                        </div>
                                                    </div>
                                                    <span style={{ padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, background: badgeStyle.bg || 'rgba(255,255,255,0.05)', color: badgeStyle.color || '#aaa' }}>
                                                        {badge === 'Gold' ? '🏆' : badge === 'Silver' ? '🥈' : '🥉'} {badge}
                                                    </span>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                                                    {[
                                                        { l: 'Members', v: pod.members || 0 },
                                                        { l: 'Reports', v: pod.reports || 0 },
                                                        { l: 'Score', v: (pod.score || 0).toLocaleString() },
                                                    ].map(s => (
                                                        <div key={s.l} style={{ textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px' }}>
                                                            <div style={{ fontWeight: 700, color: '#fff', fontSize: '16px' }}>{s.v}</div>
                                                            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', marginTop: '1px' }}>{s.l}</div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div style={{ marginBottom: '14px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '11px' }}>
                                                        <span style={{ color: 'rgba(255,255,255,0.5)' }}>Resolution Rate</span>
                                                        <span style={{ color: '#00ff88', fontWeight: 600 }}>{resRate}%</span>
                                                    </div>
                                                    <div className="progress-bar-track">
                                                        <div className="progress-bar-fill" style={{ width: `${resRate}%`, background: 'linear-gradient(90deg,#00ff88,#00cc6e)' }} />
                                                    </div>
                                                </div>

                                                <button onClick={() => handleJoin(pod)}
                                                    style={{
                                                        width: '100%', padding: '10px', borderRadius: '10px', cursor: 'pointer',
                                                        fontFamily: 'inherit', fontWeight: 700, fontSize: '13px',
                                                        background: pod.joined ? 'rgba(255,51,102,0.1)' : 'linear-gradient(135deg,#00ff88,#00cc6e)',
                                                        color: pod.joined ? '#ff3366' : '#000',
                                                        border: pod.joined ? '1px solid rgba(255,51,102,0.3)' : 'none',
                                                    }}>
                                                    {pod.joined ? '✕ Leave Pod' : '+ Join Pod'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}

                    {/* ─── LEADERBOARD TAB ────────────────────────────────── */}
                    {activeTab === 'leaderboard' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px' }}>
                            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                                <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                                    <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px' }}>🏆 Top Contributors</div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Ranked by safety points · Live from database</div>
                                </div>
                                {loading ? (
                                    <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>⏳ Loading…</div>
                                ) : leaderboard.length === 0 ? (
                                    <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏆</div>
                                        <div>No users yet — submit reports to earn points!</div>
                                    </div>
                                ) : (
                                    <table className="data-table" style={{ margin: 0, borderSpacing: 0 }}>
                                        <thead><tr><th>Rank</th><th>Citizen</th><th>Badge</th><th>Reports</th><th>Resolved</th><th>Points</th></tr></thead>
                                        <tbody>
                                            {leaderboard.map(u => (
                                                <tr key={u.id}>
                                                    <td><span style={{ fontWeight: 900, fontSize: '16px', color: RANK_COLORS[u.rank] || '#aaa' }}>
                                                        {u.rank <= 3 ? ['🥇', '🥈', '🥉'][u.rank - 1] : `#${u.rank}`}
                                                    </span></td>
                                                    <td>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                                                                {u.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                            </div>
                                                            <span style={{ fontWeight: 600, color: '#fff' }}>{u.name}</span>
                                                        </div>
                                                    </td>
                                                    <td><span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{u.badge}</span></td>
                                                    <td style={{ color: 'rgba(255,255,255,0.7)' }}>{u.reports}</td>
                                                    <td style={{ color: '#00ff88', fontWeight: 600 }}>{u.resolved}</td>
                                                    <td><span style={{ fontWeight: 800, color: RANK_COLORS[u.rank] || '#fff', fontFamily: 'JetBrains Mono,monospace' }}>{(u.points || 0).toLocaleString()}</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            {/* Your profile card */}
                            <div className="glass-card" style={{ padding: '20px', borderTop: '3px solid #9c6bff', alignSelf: 'start' }}>
                                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '12px' }}>🧑 Your Profile</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800, color: '#fff' }}>A</div>
                                    <div>
                                        <div style={{ fontWeight: 700, color: '#fff' }}>Admin User</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>🛡️ Guardian Badge</div>
                                    </div>
                                </div>
                                {[
                                    { l: 'Pods Joined', v: joinedCount },
                                    { l: 'Total Pods', v: pods.length },
                                ].map(s => (
                                    <div key={s.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{s.l}</span>
                                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>{s.v}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ─── ACTIVITY TAB ───────────────────────────────────── */}
                    {activeTab === 'activity' && (
                        <div className="glass-card" style={{ padding: '20px' }}>
                            <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                📡 Community Activity Feed
                                <span className="live-dot" style={{ fontSize: '12px', color: '#00ff88' }}> Live</span>
                            </div>
                            {loading ? (
                                <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>⏳ Loading feed…</div>
                            ) : activity.length === 0 ? (
                                <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📡</div>
                                    <div>No activity yet — be the first to submit a report!</div>
                                </div>
                            ) : activity.map((a, i) => (
                                <div key={a.id || i} style={{ display: 'flex', gap: '14px', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>{a.icon || '📋'}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
                                            <span style={{ fontWeight: 700, color: '#fff' }}>{a.user}</span> {a.action}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '3px' }}>
                                            {a.zone && `📍 ${a.zone} · `}{a.time}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Community;
