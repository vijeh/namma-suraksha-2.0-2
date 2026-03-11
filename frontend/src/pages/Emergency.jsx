import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import { emergencyAPI } from '../services/api';
import usePageBackground from '../hooks/usePageBackground';

/* ─── Mock active emergencies ─────────────────────────────── */
const INITIAL_EMERGENCIES = [
  {
    id: 'SOS-001', type: 'medical', severity: 'critical', status: 'active',
    location: { name: 'MG Road', lat: 12.9758, lng: 77.6094 },
    description: 'Person collapsed near MG Road metro station',
    triggered_by: 'citizen', timestamp: new Date(Date.now() - 300000).toISOString(),
    response_teams: ['ambulance', 'police'], eta: '3 min', user: 'Meena K.',
  },
  {
    id: 'SOS-002', type: 'fire', severity: 'critical', status: 'dispatched',
    location: { name: 'Whitefield Industrial Area', lat: 12.9698, lng: 77.7499 },
    description: 'Factory fire reported, multiple workers evacuating',
    triggered_by: 'auto_detect', timestamp: new Date(Date.now() - 600000).toISOString(),
    response_teams: ['fire_dept', 'ambulance', 'police'], eta: '7 min', user: 'Factory IoT Sensor',
  },
  {
    id: 'SOS-003', type: 'crime', severity: 'high', status: 'active',
    location: { name: 'Koramangala Bus Stop', lat: 12.9352, lng: 77.6245 },
    description: 'Chain snatching near 5th block Koramangala',
    triggered_by: 'citizen', timestamp: new Date(Date.now() - 900000).toISOString(),
    response_teams: ['police'], eta: '5 min', user: 'Anonymous',
  },
];

const RESPONSE_TEAMS = [
  { id: 'police', emoji: '👮', name: 'Police Control Room', status: 'online', dispatched: 3, available: 12 },
  { id: 'ambulance', emoji: '🚑', name: 'BBMP Ambulance', status: 'online', dispatched: 2, available: 8 },
  { id: 'fire_dept', emoji: '🚒', name: 'Fire Department', status: 'online', dispatched: 1, available: 5 },
  { id: 'disaster', emoji: '⛑️', name: 'Disaster Management', status: 'standby', dispatched: 0, available: 4 },
  { id: 'traffic', emoji: '🚦', name: 'Traffic Control', status: 'online', dispatched: 5, available: 15 },
];

const EMERGENCY_TYPES = [
  { value: 'medical', label: 'Medical Emergency', emoji: '🏥' },
  { value: 'fire', label: 'Fire', emoji: '🔥' },
  { value: 'crime', label: 'Crime/Threat', emoji: '🚨' },
  { value: 'accident', label: 'Accident', emoji: '💥' },
  { value: 'flood', label: 'Flood/Disaster', emoji: '🌊' },
  { value: 'other', label: 'Other', emoji: '⚠️' },
];

const TYPE_COLORS = {
  medical: '#ff3366', fire: '#ff8800', crime: '#9c6bff',
  accident: '#ffaa00', flood: '#00b4ff', other: '#666',
};

const STATUS_COLORS_EM = {
  active: { bg: 'rgba(255,51,102,0.2)', color: '#ff3366', label: '🔴 ACTIVE' },
  dispatched: { bg: 'rgba(255,170,0,0.2)', color: '#ffaa00', label: '🟡 DISPATCHED' },
  resolved: { bg: 'rgba(0,255,136,0.2)', color: '#00ff88', label: '🟢 RESOLVED' },
  standby: { bg: 'rgba(0,180,255,0.2)', color: '#00b4ff', label: '🔵 STANDBY' },
};

