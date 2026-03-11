import React, { useState, useRef, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import usePageBackground from '../hooks/usePageBackground';

const AI_MODELS = [
    { id: 'risk', name: 'Risk Predictor', icon: '🎯', status: 'active', accuracy: 94.2 },
    { id: 'fake', name: 'Fake Report Detector', icon: '🔍', status: 'active', accuracy: 97.8 },
    { id: 'route', name: 'Safe Route Engine', icon: '🗺️', status: 'active', accuracy: 91.5 },
    { id: 'nlp', name: 'NLP Classifier', icon: '📝', status: 'active', accuracy: 96.1 },
    { id: 'anom', name: 'Anomaly Detector', icon: '⚡', status: 'standby', accuracy: 88.3 },
    { id: 'crowd', name: 'Crowd Prediction', icon: '👥', status: 'standby', accuracy: 85.7 },
];

const PREDICTIONS = [
    { zone: 'Marathahalli Bridge', risk: 87, type: 'Traffic Surge', time: 'In ~30 min', confidence: 92, action: 'Deploy traffic unit', severity: 'high' },
    { zone: 'HSR Layout Sector 5', risk: 74, type: 'Waterlogging', time: 'In ~1.5 hrs', confidence: 88, action: 'Alert BBMP drainage', severity: 'high' },
    { zone: 'MG Road Junction', risk: 61, type: 'Crowd Density', time: 'Tonight 8 PM', confidence: 79, action: 'Increase patrol', severity: 'medium' },
    { zone: 'Koramangala 3rd Blk', risk: 45, type: 'Noise Incident', time: 'Tonight 11 PM', confidence: 71, action: 'Notify police', severity: 'medium' },
    { zone: 'JP Nagar 7th Phase', risk: 32, type: 'Stray Animals', time: 'Tomorrow 6 AM', confidence: 65, action: 'Alert BBMP', severity: 'low' },
];

const ANOMALIES = [
    { id: 'A001', desc: 'Unusual spike in reports from Bellandur area', detected: '3 min ago', severity: 'high', resolved: false },
    { id: 'A002', desc: 'Duplicate report cluster near Whitefield IT Park', detected: '18 min ago', severity: 'medium', resolved: false },
    { id: 'A003', desc: 'Suspicious overnight activity in Jayanagar', detected: '1 hr ago', severity: 'medium', resolved: true },
    { id: 'A004', desc: 'Signal timing anomaly at 5 junctions', detected: '2 hr ago', severity: 'high', resolved: true },
];

const INITIAL_CHAT = [
    { role: 'ai', text: 'Hello! I\'m SARA (Safety AI Response Assistant). Ask me anything about Bengaluru\'s safety data, risk predictions, or route recommendations. 🛡️' },
];

const AI_REPLIES = [
    'Based on current patterns, I predict a 78% increase in incidents near Marathahalli today evening. Recommend increasing police patrol after 6 PM.',
    'Analysing 30 days of data: Koramangala has shown a 23% improvement in resolution time. The community pod system is working effectively.',
    'The safest route from MG Road to Whitefield is via Outer Ring Road. Ave incident density is 2.3/km vs 8.7/km for alternative routes.',
    'I\'ve detected 3 potential fake reports in the last hour. They\'ve been flagged for manual review with 94% confidence.',
    'Based on rainfall data, I predict ~15 waterlogging incidents in South Bangalore tonight. BBMP alert has been queued.',
    'Overall city safety score is 87.4/100, up 3.2 points from last week. Top improving area: Indiranagar (+8.1 points).',
];

const SEV_STYLE = {
    high: { bg: 'rgba(255,51,102,0.1)', color: '#ff3366' },
    medium: { bg: 'rgba(255,170,0,0.1)', color: '#ffaa00' },
    low: { bg: 'rgba(0,255,136,0.1)', color: '#00ff88' },
};

const AIInsights = () => {
    const { sidebarCollapsed } = useStore();
    const sideW = sidebarCollapsed ? 68 : 260;
    usePageBackground('ai');
    const [tab, setTab] = useState('predictions');
    const [chat, setChat] = useState(INITIAL_CHAT);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(false);
    const [anomalies, setAnom] = useState(ANOMALIES);
    const chatEnd = useRef(null);

    useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat]);

    const send = () => {
        const t = input.trim(); if (!t) return;
        setChat(c => [...c, { role: 'user', text: t }]);
        setInput(''); setTyping(true);
        setTimeout(() => {
            setChat(c => [...c, { role: 'ai', text: AI_REPLIES[Math.floor(Math.random() * AI_REPLIES.length)] }]);
            setTyping(false);
        }, 1000 + Math.random() * 800);
    };

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
                <Topbar title="🤖 AI Insights" subtitle="SARA — Predictive Safety Intelligence & Anomaly Detection" />
                <div style={{ padding: '88px 24px 24px' }} className="page-enter">

                    {/* Model Status */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '10px', marginBottom: '24px' }}>
                        {AI_MODELS.map(m => (
                            <div key={m.id} className="glass-card" style={{ padding: '14px', textAlign: 'center', borderTop: `2px solid ${m.status === 'active' ? '#00ff88' : '#444'}` }}>
                                <div style={{ fontSize: '22px', marginBottom: '3px' }}>{m.icon}</div>
                                <div style={{ fontSize: '10px', fontWeight: 700, color: '#fff', marginBottom: '2px' }}>{m.name}</div>
                                <div style={{ fontSize: '10px', color: m.status === 'active' ? '#00ff88' : 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                    {m.status === 'active' ? '● LIVE' : '○ STANDBY'}
                                </div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{m.accuracy}%</div>
                            </div>
                        ))}
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
                        {[['predictions', '🎯 Predictions'], ['anomalies', '⚡ Anomalies'], ['chat', '💬 SARA Chat']].map(([id, label]) => (
                            <button key={id} onClick={() => setTab(id)}
                                style={{
                                    padding: '8px 18px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: 600,
                                    background: tab === id ? 'rgba(156,107,255,0.15)' : 'rgba(255,255,255,0.04)',
                                    color: tab === id ? '#9c6bff' : 'rgba(255,255,255,0.5)',
                                    borderBottom: tab === id ? '2px solid #9c6bff' : '2px solid transparent'
                                }}>{label}</button>
                        ))}
                    </div>

                    {/* PREDICTIONS */}
                    {tab === 'predictions' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {PREDICTIONS.map((p, i) => {
                                    const ss = SEV_STYLE[p.severity];
                                    return (
                                        <div key={i} className="glass-card" style={{ padding: '18px', borderLeft: `4px solid ${ss.color}` }}>
                                            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                                                <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: `${ss.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '16px', color: ss.color, flexShrink: 0 }}>{p.risk}%</div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{p.zone}</div>
                                                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginBottom: '6px' }}>⚠️ {p.type} · {p.time}</div>
                                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                                                        🤖 Confidence: <strong style={{ color: '#9c6bff' }}>{p.confidence}%</strong> · 💡 {p.action}
                                                    </div>
                                                </div>
                                                <button style={{ padding: '6px 14px', background: 'rgba(156,107,255,0.12)', border: '1px solid rgba(156,107,255,0.3)', borderRadius: '8px', cursor: 'pointer', color: '#9c6bff', fontFamily: 'inherit', fontSize: '12px', fontWeight: 600, flexShrink: 0 }}>Alert</button>
                                            </div>
                                            <div className="progress-bar-track" style={{ marginTop: '12px' }}>
                                                <div className="progress-bar-fill" style={{ width: `${p.risk}%`, background: p.risk > 75 ? 'linear-gradient(90deg,#ff3366,#ff6666)' : p.risk > 60 ? 'linear-gradient(90deg,#ff8800,#ffaa00)' : 'linear-gradient(90deg,#ffaa00,#ffcc44)' }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Score panel */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>🏙️ City Safety Score</div>
                                    <div style={{ fontSize: '72px', fontWeight: 900, color: '#00ff88', lineHeight: 1 }}>87</div>
                                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>/100</div>
                                    <div style={{ fontSize: '12px', color: '#00ff88' }}>↑ +3.2 from last week</div>
                                    <div className="progress-bar-track" style={{ marginTop: '12px' }}>
                                        <div className="progress-bar-fill" style={{ width: '87%', background: 'linear-gradient(90deg,#00ff88,#00cc6e)' }} />
                                    </div>
                                </div>
                                <div className="glass-card" style={{ padding: '20px' }}>
                                    <div style={{ fontWeight: 700, color: '#fff', marginBottom: '12px' }}>📊 Model Confidence</div>
                                    {AI_MODELS.filter(m => m.status === 'active').map(m => (
                                        <div key={m.id} style={{ marginBottom: '10px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>{m.icon} {m.name}</span>
                                                <span style={{ fontSize: '11px', fontWeight: 700, color: '#9c6bff' }}>{m.accuracy}%</span>
                                            </div>
                                            <div className="progress-bar-track">
                                                <div className="progress-bar-fill" style={{ width: `${m.accuracy}%`, background: 'linear-gradient(90deg,#9c6bff,#6b4fcc)' }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="glass-card" style={{ padding: '18px' }}>
                                    <div style={{ fontWeight: 700, color: '#fff', marginBottom: '10px' }}>💡 AI Recommendations</div>
                                    {['Increase patrols in Marathahalli 5–9 PM', 'Alert BBMP drainage for HSR Layout', 'Deploy ambulances near MG Road tonight', 'Issue flood warning for Bellandur area'].map((r, i) => (
                                        <div key={i} style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <span style={{ color: '#9c6bff', fontWeight: 700, marginRight: '6px' }}>{i + 1}.</span>{r}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ANOMALIES */}
                    {tab === 'anomalies' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {anomalies.map(a => {
                                const ss = SEV_STYLE[a.severity];
                                return (
                                    <div key={a.id} className="glass-card" style={{ padding: '18px', borderLeft: `3px solid ${a.resolved ? 'rgba(255,255,255,0.12)' : ss.color}`, opacity: a.resolved ? 0.65 : 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                            <span style={{ fontSize: '22px' }}>{a.resolved ? '✅' : '⚡'}</span>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                                                    <span style={{ fontWeight: 700, color: '#fff', fontSize: '13px' }}>{a.id}</span>
                                                    <span style={{ padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: ss.bg, color: ss.color }}>{a.severity.toUpperCase()}</span>
                                                    {a.resolved && <span style={{ fontSize: '10px', color: '#00ff88', fontWeight: 600 }}>RESOLVED</span>}
                                                </div>
                                                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>{a.desc}</div>
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>Detected: {a.detected}</div>
                                            </div>
                                            {!a.resolved && (
                                                <button onClick={() => setAnom(an => an.map(x => x.id === a.id ? { ...x, resolved: true } : x))}
                                                    style={{ padding: '6px 14px', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.25)', borderRadius: '8px', cursor: 'pointer', color: '#00ff88', fontFamily: 'inherit', fontSize: '12px', fontWeight: 600 }}>
                                                    ✓ Resolve
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* SARA CHAT */}
                    {tab === 'chat' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '20px', height: '520px' }}>
                            <div className="glass-card" style={{ padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🤖</div>
                                    <div>
                                        <div style={{ fontWeight: 700, color: '#fff', fontSize: '13px' }}>SARA AI</div>
                                        <div style={{ fontSize: '11px', color: '#00ff88', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00ff88', display: 'inline-block', animation: 'pulse-dot 2s infinite' }} />
                                            Online · GPT-4 Powered
                                        </div>
                                    </div>
                                </div>
                                <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                                    {chat.map((m, i) => (
                                        <div key={i} style={{ display: 'flex', gap: '10px', flexDirection: m.role === 'user' ? 'row-reverse' : 'row', marginBottom: '14px' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0, background: m.role === 'ai' ? 'linear-gradient(135deg,#9c6bff,#6b4fcc)' : 'linear-gradient(135deg,#00ff88,#00cc6e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>
                                                {m.role === 'ai' ? '🤖' : '👤'}
                                            </div>
                                            <div style={{ maxWidth: '75%', padding: '10px 14px', borderRadius: m.role === 'ai' ? '4px 12px 12px 12px' : '12px 4px 12px 12px', background: m.role === 'ai' ? 'rgba(156,107,255,0.1)' : 'rgba(0,255,136,0.1)', border: `1px solid ${m.role === 'ai' ? 'rgba(156,107,255,0.2)' : 'rgba(0,255,136,0.2)'}`, fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.85)' }}>
                                                {m.text}
                                            </div>
                                        </div>
                                    ))}
                                    {typing && (
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>🤖</div>
                                            <div style={{ padding: '10px 14px', borderRadius: '4px 12px 12px 12px', background: 'rgba(156,107,255,0.1)', border: '1px solid rgba(156,107,255,0.2)', display: 'flex', gap: '4px', alignItems: 'center' }}>
                                                {[0, 1, 2].map(d => <div key={d} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#9c6bff', animation: `pulse-dot 1.2s ${d * 0.2}s infinite` }} />)}
                                            </div>
                                        </div>
                                    )}
                                    <div ref={chatEnd} />
                                </div>
                                <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: '8px', flexShrink: 0 }}>
                                    <textarea className="ns-input" value={input} onChange={e => setInput(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                                        placeholder="Ask SARA about safety predictions or risk zones..." rows={2}
                                        style={{ resize: 'none', fontSize: '13px' }} />
                                    <button onClick={send} disabled={!input.trim() || typing}
                                        style={{ padding: '0 14px', background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', border: 'none', borderRadius: '10px', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '16px', flexShrink: 0, opacity: (!input.trim() || typing) ? 0.5 : 1 }}>➤</button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ fontWeight: 700, color: '#fff', fontSize: '13px', marginBottom: '4px' }}>💡 Quick Prompts</div>
                                {["What's the highest risk zone now?", "Predict tonight's incident count", "Safest route MG Road to Whitefield", "Which area improved most this week?", "Summarise today's anomalies", "What actions should BBMP take?"].map(p => (
                                    <button key={p} onClick={() => setInput(p)}
                                        style={{ padding: '9px 12px', textAlign: 'left', background: 'rgba(156,107,255,0.08)', border: '1px solid rgba(156,107,255,0.15)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontFamily: 'inherit', fontSize: '12px', lineHeight: 1.4, transition: 'all 0.15s' }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(156,107,255,0.18)'; e.currentTarget.style.color = '#fff'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(156,107,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                                    >{p}</button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIInsights;
