import React, { useState, useEffect, useRef } from 'react';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import { analyticsAPI } from '../services/api';
import usePageBackground from '../hooks/usePageBackground';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, RadialLinearScale, Title, Tooltip, Legend, Filler);

/* ─── Data ───────────────────────────────────────────────── */
const WEEKLY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHLY_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ZONE_DATA = [
  { zone: 'North Bangalore', reports: 45, resolved: 38, safetyScore: 82 },
  { zone: 'South Bangalore', reports: 62, resolved: 54, safetyScore: 87 },
  { zone: 'East Bangalore', reports: 38, resolved: 30, safetyScore: 79 },
  { zone: 'West Bangalore', reports: 29, resolved: 25, safetyScore: 86 },
  { zone: 'Central Bangalore', reports: 71, resolved: 60, safetyScore: 84 },
];

const PREDICTIONS = [
  { category: 'Road Safety', current: 74, predicted: 68, trend: 'down', risk: 'high' },
  { category: 'Women Safety', current: 82, predicted: 85, trend: 'up', risk: 'medium' },
  { category: 'Infrastructure', current: 61, predicted: 63, trend: 'up', risk: 'medium' },
  { category: 'Environmental', current: 55, predicted: 49, trend: 'down', risk: 'high' },
  { category: 'Traffic Flow', current: 71, predicted: 72, trend: 'up', risk: 'low' },
  { category: 'Crime Rate', current: 88, predicted: 90, trend: 'up', risk: 'low' },
];

