import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import { reportsAPI, emergencyAPI, analyticsAPI } from '../services/api';
import api from '../services/api';
import usePageBackground from '../hooks/usePageBackground';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

/* ─── Mock data helpers ─────────────────────────────────────── */
const MOCK_STATS = {
  activeReports: 247,
  emergencyAlerts: 3,
  safetyScore: 87,
  activeUsers: 1423,
  resolvedToday: 42,
  avgResponseTime: '4.2 min',
  pendingReports: 38,
  communityPods: 12,
};

const MOCK_REPORTS = [
  { id: 1, type: 'pothole', title: 'Deep pothole near MG Road signal', location: 'MG Road', status: 'active', severity: 'high', time: '2 min ago', upvotes: 15 },
  { id: 2, type: 'garbage', title: 'Overflowing garbage bin', location: 'Koramangala', status: 'in-progress', severity: 'medium', time: '8 min ago', upvotes: 8 },
  { id: 3, type: 'women_safety', title: 'Harassment near bus stop', location: 'Marathahalli', status: 'active', severity: 'critical', time: '15 min ago', upvotes: 32 },
  { id: 4, type: 'streetlight', title: 'Broken streetlight on 4th cross', location: 'Indiranagar', status: 'pending', severity: 'low', time: '32 min ago', upvotes: 5 },
  { id: 5, type: 'traffic', title: 'Signal malfunction causing jams', location: 'Whitefield', status: 'in-progress', severity: 'high', time: '1 hr ago', upvotes: 22 },
  { id: 6, type: 'flood', title: 'Waterlogging after heavy rain', location: 'HSR Layout', status: 'active', severity: 'critical', time: '45 min ago', upvotes: 41 },
];

const HOTSPOTS = [
  { name: 'MG Road', count: 23, level: 'critical' },
  { name: 'Koramangala', count: 18, level: 'high' },
  { name: 'Marathahalli', count: 15, level: 'high' },
  { name: 'Whitefield', count: 12, level: 'medium' },
  { name: 'HSR Layout', count: 9, level: 'medium' },
  { name: 'Indiranagar', count: 7, level: 'low' },
];

const TYPE_INFO = {
  pothole: { emoji: '🕳️', color: '#ffaa00', label: 'Pothole' },
  garbage: { emoji: '🗑️', color: '#00b4ff', label: 'Garbage' },
  women_safety: { emoji: '🚺', color: '#ff3366', label: 'Women Safety' },
  streetlight: { emoji: '💡', color: '#9c6bff', label: 'Streetlight' },
  traffic: { emoji: '🚦', color: '#00ff88', label: 'Traffic' },
  flood: { emoji: '🌊', color: '#00e5ff', label: 'Flood' },
  emergency: { emoji: '🚨', color: '#ff3366', label: 'Emergency' },
};

const STATUS_COLORS = {
  active: { bg: 'rgba(255,51,102,0.15)', color: '#ff3366', label: 'ACTIVE' },
  'in-progress': { bg: 'rgba(255,170,0,0.15)', color: '#ffaa00', label: 'IN-PROGRESS' },
  pending: { bg: 'rgba(0,180,255,0.15)', color: '#00b4ff', label: 'PENDING' },
  resolved: { bg: 'rgba(0,255,136,0.15)', color: '#00ff88', label: 'RESOLVED' },
};

const SEV_COLORS = {
  critical: '#ff3366',
  high: '#ff8800',
  medium: '#ffaa00',
  low: '#00ff88',
};