/* ─── SOS Activation Modal ────────────────────────────────── */
const SOSModal = ({ onClose, onActivate, contacts }) => {
  const [type, setType] = useState('medical');
  const [desc, setDesc] = useState('');
  const [countdown, setCd] = useState(null);
  const [locName, setLocName] = useState('Current Location');
  const validContacts = (contacts || []).filter(c => c.name.trim() && c.phone.trim());

  const startCountdown = () => {
    let c = 5;
    setCd(c);
    const t = setInterval(() => {
      c--;
      if (c <= 0) {
        clearInterval(t);
        setCd(null);
        onActivate({ type, description: desc, location: { name: locName, lat: 12.9716, lng: 77.5946 } });
      } else {
        setCd(c);
      }
    }, 1000);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, backdropFilter: 'blur(10px)' }}>
      <div style={{
        width: '480px', padding: '32px',
        background: '#0f0a15',
        border: '2px solid rgba(255,51,102,0.4)',
        borderRadius: '20px',
        boxShadow: '0 0 60px rgba(255,51,102,0.3)',
        animation: 'fadeInUp 0.2s ease',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '48px', marginBottom: '8px', animation: 'pulse-dot 1.5s infinite' }}>🚨</div>
          <div style={{ fontWeight: 900, fontSize: '24px', color: '#ff3366', letterSpacing: '-0.5px' }}>EMERGENCY SOS</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>Emergency services + your personal contacts will be alerted</div>
        </div>

        {/* Personal contacts preview */}
        {validContacts.length > 0 ? (
          <div style={{ padding: '10px 14px', background: 'rgba(255,51,102,0.06)', border: '1px solid rgba(255,51,102,0.2)', borderRadius: '10px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: '#ff3366', fontWeight: 700, marginBottom: '6px' }}>📞 Will notify {validContacts.length} personal contact{validContacts.length > 1 ? 's' : ''}:</div>
            {validContacts.map((c, i) => (
              <div key={i} style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'flex', gap: '8px', marginBottom: '2px' }}>
                <span>👤</span><strong style={{ color: '#fff' }}>{c.name}</strong><span style={{ color: 'rgba(255,255,255,0.4)' }}>{c.phone}</span>{c.relation && <span style={{ color: '#ffaa00' }}>({c.relation})</span>}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '10px 14px', background: 'rgba(255,170,0,0.08)', border: '1px solid rgba(255,170,0,0.25)', borderRadius: '10px', marginBottom: '16px', fontSize: '12px', color: '#ffaa00' }}>
            ⚠️ No personal emergency contacts saved. Go to <strong>Settings → Profile</strong> to add them.
          </div>
        )}

        <div style={{ marginBottom: '14px' }}>
          <label className="ns-label">Emergency Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            {EMERGENCY_TYPES.map(t => (
              <button key={t.value} onClick={() => setType(t.value)}
                style={{
                  padding: '10px 8px', borderRadius: '8px', cursor: 'pointer',
                  border: type === t.value ? '2px solid #ff3366' : '1px solid rgba(255,255,255,0.1)',
                  background: type === t.value ? 'rgba(255,51,102,0.15)' : 'rgba(255,255,255,0.03)',
                  color: type === t.value ? '#ff3366' : 'rgba(255,255,255,0.6)',
                  fontFamily: 'inherit', fontSize: '12px', fontWeight: 600, textAlign: 'center',
                }}>
                <div style={{ fontSize: '20px', marginBottom: '2px' }}>{t.emoji}</div>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label className="ns-label">Your Location</label>
          <input className="ns-input" value={locName} onChange={e => setLocName(e.target.value)} placeholder="Area name..." />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label className="ns-label">Additional Details</label>
          <textarea className="ns-input" rows={2} value={desc} onChange={e => setDesc(e.target.value)}
            placeholder="Describe the emergency..." style={{ resize: 'none' }} />
        </div>

        {countdown !== null ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ fontSize: '64px', fontWeight: 900, color: '#ff3366', lineHeight: 1 }}>{countdown}</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', marginTop: '8px' }}>Activating in {countdown} seconds...</div>
            <button onClick={() => setCd(null)}
              style={{ marginTop: '12px', padding: '8px 20px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontFamily: 'inherit', fontSize: '13px' }}>
              Cancel
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={onClose}
              style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontFamily: 'inherit', fontSize: '14px' }}>
              Cancel
            </button>
            <button onClick={startCountdown}
              style={{ flex: 2, padding: '12px', background: 'linear-gradient(135deg,#ff3366,#ff6666)', border: 'none', borderRadius: '10px', cursor: 'pointer', color: '#fff', fontWeight: 900, fontFamily: 'inherit', fontSize: '16px', boxShadow: '0 0 20px rgba(255,51,102,0.4)', letterSpacing: '1px' }}>
              🚨 ACTIVATE SOS
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Emergency Page ─────────────────────────────────────── */
const Emergency = () => {
  const { sidebarCollapsed, addNotification, setSosActive, emergencyContacts } = useStore();
  const validPersonalContacts = (emergencyContacts || []).filter(c => c.name.trim() && c.phone.trim());
  const sideW = sidebarCollapsed ? 68 : 260;
  usePageBackground('emergency');
  const [emergencies, setEmergencies] = useState(INITIAL_EMERGENCIES);
  const [showSOS, setShowSOS] = useState(false);
  const [timeNow, setTimeNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTimeNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const getElapsed = (ts) => {
    const m = Math.floor((timeNow - new Date(ts)) / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    return `${Math.floor(m / 60)}h ${m % 60}m ago`;
  };

  const activateSOS = async (data) => {
    try {
      await emergencyAPI.triggerSOS(data);
    } catch { }
    const newEm = {
      id: `SOS-${Date.now()}`,
      ...data,
      severity: 'critical', status: 'active',
      triggered_by: 'citizen', timestamp: new Date().toISOString(),
      response_teams: ['police', 'ambulance'], eta: '5-8 min', user: 'You',
    };
    setEmergencies(es => [newEm, ...es]);
    setSosActive(true);
    setShowSOS(false);
    // Notify emergency services
    addNotification({ icon: '🚨', title: 'SOS Activated!', message: `Emergency services alerted for: ${data.type} at ${data.location.name}` });
    // Notify each personal emergency contact
    validPersonalContacts.forEach((c) => {
      setTimeout(() => {
        addNotification({
          icon: '📞',
          title: `Calling & SMS → ${c.name}`,
          message: `${c.relation ? `[${c.relation}]` : 'Contact'} ${c.phone} notified with your location: ${data.location.name}`,
        });
      }, 500);
    });
    if (validPersonalContacts.length === 0) {
      addNotification({ icon: '⚠️', title: 'No Personal Contacts!', message: 'Go to Settings → Profile to add emergency contacts who will be called on SOS.' });
    }
  };

  const resolveEmergency = (id) => {
    setEmergencies(es => es.map(e => e.id === id ? { ...e, status: 'resolved' } : e));
    addNotification({ icon: '✅', title: 'Emergency Resolved', message: `Emergency ${id} has been marked as resolved.` });
  };

  const activeCount = emergencies.filter(e => e.status !== 'resolved').length;
  const resolvedCount = emergencies.filter(e => e.status === 'resolved').length;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
        <Topbar title="🚨 Emergency Response" subtitle="Real-time emergency coordination center" />

        <div style={{ padding: '88px 24px 24px' }} className="page-enter">
          {/* ─── Top Stats ──────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '14px', marginBottom: '24px' }}>
            {[
              { v: activeCount, l: 'Active Emergencies', c: '#ff3366', e: '🚨' },
              { v: resolvedCount, l: 'Resolved Today', c: '#00ff88', e: '✅' },
              { v: '4.2 min', l: 'Avg Response Time', c: '#ffaa00', e: '⏱️' },
              { v: '98.2%', l: 'Response Rate', c: '#00b4ff', e: '📊' },
              { v: '25', l: 'Units Available', c: '#9c6bff', e: '🚔' },
            ].map(s => (
              <div key={s.l} className="glass-card" style={{ padding: '16px 18px', borderLeft: `3px solid ${s.c}`, textAlign: 'center' }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>{s.e}</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{s.v}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '3px' }}>{s.l}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px' }}>
            {/* ─── Left: Emergencies List ─────────────────────── */}
            <div>
              {/* Activate SOS Button */}
              <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                <button
                  onClick={() => setShowSOS(true)}
                  className="sos-button"
                  style={{
                    width: '180px', height: '180px', borderRadius: '50%',
                    background: 'linear-gradient(135deg,#ff1a4e,#ff4466)',
                    border: 'none', cursor: 'pointer',
                    color: '#fff', fontWeight: 900, fontSize: '16px',
                    letterSpacing: '1px', lineHeight: 1.4,
                    fontFamily: 'inherit',
                    boxShadow: '0 0 40px rgba(255,51,102,0.5), inset 0 2px 4px rgba(255,255,255,0.1)',
                    position: 'relative', display: 'inline-flex',
                    alignItems: 'center', justifyContent: 'center',
                    flexDirection: 'column', gap: '4px',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.boxShadow = '0 0 60px rgba(255,51,102,0.7), inset 0 2px 4px rgba(255,255,255,0.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 0 40px rgba(255,51,102,0.5), inset 0 2px 4px rgba(255,255,255,0.1)'; }}
                >
                  <span style={{ fontSize: '40px' }}>🚨</span>
                  <span>EMERGENCY</span>
                  <span>SOS</span>
                </button>
                <div style={{ marginTop: '12px', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                  Press to alert all emergency services immediately
                </div>
              </div>

              {/* Active Emergencies */}
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '12px' }}>
                Active Emergencies ({activeCount})
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {emergencies.map(em => {
                  const sc = STATUS_COLORS_EM[em.status] || STATUS_COLORS_EM.active;
                  const tc = TYPE_COLORS[em.type] || '#666';
                  return (
                    <div key={em.id} className="glass-card" style={{
                      padding: '18px',
                      borderLeft: `4px solid ${tc}`,
                      animation: em.status === 'active' ? undefined : undefined,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                        <div style={{
                          width: '48px', height: '48px', borderRadius: '12px',
                          background: `${tc}20`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '22px', flexShrink: 0,
                        }}>
                          {EMERGENCY_TYPES.find(t => t.value === em.type)?.emoji || '🚨'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>{em.id}</span>
                            <span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: sc.bg, color: sc.color }}>{sc.label}</span>
                            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>• {getElapsed(em.timestamp)}</span>
                          </div>
                          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', marginBottom: '6px' }}>{em.description}</div>
                          <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', flexWrap: 'wrap' }}>
                            <span>📍 {em.location?.name}</span>
                            <span>👤 {em.user}</span>
                            <span>⏱️ ETA: {em.eta}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap' }}>
                            {em.response_teams.map(t => {
                              const team = RESPONSE_TEAMS.find(rt => rt.id === t);
                              return team ? (
                                <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>
                                  {team.emoji} {team.name}
                                </span>
                              ) : null;
                            })}
                          </div>
                        </div>
                        {em.status !== 'resolved' && (
                          <button onClick={() => resolveEmergency(em.id)}
                            style={{ padding: '6px 14px', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.25)', borderRadius: '8px', cursor: 'pointer', color: '#00ff88', fontFamily: 'inherit', fontSize: '12px', fontWeight: 600, flexShrink: 0, whiteSpace: 'nowrap' }}>
                            ✓ Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ─── Right: Agency Status ────────────────────────── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Agency status */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '14px' }}>🚔 Response Teams</div>
                {RESPONSE_TEAMS.map(team => (
                  <div key={team.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ fontSize: '22px' }}>{team.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>{team.name}</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>
                        {team.dispatched} dispatched · {team.available} available
                      </div>
                    </div>
                    <span style={{
                      padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: 700,
                      background: team.status === 'online' ? 'rgba(0,255,136,0.15)' : 'rgba(255,170,0,0.15)',
                      color: team.status === 'online' ? '#00ff88' : '#ffaa00',
                    }}>{team.status.toUpperCase()}</span>
                  </div>
                ))}
              </div>

              {/* Personal Emergency Contacts */}
              <div className="glass-card" style={{ padding: '20px', borderTop: validPersonalContacts.length > 0 ? '3px solid #ff3366' : '3px solid #ffaa00' }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '4px' }}>👥 Your Emergency Contacts</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>Notified automatically when you activate SOS</div>
                {validPersonalContacts.length === 0 ? (
                  <div style={{ padding: '16px', background: 'rgba(255,170,0,0.07)', border: '1px solid rgba(255,170,0,0.2)', borderRadius: '10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', marginBottom: '6px' }}>⚠️</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffaa00', marginBottom: '4px' }}>No Contacts Saved!</div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>Go to <strong style={{ color: '#fff' }}>Settings → Profile</strong> to add 2–3 emergency contacts. They will be called &amp; messaged when you trigger SOS.</div>
                  </div>
                ) : (
                  validPersonalContacts.map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,51,102,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>👤</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>{c.name}</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '1px' }}>{c.relation || 'Contact'}</div>
                      </div>
                      <a href={`tel:${c.phone}`} style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '13px', fontWeight: 700, color: '#ff3366', textDecoration: 'none' }}>{c.phone}</a>
                    </div>
                  ))
                )}
              </div>

              {/* National Emergency Contacts */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '14px' }}>📞 National Helplines</div>
                {[
                  { name: 'Police Control Room', number: '100', emoji: '👮' },
                  { name: 'Fire Department', number: '101', emoji: '🚒' },
                  { name: 'Ambulance / BBMP', number: '108', emoji: '🚑' },
                  { name: 'Women Helpline', number: '1091', emoji: '🚺' },
                  { name: 'Child Helpline', number: '1098', emoji: '👶' },
                  { name: 'Disaster Management', number: '1077', emoji: '⛑️' },
                  { name: 'Traffic Police', number: '103', emoji: '🚦' },
                ].map(c => (
                  <div key={c.number} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ fontSize: '18px' }}>{c.emoji}</span>
                    <div style={{ flex: 1, fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{c.name}</div>
                    <a href={`tel:${c.number}`} style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '14px', fontWeight: 700, color: '#00ff88', textDecoration: 'none' }}>{c.number}</a>
                  </div>
                ))}
              </div>

              {/* AI Prediction */}
              <div className="glass-card" style={{ padding: '20px', borderColor: 'rgba(156,107,255,0.2)' }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '8px' }}>🤖 AI Risk Prediction</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '12px' }}>Next 2 hours risk forecast</div>
                {[
                  { zone: 'Marathahalli Bridge', risk: 82, trend: '↑' },
                  { zone: 'MG Road Metro', risk: 65, trend: '→' },
                  { zone: 'Koramangala 5th Blk', risk: 58, trend: '↓' },
                  { zone: 'Whitefield IT Park', risk: 44, trend: '→' },
                ].map(p => (
                  <div key={p.zone} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{p.zone}</span>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: p.risk > 75 ? '#ff3366' : p.risk > 60 ? '#ffaa00' : '#00ff88' }}>
                        {p.trend} {p.risk}%
                      </span>
                    </div>
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{
                        width: `${p.risk}%`,
                        background: p.risk > 75 ? 'linear-gradient(90deg,#ff3366,#ff6666)' : p.risk > 60 ? 'linear-gradient(90deg,#ff8800,#ffaa00)' : 'linear-gradient(90deg,#00ff88,#00cc6e)',
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSOS && <SOSModal onClose={() => setShowSOS(false)} onActivate={activateSOS} contacts={emergencyContacts} />}
    </div>
  );
};

export default Emergency;