/* ─── Animated counter ──────────────────────────────────── */
const AnimatedCounter = ({ to, suffix = '' }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const dur = 1200;
    const step = (to - start) / (dur / 16);
    const t = setInterval(() => {
      start = Math.min(start + step, to);
      setVal(Math.floor(start));
      if (start >= to) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [to]);
  return <span>{val.toLocaleString()}{suffix}</span>;
};

/* ─── Analytics Page ────────────────────────────────────── */
const Analytics = () => {
  const { sidebarCollapsed } = useStore();
  const sideW = sidebarCollapsed ? 68 : 260;
  usePageBackground('analytics');
  const [period, setPeriod] = useState('weekly');
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  const labels = period === 'weekly' ? WEEKLY_LABELS : MONTHLY_LABELS;

  /* Chart configs */
  const chartDefaults = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 11 } } } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } } },
    },
  };

  const incidentTrendData = {
    labels,
    datasets: [
      { label: 'Reported', data: period === 'weekly' ? [45, 52, 48, 67, 72, 85, 92] : [320, 290, 310, 380, 420, 395, 450, 430, 410, 480, 520, 495], borderColor: '#ff3366', backgroundColor: 'rgba(255,51,102,0.08)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#ff3366' },
      { label: 'Resolved', data: period === 'weekly' ? [30, 42, 38, 55, 60, 70, 80] : [250, 225, 260, 320, 370, 345, 395, 380, 360, 430, 470, 450], borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.06)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#00ff88' },
      { label: 'AI Predicted', data: period === 'weekly' ? [55, 60, 58, 70, 80, 95, 105] : [350, 320, 340, 410, 455, 425, 480, 460, 445, 510, 555, 535], borderColor: '#9c6bff', backgroundColor: 'transparent', borderDash: [6, 3], tension: 0.4, pointRadius: 3, pointBackgroundColor: '#9c6bff' },
    ],
  };

  const categoryData = {
    labels: ['Pothole', 'Garbage', 'Traffic', 'Women Safety', 'Streetlight', 'Flood', 'Noise', 'Animal'],
    datasets: [{
      label: 'Total Reports',
      data: [35, 28, 42, 12, 8, 18, 6, 4],
      backgroundColor: ['#ffaa00', '#00b4ff', '#00ff88', '#ff3366', '#9c6bff', '#00e5ff', '#ff8800', '#66bb6a'],
      borderWidth: 0, borderRadius: 6,
    }],
  };

  const responseTimeData = {
    labels,
    datasets: [{
      label: 'Avg Response (min)',
      data: period === 'weekly' ? [18, 15, 14, 12, 10, 9, 8] : [25, 22, 20, 18, 16, 14, 12, 11, 10, 9, 8, 7],
      borderColor: '#00b4ff',
      backgroundColor: 'rgba(0,180,255,0.08)',
      fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#00b4ff',
    }],
  };

  const agencyRadarData = {
    labels: ['Response Time', 'Resolution Rate', 'Citizen Satisfaction', 'Coverage', 'Efficiency'],
    datasets: [
      { label: 'Police', data: [85, 78, 72, 90, 80], borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.1)', pointBackgroundColor: '#00ff88' },
      { label: 'BBMP', data: [70, 85, 68, 75, 72], borderColor: '#00b4ff', backgroundColor: 'rgba(0,180,255,0.07)', pointBackgroundColor: '#00b4ff' },
      { label: 'Fire Dept', data: [95, 90, 88, 70, 92], borderColor: '#ff8800', backgroundColor: 'rgba(255,136,0,0.07)', pointBackgroundColor: '#ff8800' },
    ],
  };

  const radarOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 11 } } } },
    scales: { r: { grid: { color: 'rgba(255,255,255,0.08)' }, ticks: { color: 'rgba(255,255,255,0.4)', backdropColor: 'transparent', font: { size: 10 } }, pointLabels: { color: 'rgba(255,255,255,0.7)', font: { size: 11 } }, angleLines: { color: 'rgba(255,255,255,0.06)' } } },
  };

  const heatmapData = [
    ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    ['00–04', [1, 2, 0, 1, 0, 3, 2]],
    ['04–08', [3, 4, 2, 3, 5, 4, 3]],
    ['08–12', [8, 9, 7, 10, 12, 6, 5]],
    ['12–16', [7, 8, 9, 8, 10, 7, 6]],
    ['16–20', [12, 15, 13, 14, 16, 11, 8]],
    ['20–24', [6, 8, 7, 9, 10, 14, 12]],
  ];
  const maxHeat = 16;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'trends', label: 'Trends' },
    { id: 'zones', label: 'Zone Analysis' },
    { id: 'ai', label: 'AI Predictions' },
    { id: 'agencies', label: 'Agency Performance' },
  ];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
        <Topbar title="📊 Analytics Dashboard" subtitle="Real-time Bengaluru safety intelligence & predictions" />

        <div style={{ padding: '88px 24px 24px' }} className="page-enter">
          {/* ─── Top KPI Cards ────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '12px', marginBottom: '24px' }}>
            {[
              { label: 'Total Reports', value: 1247, suffix: '', color: '#9c6bff', emoji: '📋' },
              { label: 'Resolved', value: 1062, suffix: '', color: '#00ff88', emoji: '✅' },
              { label: 'Resolution Rate', value: 85, suffix: '%', color: '#00b4ff', emoji: '📈' },
              { label: 'Avg Response', value: '8.3', suffix: ' min', color: '#ffaa00', emoji: '⏱️', noAnim: true },
              { label: 'Active Citizens', value: 14230, suffix: '', color: '#ff3366', emoji: '👥' },
              { label: 'Safety Score', value: 87, suffix: '%', color: '#00e5ff', emoji: '🛡️' },
            ].map(k => (
              <div key={k.label} className="glass-card" style={{ padding: '16px', borderTop: `3px solid ${k.color}`, textAlign: 'center' }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>{k.emoji}</div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
                  {k.noAnim ? k.value : <AnimatedCounter to={typeof k.value === 'number' ? k.value : 0} suffix={k.suffix} />}
                  {k.noAnim && k.suffix}
                </div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)', marginTop: '3px', fontWeight: 500 }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* ─── Period Selector + Tabs ───────────────────────── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {tabs.map(t => (
                <button key={t.id} onClick={() => setActiveSection(t.id)}
                  style={{
                    padding: '7px 14px', border: 'none', borderRadius: '8px', cursor: 'pointer',
                    fontFamily: 'inherit', fontSize: '13px', fontWeight: 600,
                    background: activeSection === t.id ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)',
                    color: activeSection === t.id ? '#00ff88' : 'rgba(255,255,255,0.5)',
                    borderBottom: activeSection === t.id ? '2px solid #00ff88' : '2px solid transparent',
                  }}>{t.label}</button>
              ))}
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
              {['weekly', 'monthly'].map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  style={{
                    padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', border: 'none',
                    fontFamily: 'inherit', fontSize: '12px', fontWeight: 500,
                    background: period === p ? 'rgba(0,180,255,0.15)' : 'rgba(255,255,255,0.05)',
                    color: period === p ? '#00b4ff' : 'rgba(255,255,255,0.5)',
                    textTransform: 'capitalize',
                  }}>{p}</button>
              ))}
            </div>
          </div>

          {/* ─── Overview Tab ─────────────────────────────────── */}
          {activeSection === 'overview' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div className="glass-card" style={{ padding: '20px' }}>
                  <div style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>Incident Trends</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '14px' }}>Reported vs Resolved vs AI Predicted</div>
                  <div style={{ height: '230px' }}><Line data={incidentTrendData} options={chartDefaults} /></div>
                </div>
                <div className="glass-card" style={{ padding: '20px' }}>
                  <div style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>Category Breakdown</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '14px' }}>Total reports by type</div>
                  <div style={{ height: '230px' }}><Doughnut data={{
                    labels: categoryData.labels,
                    datasets: [{ data: categoryData.datasets[0].data, backgroundColor: categoryData.datasets[0].backgroundColor, borderWidth: 0 }],
                  }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: 'rgba(255,255,255,0.6)', font: { size: 10 }, boxWidth: 10, padding: 6 } } }, cutout: '65%' }} /></div>
                </div>
              </div>

              {/* Heatmap */}
              <div className="glass-card" style={{ padding: '20px', marginBottom: '16px' }}>
                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>Incident Heatmap</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '14px' }}>Time-of-day vs Day-of-week incident density</div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ borderCollapse: 'separate', borderSpacing: '4px', minWidth: '600px' }}>
                    <thead>
                      <tr>
                        <th style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 400, padding: '4px 8px', textAlign: 'left', minWidth: '60px' }}></th>
                        {WEEKLY_LABELS.map(d => (
                          <th key={d} style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', fontWeight: 500, padding: '4px 8px', textAlign: 'center', minWidth: '60px' }}>{d}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {heatmapData.slice(1).map(([time, vals]) => (
                        <tr key={time}>
                          <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', padding: '4px 8px', whiteSpace: 'nowrap' }}>{time}</td>
                          {vals.map((v, i) => {
                            const intensity = v / maxHeat;
                            const r = Math.round(255 * Math.min(intensity * 1.5, 1));
                            const g = Math.round(255 * (1 - intensity));
                            const b = intensity < 0.3 ? 136 : 0;
                            return (
                              <td key={i} title={`${v} incidents`} data-tooltip={`${v} incidents`} style={{
                                width: '60px', height: '36px', borderRadius: '6px', textAlign: 'center',
                                background: v === 0 ? 'rgba(255,255,255,0.03)' : `rgba(${r},${g},${b},${0.2 + intensity * 0.65})`,
                                fontSize: '11px', color: v > 8 ? '#fff' : 'rgba(255,255,255,0.6)', fontWeight: v > 8 ? 700 : 400,
                                cursor: 'default', border: '1px solid rgba(255,255,255,0.04)',
                              }}>{v || ''}</td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '10px', fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>
                  <span>Low</span>
                  {[0.1, 0.3, 0.5, 0.7, 0.9].map(i => (
                    <div key={i} style={{ width: '24px', height: '12px', borderRadius: '2px', background: `rgba(${Math.round(255 * Math.min(i * 1.5, 1))},${Math.round(255 * (1 - i))},0,${0.2 + i * 0.65})` }} />
                  ))}
                  <span>High</span>
                </div>
              </div>
            </>
          )}

          {/* ─── Trends Tab ───────────────────────────────────── */}
          {activeSection === 'trends' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '14px' }}>Incident Volume</div>
                <div style={{ height: '260px' }}><Bar data={categoryData} options={{ ...chartDefaults, plugins: { legend: { display: false } } }} /></div>
              </div>
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '14px' }}>Response Time Improvement</div>
                <div style={{ height: '260px' }}><Line data={responseTimeData} options={chartDefaults} /></div>
              </div>
              <div className="glass-card" style={{ padding: '20px', gridColumn: '1/-1' }}>
                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '14px' }}>Weekly Incident Trends with AI Forecast</div>
                <div style={{ height: '240px' }}><Line data={incidentTrendData} options={chartDefaults} /></div>
              </div>
            </div>
          )}

          {/* ─── Zone Analysis Tab ─────────────────────────────── */}
          {activeSection === 'zones' && (
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>Zone-wise Analysis</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '20px' }}>Safety metrics by Bangalore zone</div>
              <table className="data-table" style={{ borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th>Zone</th>
                    <th>Reports</th>
                    <th>Resolved</th>
                    <th>Resolution Rate</th>
                    <th>Safety Score</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {ZONE_DATA.map(z => (
                    <tr key={z.zone}>
                      <td style={{ color: '#fff', fontWeight: 500 }}>{z.zone}</td>
                      <td>{z.reports}</td>
                      <td>{z.resolved}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="progress-bar-track" style={{ flex: 1 }}>
                            <div className="progress-bar-fill" style={{ width: `${Math.round(z.resolved / z.reports * 100)}%`, background: 'linear-gradient(90deg,#00ff88,#00cc6e)' }} />
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#00ff88', minWidth: '35px' }}>{Math.round(z.resolved / z.reports * 100)}%</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: z.safetyScore >= 85 ? '#00ff88' : z.safetyScore >= 75 ? '#ffaa00' : '#ff3366' }}>{z.safetyScore}%</span>
                      </td>
                      <td><span style={{ color: '#00ff88', fontWeight: 600 }}>↑ +{Math.floor(Math.random() * 8 + 2)}%</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ─── AI Predictions Tab ────────────────────────────── */}
          {activeSection === 'ai' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {PREDICTIONS.map(p => (
                <div key={p.category} className="glass-card" style={{ padding: '20px', borderLeft: `3px solid ${p.risk === 'high' ? '#ff3366' : p.risk === 'medium' ? '#ffaa00' : '#00ff88'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>{p.category}</div>
                    <span style={{
                      padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: 700,
                      background: p.risk === 'high' ? 'rgba(255,51,102,0.15)' : p.risk === 'medium' ? 'rgba(255,170,0,0.15)' : 'rgba(0,255,136,0.15)',
                      color: p.risk === 'high' ? '#ff3366' : p.risk === 'medium' ? '#ffaa00' : '#00ff88',
                    }}>{p.risk.toUpperCase()} RISK</span>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '2px' }}>Current</div>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff' }}>{p.current}%</div>
                    </div>
                    <div style={{ fontSize: '20px', alignSelf: 'center', color: 'rgba(255,255,255,0.3)' }}>→</div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '2px' }}>AI Predicted</div>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: p.trend === 'up' ? '#00ff88' : '#ff3366' }}>{p.predicted}%</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
                    <span>{p.trend === 'up' ? '📈' : '📉'}</span>
                    <span>{Math.abs(p.predicted - p.current)}% {p.trend === 'up' ? 'improvement' : 'increase'} predicted next week</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ─── Agency Performance Tab ────────────────────────── */}
          {activeSection === 'agencies' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '14px' }}>Agency Performance Radar</div>
                <div style={{ height: '280px' }}><Radar data={agencyRadarData} options={radarOptions} /></div>
              </div>
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ fontWeight: 700, color: '#fff', marginBottom: '14px' }}>Response Time by Agency</div>
                <div style={{ height: '280px' }}><Bar data={{
                  labels: ['Police', 'BBMP', 'Fire Dept', 'Disaster Mgmt', 'Traffic Ctrl'],
                  datasets: [{ label: 'Avg Response (min)', data: [4.2, 8.5, 3.1, 12.3, 5.7], backgroundColor: ['rgba(0,255,136,0.65)', 'rgba(0,180,255,0.65)', 'rgba(255,136,0,0.65)', 'rgba(255,51,102,0.65)', 'rgba(156,107,255,0.65)'], borderRadius: 6 }],
                }} options={{ ...chartDefaults, plugins: { legend: { display: false } } }} /></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