/* ─── StatCard ──────────────────────────────────────────────── */
const StatCard = ({ value, label, icon, color, delta, onClick }) => (
  <div
    onClick={onClick}
    className="glass-card"
    style={{
      padding: '20px 22px',
      cursor: onClick ? 'pointer' : 'default',
      borderLeft: `3px solid ${color}`,
      position: 'relative', overflow: 'hidden',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
      <div style={{
        width: '44px', height: '44px', borderRadius: '10px',
        background: `${color}18`, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '22px', flexShrink: 0,
      }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '28px', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '3px', fontWeight: 500 }}>{label}</div>
        {delta !== undefined && (
          <div style={{
            fontSize: '11px', fontWeight: 600, marginTop: '4px',
            color: delta >= 0 ? '#00ff88' : '#ff3366',
          }}>
            {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}% vs yesterday
          </div>
        )}
      </div>
    </div>
  </div>
);

/* ─── Main Dashboard ────────────────────────────────────────── */
const Dashboard = () => {
  const navigate = useNavigate();
  const { sidebarCollapsed, addNotification, setConnected } = useStore();
  usePageBackground('dashboard');
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);
  const [stats, setStats] = useState(MOCK_STATS);
  const [recentReports, setRecentReports] = useState(MOCK_REPORTS);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState('reports');

  const sideW = sidebarCollapsed ? 68 : 260;

  /* Live clock */
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* Simulate real-time new reports */
  useEffect(() => {
    const t = setInterval(() => {
      const types = Object.keys(TYPE_INFO);
      const locs = ['MG Road', 'Koramangala', 'Whitefield', 'HSR Layout', 'Indiranagar'];
      const t2 = types[Math.floor(Math.random() * types.length)];
      addNotification({
        icon: TYPE_INFO[t2]?.emoji || '📋',
        title: 'New Report Submitted',
        message: `${TYPE_INFO[t2]?.label || t2} incident reported at ${locs[Math.floor(Math.random() * locs.length)]}`,
      });
    }, 25000);
    return () => clearInterval(t);
  }, [addNotification]);

  /* Fetch API data */
  const fetchData = useCallback(async () => {
    try {
      // Check backend is up — health lives at root /health (not /api/v1)
      await fetch('http://localhost:5000/health').then(r => { if (!r.ok) throw new Error('offline'); });
      setApiOnline(true);
      setConnected(true);

      // Fetch real data in parallel
      const [reportsRes, welcomeRes] = await Promise.all([
        reportsAPI.list({ limit: 6, page: 1 }),
        api.get('/'),                            // welcome route returns live stats
      ]);

      if (reportsRes.data?.data?.reports)
        setRecentReports(reportsRes.data.data.reports.slice(0, 6));

      const liveStats = welcomeRes.data?.data?.stats;
      if (liveStats) {
        setStats(s => ({
          ...s,
          activeReports: liveStats.totalReports ?? s.activeReports,
          emergencyAlerts: liveStats.activeEmergencies ?? s.emergencyAlerts,
          resolvedToday: liveStats.resolvedThisWeek ?? s.resolvedToday,
          communityPods: liveStats.pods ?? s.communityPods,
          activeUsers: liveStats.activeUsers ?? s.activeUsers,
        }));
      }
    } catch {
      setApiOnline(false);
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, [setConnected]);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* Chart configs */
  const lineData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Reports',
      data: [45, 52, 48, 67, 72, 85, 92],
      borderColor: '#00ff88',
      backgroundColor: 'rgba(0,255,136,0.08)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#00ff88',
      pointRadius: 4,
    }, {
      label: 'Resolved',
      data: [30, 42, 38, 55, 60, 70, 80],
      borderColor: '#00b4ff',
      backgroundColor: 'rgba(0,180,255,0.05)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#00b4ff',
      pointRadius: 4,
    }],
  };

  const lineOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } } }, tooltip: { mode: 'index', intersect: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
    },
  };

  const donutData = {
    labels: ['Pothole', 'Garbage', 'Traffic', 'Women Safety', 'Streetlight', 'Other'],
    datasets: [{ data: [35, 28, 42, 12, 8, 2], backgroundColor: ['#ffaa00', '#00b4ff', '#00ff88', '#ff3366', '#9c6bff', '#00e5ff'], borderWidth: 0 }],
  };
  const donutOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'right', labels: { color: 'rgba(255,255,255,0.65)', font: { size: 11 }, boxWidth: 12, padding: 8 } } },
    cutout: '70%',
  };

  const barData = {
    labels: ['Police', 'BBMP', 'Traffic Ctrl', 'Fire Dept', 'BESCOM'],
    datasets: [{
      label: 'Response Rate %',
      data: [85, 72, 90, 95, 68],
      backgroundColor: ['rgba(0,255,136,0.7)', 'rgba(0,180,255,0.7)', 'rgba(255,170,0,0.7)', 'rgba(255,51,102,0.7)', 'rgba(156,107,255,0.7)'],
      borderRadius: 6,
    }],
  };
  const barOptions = {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' }, max: 100 },
      y: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.6)' } },
    },
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="main-content" style={{ marginLeft: `${sideW}px`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'rotateSpin 2s linear infinite', display: 'inline-block' }}>🛡️</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>Loading Command Center</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>Initializing Namma Suraksha 2.0...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
        <Topbar title="⚡ Command Center" subtitle={`${currentTime.toLocaleTimeString()} · Bengaluru Safety Operations`} />

        <div style={{ padding: '88px 24px 24px 24px' }} className="page-enter">

          {/* API Status Banner */}
          {!apiOnline && (
            <div style={{
              padding: '12px 18px', marginBottom: '20px',
              background: 'rgba(255,170,0,0.1)',
              border: '1px solid rgba(255,170,0,0.25)',
              borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px',
              fontSize: '13px', color: '#ffaa00',
            }}>
              ⚠️ <strong>Demo Mode</strong> — Backend not connected. Showing live demo data. Start the backend server to connect real database.
              <button onClick={fetchData} style={{ marginLeft: 'auto', background: 'rgba(255,170,0,0.15)', border: '1px solid rgba(255,170,0,0.3)', borderRadius: '6px', padding: '4px 10px', color: '#ffaa00', cursor: 'pointer', fontFamily: 'inherit', fontSize: '12px' }}>
                Retry Connection
              </button>
            </div>
          )}

          {/* ─── STAT CARDS ─────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
            <StatCard value={stats.activeReports} label="Active Reports" icon="📋" color="#00ff88" delta={12} onClick={() => navigate('/reports')} />
            <StatCard value={stats.emergencyAlerts} label="Emergency Alerts" icon="🚨" color="#ff3366" delta={-25} onClick={() => navigate('/emergency')} />
            <StatCard value={`${stats.safetyScore}%`} label="Safety Score" icon="🛡️" color="#9c6bff" delta={3} />
            <StatCard value={stats.activeUsers.toLocaleString()} label="Active Citizens" icon="👥" color="#00b4ff" delta={8} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
            <StatCard value={stats.resolvedToday} label="Resolved Today" icon="✅" color="#00ff88" />
            <StatCard value={stats.avgResponseTime} label="Avg Response Time" icon="⏱️" color="#ffaa00" />
            <StatCard value={stats.pendingReports} label="Pending Reports" icon="⏳" color="#ff8800" />
            <StatCard value={stats.communityPods} label="Community Pods" icon="🏘️" color="#00e5ff" />
          </div>

          {/* ─── MAIN GRID ──────────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px', marginBottom: '20px' }}>

            {/* Chart - Weekly Trends */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px' }}>Weekly Incident Trends</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Reports submitted vs resolved</div>
                </div>
                <span className="badge badge-green" style={{ fontSize: '10px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00ff88', display: 'inline-block', marginRight: '4px', animation: 'pulse-dot 2s infinite' }} />
                  LIVE
                </span>
              </div>
              <div style={{ height: '220px' }}>
                <Line data={lineData} options={lineOptions} />
              </div>
            </div>

            {/* Donut - Category Breakdown */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '4px' }}>Report Categories</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '16px' }}>Distribution by type</div>
              <div style={{ height: '220px' }}>
                <Doughnut data={donutData} options={donutOptions} />
              </div>
            </div>
          </div>

          {/* ─── 2nd ROW GRID ───────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px 280px', gap: '20px', marginBottom: '20px' }}>

            {/* Recent Reports Table */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px' }}>Recent Reports</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['reports', 'emergencies'].map(tab => (
                    <button key={tab}
                      onClick={() => setActiveTab(tab)}
                      style={{
                        padding: '5px 12px', borderRadius: '6px', cursor: 'pointer',
                        border: 'none', fontFamily: 'inherit', fontSize: '12px', fontWeight: 600,
                        background: activeTab === tab ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)',
                        color: activeTab === tab ? '#00ff88' : 'rgba(255,255,255,0.5)',
                        textTransform: 'capitalize',
                      }}
                    >{tab}</button>
                  ))}
                  <button
                    onClick={() => navigate('/reports')}
                    style={{ padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.6)', fontFamily: 'inherit', fontSize: '12px' }}
                  >View all →</button>
                </div>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Severity</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((r) => {
                    const ti = TYPE_INFO[r.type] || { emoji: '📋', color: '#aaa', label: r.type };
                    const st = STATUS_COLORS[r.status] || STATUS_COLORS.pending;
                    return (
                      <tr key={r.id} onClick={() => navigate('/reports')} style={{ cursor: 'pointer' }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '16px' }}>{ti.emoji}</span>
                            <span style={{ color: '#fff', fontWeight: 500, fontSize: '13px' }}>{ti.label}</span>
                          </div>
                        </td>
                        <td style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>{r.location?.name || r.location}</td>
                        <td>
                          <span style={{
                            padding: '3px 8px', borderRadius: '99px',
                            fontSize: '10px', fontWeight: 700,
                            background: st.bg, color: st.color,
                          }}>{st.label}</span>
                        </td>
                        <td>
                          <span style={{ color: SEV_COLORS[r.severity] || '#aaa', fontWeight: 600, fontSize: '12px', textTransform: 'uppercase' }}>
                            {r.severity}
                          </span>
                        </td>
                        <td style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{r.time || r.created_at?.slice(0, 10)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Hotspots */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '4px' }}>🔥 Incident Hotspots</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '16px' }}>Today's high-activity zones</div>
              {HOTSPOTS.map((h, i) => (
                <div key={h.name} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <span style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>
                      {i + 1}. {h.name}
                    </span>
                    <span style={{
                      fontSize: '11px', fontWeight: 700,
                      color: h.level === 'critical' ? '#ff3366' : h.level === 'high' ? '#ff8800' : h.level === 'medium' ? '#ffaa00' : '#00ff88',
                    }}>{h.count} incidents</span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{
                      width: `${(h.count / 23) * 100}%`,
                      background: h.level === 'critical' ? 'linear-gradient(90deg,#ff3366,#ff6666)' :
                        h.level === 'high' ? 'linear-gradient(90deg,#ff8800,#ffaa00)' :
                          h.level === 'medium' ? 'linear-gradient(90deg,#ffaa00,#ffcc44)' :
                            'linear-gradient(90deg,#00ff88,#00cc6e)',
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Agency Response Bar */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '4px' }}>Agency Performance</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '16px' }}>Response rates this week</div>
              <div style={{ height: '240px' }}>
                <Bar data={barData} options={barOptions} />
              </div>
            </div>
          </div>

          {/* ─── QUICK ACTIONS ──────────────────────────────────────── */}
          <div className="glass-card" style={{ padding: '20px' }}>
            <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '16px' }}>⚡ Quick Actions</div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {[
                { label: '🚨 Trigger SOS', onClick: () => navigate('/emergency'), color: 'linear-gradient(135deg,#ff3366,#ff6666)', text: '#fff' },
                { label: '📋 New Report', onClick: () => navigate('/reports'), color: 'linear-gradient(135deg,#00ff88,#00cc6e)', text: '#000' },
                { label: '🗺️ View Safety Map', onClick: () => navigate('/map'), color: 'linear-gradient(135deg,#00b4ff,#0088cc)', text: '#fff' },
                { label: '📊 Full Analytics', onClick: () => navigate('/analytics'), color: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', text: '#fff' },
                { label: '👥 Community Pods', onClick: () => navigate('/community'), color: 'linear-gradient(135deg,#ffaa00,#ff8800)', text: '#000' },
                { label: '🤖 AI Insights', onClick: () => navigate('/ai'), color: 'linear-gradient(135deg,#00e5ff,#00b4ff)', text: '#000' },
              ].map((a) => (
                <button key={a.label}
                  onClick={a.onClick}
                  style={{
                    padding: '10px 20px', background: a.color, border: 'none',
                    borderRadius: '10px', cursor: 'pointer', color: a.text,
                    fontWeight: 700, fontSize: '13px', fontFamily: 'inherit',
                    transition: 'all 0.2s ease', flexShrink: 0,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >{a.label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
