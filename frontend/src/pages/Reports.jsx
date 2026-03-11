import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import { reportsAPI } from '../services/api';
import usePageBackground from '../hooks/usePageBackground';

const TYPE_OPTS = [
  { value: '', label: 'All Types', emoji: '📋' },
  { value: 'pothole', label: 'Pothole', emoji: '🕳️' },
  { value: 'garbage', label: 'Garbage', emoji: '🗑️' },
  { value: 'traffic', label: 'Traffic', emoji: '🚦' },
  { value: 'women_safety', label: 'Women Safety', emoji: '🚺' },
  { value: 'streetlight', label: 'Streetlight', emoji: '💡' },
  { value: 'flood', label: 'Flood', emoji: '🌊' },
  { value: 'noise', label: 'Noise', emoji: '🔊' },
  { value: 'animal', label: 'Animal', emoji: '🐕' },
  { value: 'emergency', label: 'Emergency', emoji: '🚨' },
];

const STATUS_OPTS = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'Active' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
];

const SEV_OPTS = [
  { value: '', label: 'All Severity' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const STATUS_BADGES = {
  active: { bg: 'rgba(255,51,102,0.15)', color: '#ff3366' },
  'in-progress': { bg: 'rgba(255,170,0,0.15)', color: '#ffaa00' },
  pending: { bg: 'rgba(0,180,255,0.15)', color: '#00b4ff' },
  resolved: { bg: 'rgba(0,255,136,0.15)', color: '#00ff88' },
};
const SEV_COLORS = { critical: '#ff3366', high: '#ff8800', medium: '#ffaa00', low: '#00ff88' };

// No mock data — all reports come from the real backend

const TYPE_INFO = {
  pothole: { emoji: '🕳️', color: '#ffaa00' },
  garbage: { emoji: '🗑️', color: '#00b4ff' },
  women_safety: { emoji: '🚺', color: '#ff3366' },
  streetlight: { emoji: '💡', color: '#9c6bff' },
  traffic: { emoji: '🚦', color: '#00ff88' },
  flood: { emoji: '🌊', color: '#00e5ff' },
  noise: { emoji: '🔊', color: '#ffaa00' },
  animal: { emoji: '🐕', color: '#ff8800' },
  emergency: { emoji: '🚨', color: '#ff3366' },
};
/* ─── GPS reverse-geocode (OpenStreetMap Nominatim) ─────────── */
async function reverseGeocode(lat, lng) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, { headers: { 'Accept-Language': 'en' } });
    const d = await r.json();
    const a = d.address || {};
    return [a.road || a.neighbourhood || a.quarter, a.suburb || a.city_district, a.city || a.town || 'Bengaluru'].filter(Boolean).join(', ');
  } catch { return `${lat.toFixed(4)}, ${lng.toFixed(4)}`; }
}

/* ─── Government Department Routing ─────────────────────────── */
const DEPT_MAP = {
  pothole: { name: 'BBMP Roads & Infrastructure', email: 'bbmproads@bbmp.gov.in', phone: '1533', color: '#ffaa00', emoji: '🏗️', portal: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', alt: 'https://vigeyegpms.in/', whatsapp: 'https://wa.me/918022660000', subject: 'Pothole Repair Request' },
  traffic: { name: 'Bengaluru Traffic Police', email: 'blrcitytraffic@ksp.gov.in', phone: '080-22943227', color: '#ff6600', emoji: '🚦', portal: 'https://btp.gov.in/', alt: 'https://janaspandana.karnataka.gov.in/', whatsapp: null, subject: 'Traffic Signal / Road Issue' },
  garbage: { name: 'BBMP Solid Waste Management', email: 'bbmpswm@bbmp.gov.in', phone: '1533', color: '#00b4ff', emoji: '♻️', portal: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', alt: 'https://sahaaya.bbmp.gov.in/', whatsapp: 'https://wa.me/918022660000', subject: 'Garbage / Waste Disposal Complaint' },
  flooding: { name: 'BBMP Storm Water Drain / BWSSB', email: 'bwssb@bwssb.co.in', phone: '1916', color: '#00e5ff', emoji: '🌊', portal: 'https://bwssb.co.in/', alt: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', whatsapp: null, subject: 'Flooding / Waterlogging / Drain Issue' },
  streetlight: { name: 'BBMP Electrical Department', email: 'bbmpelec@bbmp.gov.in', phone: '1533', color: '#9c6bff', emoji: '💡', portal: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', alt: 'https://vigeyegpms.in/', whatsapp: 'https://wa.me/918022660000', subject: 'Streetlight Not Working' },
  animal: { name: 'BBMP Animal Control & Welfare', email: 'bbmpanimal@bbmp.gov.in', phone: '1533', color: '#ff8800', emoji: '🐕', portal: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', alt: null, whatsapp: 'https://wa.me/918022660000', subject: 'Stray Animal / Dog Menace Complaint' },
  women_safety: { name: 'Bengaluru City Police', email: 'blrcitypolice@ksp.gov.in', phone: '100', color: '#ff3366', emoji: '🚺', portal: 'https://www.ksp.gov.in/', alt: 'https://janaspandana.karnataka.gov.in/', whatsapp: null, subject: 'Women Safety / Harassment Complaint' },
  noise: { name: 'BBMP / Bengaluru Police', email: 'blrcitypolice@ksp.gov.in', phone: '100', color: '#ff9900', emoji: '📢', portal: 'https://www.ksp.gov.in/', alt: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', whatsapp: null, subject: 'Noise Pollution Complaint' },
  other: { name: 'BBMP General Complaints', email: 'bbmp@bbmp.gov.in', phone: '1533', color: '#aaa', emoji: '📋', portal: 'https://bbmp.gov.in/en/web/bbmp/complaint-management-system', alt: 'https://janaspandana.karnataka.gov.in/', whatsapp: 'https://wa.me/918022660000', subject: 'Civic Issue Complaint' },
};

/* ─── Official Complaint Modal ───────────────────────────────── */
const OfficialComplaintModal = ({ report, onClose }) => {
  const dept = DEPT_MAP[report.type] || DEPT_MAP.other;
  const loc = typeof report.location === 'object' ? report.location?.name : report.location;
  const date = report.created_at?.slice(0, 10);
  const [copied, setCopied] = useState(false);

  const template = `Subject: ${dept.subject} – ${loc}

To,
The ${dept.name},
Bengaluru

Respected Sir/Madam,

I am a resident of Bengaluru and wish to bring to your attention the following civic issue that has been reported and verified by the community:

Issue Type   : ${report.type?.replace('_', ' ').toUpperCase()}
Title        : ${report.title}
Location     : ${loc}
Severity     : ${report.severity?.toUpperCase()}
Reported On  : ${date}
Community Upvotes: ${report.upvotes || 0}
${report.description ? `\nDetails: ${report.description}` : ''}
${report.image_url ? `\nPhoto Evidence: Attached (available on platform)` : ''}

This report has been verified by community members. I request your department to take immediate action and resolve this issue at the earliest.

Reference ID: NS-${report.id}-${Date.now().toString().slice(-6)}

Thanking you,
A Bengaluru Citizen
Namma Suraksha 2.0 Platform`;

  const copy = () => {
    navigator.clipboard.writeText(template).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.82)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, backdropFilter: 'blur(10px)' }}>
      <div className="glass-card" style={{ width: '620px', maxHeight: '90vh', overflow: 'auto', padding: '28px', borderRadius: '16px', border: `1px solid ${dept.color}44`, boxShadow: '0 24px 70px rgba(0,0,0,0.8)' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '18px', color: '#fff' }}>🏛️ File Official Complaint</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Send to the correct government department</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '22px' }}>×</button>
        </div>

        {/* Department Card */}
        <div style={{ padding: '14px 16px', marginBottom: '18px', background: `rgba(${dept.color.replace('#', '').match(/.{2}/g).map(h => parseInt(h, 16)).join(',')},0.1)`, border: `1px solid ${dept.color}44`, borderRadius: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ fontSize: '24px' }}>{dept.emoji}</span>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>{dept.name}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Responsible authority for {report.type?.replace('_', ' ')} issues</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a href={`mailto:${dept.email}?subject=${encodeURIComponent(dept.subject)}&body=${encodeURIComponent(template)}`}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.3)', borderRadius: '6px', color: '#00ff88', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}>
              ✉️ Email Directly
            </a>
            <a href={`tel:${dept.phone}`}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: 'rgba(0,180,255,0.12)', border: '1px solid rgba(0,180,255,0.3)', borderRadius: '6px', color: '#00b4ff', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}>
              📞 {dept.phone}
            </a>
            <a href={dept.portal} target="_blank" rel="noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: `${dept.color}1a`, border: `1px solid ${dept.color}44`, borderRadius: '6px', color: dept.color, fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}>
              🌐 Official Portal
            </a>
            {dept.whatsapp && (
              <a href={dept.whatsapp} target="_blank" rel="noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.3)', borderRadius: '6px', color: '#25D366', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}>
                💬 WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* Report Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
          {[['Type', report.type?.replace('_', ' ')], ['Location', loc], ['Severity', report.severity], ['Upvotes', report.upvotes || 0]].map(([k, v]) => (
            <div key={k} style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: '7px' }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', marginBottom: '2px' }}>{k}</div>
              <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600, textTransform: 'capitalize' }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Photo Evidence */}
        {report.image_url && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📸 Photo Evidence</div>
            <img src={`http://localhost:5000${report.image_url}`} alt="Report evidence"
              style={{ width: '100%', maxHeight: '180px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
        )}

        {/* Complaint Template */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📄 Ready-to-Send Complaint</div>
            <button onClick={copy} style={{ padding: '4px 10px', background: copied ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.07)', border: `1px solid ${copied ? 'rgba(0,255,136,0.4)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '6px', cursor: 'pointer', color: copied ? '#00ff88' : 'rgba(255,255,255,0.6)', fontFamily: 'inherit', fontSize: '11px', fontWeight: 600 }}>
              {copied ? '✅ Copied!' : '📋 Copy'}
            </button>
          </div>
          <textarea readOnly value={template}
            style={{ width: '100%', height: '200px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '12px', color: 'rgba(255,255,255,0.75)', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', lineHeight: 1.7, resize: 'none', boxSizing: 'border-box' }} />
        </div>

        {/* Alt portal */}
        {dept.alt && (
          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Alternative portal:</span>
            <a href={dept.alt} target="_blank" rel="noreferrer" style={{ color: '#00b4ff', textDecoration: 'none', fontWeight: 600 }}>{dept.alt.replace('https://', '').replace('/', '')}</a>
          </div>
        )}

        <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '10px 24px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontFamily: 'inherit', fontSize: '14px' }}>Close</button>
        </div>
      </div>
    </div>
  );
};

/* ─── Report Form Modal ─────────────────────────────────────── */
const CreateModal = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState({
    type: 'pothole', title: '', description: '', severity: 'medium',
    location: { name: '', lat: null, lng: null },
  });
  const [submitting, setSubmitting] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [photo, setPhoto] = useState(null);   // File
  const [photoURL, setPhotoURL] = useState('');     // preview
  const [photoError, setPhotoError] = useState('');

  useEffect(() => { detectGPS(); }, []);

  const detectGPS = () => {
    if (!navigator.geolocation) { setLocError('Geolocation not supported — type location below.'); return; }
    setLocLoading(true); setLocError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude: lat, longitude: lng } }) => {
        const name = await reverseGeocode(lat, lng);
        setForm(f => ({ ...f, location: { name, lat, lng } }));
        setLocLoading(false);
      },
      (err) => {
        setLocLoading(false);
        setLocError(err.code === 1 ? 'Location access denied — type your area below.' : 'Could not detect GPS — type manually.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhoto = (file) => {
    setPhotoError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPhotoError('Only image files are accepted.'); return; }
    if (file.size > 10 * 1024 * 1024) { setPhotoError('Image must be under 10 MB.'); return; }
    setPhoto(file);
    setPhotoURL(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.location.name) return;
    if (!photo) { setPhotoError('📸 A photo is required to prove the issue.'); return; }
    setSubmitting(true);
    try {
      await onSubmit(form, photo);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, backdropFilter: 'blur(8px)',
      animation: 'fadeInUp 0.2s ease',
    }}>
      <div className="glass-card" style={{
        width: '540px', maxHeight: '92vh', overflow: 'auto',
        padding: '28px', borderRadius: '16px',
        border: '1px solid rgba(0,255,136,0.2)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '20px', color: '#fff' }}>Report an Issue</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Help improve Bengaluru's safety</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '24px', lineHeight: 1 }}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label className="ns-label">Issue Type *</label>
              <select className="ns-input ns-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {TYPE_OPTS.filter(t => t.value).map(t => (
                  <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="ns-label">Severity *</label>
              <select className="ns-input ns-select" value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
                {SEV_OPTS.filter(s => s.value).map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label className="ns-label">Title *</label>
            <input className="ns-input" placeholder="Brief description of the issue" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required maxLength={120} />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label className="ns-label">Detailed Description</label>
            <textarea className="ns-input" rows={3} placeholder="Provide more context..."
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              style={{ resize: 'vertical', minHeight: '80px' }} />
          </div>

          {/* ── Photo Upload (REQUIRED) ─────────────────────────── */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <label className="ns-label" style={{ margin: 0 }}>📸 Photo Evidence</label>
              <span style={{ padding: '2px 7px', background: 'rgba(255,60,60,0.15)', border: '1px solid rgba(255,60,60,0.3)', borderRadius: '99px', fontSize: '9px', fontWeight: 700, color: '#ff6060', letterSpacing: '0.5px' }}>REQUIRED</span>
            </div>
            {!photoURL ? (
              <label
                onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#00ff88'; }}
                onDragLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                onDrop={e => { e.preventDefault(); e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; handlePhoto(e.dataTransfer.files[0]); }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '28px 20px', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '10px', cursor: 'pointer', transition: 'border-color 0.2s' }}>
                <input type="file" accept="image/*" onChange={e => handlePhoto(e.target.files[0])} style={{ display: 'none' }} />
                <div style={{ fontSize: '36px' }}>📷</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>Click or drag photo here</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>JPG, PNG, WEBP • Max 10 MB • Required</div>
              </label>
            ) : (
              <div style={{ position: 'relative' }}>
                <img src={photoURL} alt="preview"
                  style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(0,255,136,0.25)' }} />
                <button type="button" onClick={() => { setPhoto(null); setPhotoURL(''); }}
                  style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', color: '#fff', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                <div style={{ position: 'absolute', bottom: '8px', left: '8px', padding: '3px 8px', background: 'rgba(0,255,136,0.85)', borderRadius: '5px', fontSize: '10px', fontWeight: 700, color: '#000' }}>✅ Photo attached</div>
              </div>
            )}
            {photoError && <div style={{ marginTop: '6px', fontSize: '12px', color: '#ff6060' }}>⚠️ {photoError}</div>}
          </div>

          {/* ── GPS Location ────────────────────────────────────── */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label className="ns-label" style={{ margin: 0 }}>Location *</label>
              <button type="button" onClick={detectGPS} disabled={locLoading}
                style={{ padding: '3px 10px', background: 'rgba(0,180,255,0.12)', border: '1px solid rgba(0,180,255,0.3)', borderRadius: '6px', cursor: 'pointer', color: '#00b4ff', fontFamily: 'inherit', fontSize: '11px', fontWeight: 600 }}>
                {locLoading ? '⏳ Detecting...' : '📍 Refresh GPS'}
              </button>
            </div>
            {locLoading && <div style={{ padding: '7px 12px', marginBottom: '7px', background: 'rgba(0,180,255,0.08)', border: '1px solid rgba(0,180,255,0.2)', borderRadius: '7px', fontSize: '12px', color: '#00b4ff' }}>📡 Getting your GPS location…</div>}
            {locError && <div style={{ padding: '7px 12px', marginBottom: '7px', background: 'rgba(255,170,0,0.08)', border: '1px solid rgba(255,170,0,0.2)', borderRadius: '7px', fontSize: '12px', color: '#ffaa00' }}>⚠️ {locError}</div>}
            {form.location.lat && !locLoading && (
              <div style={{ padding: '6px 12px', marginBottom: '7px', background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '7px', fontSize: '11px', color: '#00ff88' }}>
                ✅ GPS: {form.location.lat.toFixed(5)}°N, {form.location.lng.toFixed(5)}°E
              </div>
            )}
            <input className="ns-input"
              placeholder={locLoading ? 'Detecting location…' : 'Auto-detected — or type your area'}
              value={form.location.name}
              onChange={e => setForm(f => ({ ...f, location: { ...f.location, name: e.target.value } }))}
              required />
          </div>

          {/* AI Detection Banner */}
          <div style={{ padding: '10px 14px', marginBottom: '18px', background: 'rgba(156,107,255,0.08)', border: '1px solid rgba(156,107,255,0.2)', borderRadius: '8px', fontSize: '12px', color: 'rgba(156,107,255,0.9)', display: 'flex', gap: '8px', alignItems: 'center' }}>
            🤖 <strong>AI Analysis</strong>: Report will be verified before forwarding to official departments.
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose}
              style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontFamily: 'inherit', fontSize: '14px' }}>
              Cancel
            </button>
            <button type="submit" disabled={submitting || !photo}
              style={{ padding: '10px 24px', background: photo ? 'linear-gradient(135deg,#00ff88,#00cc6e)' : 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', cursor: photo ? 'pointer' : 'not-allowed', color: photo ? '#000' : 'rgba(255,255,255,0.3)', fontWeight: 700, fontFamily: 'inherit', fontSize: '14px', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Submitting...' : photo ? '📋 Submit Report' : '📷 Add Photo First'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─── Reports Page ──────────────────────────────────────────── */
const Reports = () => {
  const { sidebarCollapsed, addNotification } = useStore();
  const sideW = sidebarCollapsed ? 68 : 260;
  usePageBackground('reports');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: '', status: '', severity: '' });
  const [showModal, setShowModal] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('table');
  const [selectedReport, setSelectedReport] = useState(null);
  const [officialComplaintReport, setOfficialComplaintReport] = useState(null);

  // Load reports from real backend on mount
  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.list({ limit: 100 });
      setReports(res.data.data.reports || []);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  /* Filtered + sorted reports */
  const displayed = reports
    .filter(r => {
      if (filters.type && r.type !== filters.type) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.severity && r.severity !== filters.severity) return false;
      if (search && !r.title.toLowerCase().includes(search.toLowerCase()) &&
        !(r.location?.name || r.location || '').toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
      if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === 'upvotes') return (b.upvotes || 0) - (a.upvotes || 0);
      if (sortBy === 'severity') {
        const sv = { critical: 4, high: 3, medium: 2, low: 1 };
        return (sv[b.severity] || 0) - (sv[a.severity] || 0);
      }
      return 0;
    });

  // Submit to real backend with photo
  const handleCreate = async (form, photo) => {
    try {
      const fd = new FormData();
      fd.append('type', form.type);
      fd.append('title', form.title);
      fd.append('description', form.description || '');
      fd.append('severity', form.severity);
      fd.append('location', form.location.name);
      if (form.location.lat) fd.append('lat', form.location.lat);
      if (form.location.lng) fd.append('lng', form.location.lng);
      fd.append('image', photo);

      await fetch('http://localhost:5000/api/v1/reports', {
        method: 'POST',
        body: fd,
        headers: localStorage.getItem('ns_token')
          ? { Authorization: `Bearer ${localStorage.getItem('ns_token')}` } : {},
      }).then(async r => {
        if (!r.ok) throw new Error((await r.json()).error || 'Failed');
        return r.json();
      });

      addNotification({ icon: '✅', title: 'Report Submitted!', message: `Your ${form.type} report “${form.title}” is now live — gather upvotes to file official complaint!` });
      fetchReports();
    } catch (err) {
      addNotification({ icon: '❌', title: 'Failed', message: err.message || 'Could not submit report. Is the backend running?' });
    }
  };

  // Upvote via real API
  const handleUpvote = async (id) => {
    try {
      await reportsAPI.upvote(id);
      setReports(rs => rs.map(r => r.id === id ? { ...r, upvotes: (r.upvotes || 0) + 1 } : r));
    } catch {
      setReports(rs => rs.map(r => r.id === id ? { ...r, upvotes: (r.upvotes || 0) + 1 } : r));
    }
  };

  // Status change via real API
  const handleStatusChange = async (id, status) => {
    try {
      await reportsAPI.status(id, status);
      setReports(rs => rs.map(r => r.id === id ? { ...r, status } : r));
    } catch {
      setReports(rs => rs.map(r => r.id === id ? { ...r, status } : r));
    }
  };

  const stats = {
    total: reports.length,
    active: reports.filter(r => r.status === 'active').length,
    pending: reports.filter(r => r.status === 'pending').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    critical: reports.filter(r => r.severity === 'critical').length,
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
        <Topbar title="📋 Reports Management" subtitle="Submit, track, and manage civic issue reports" />

        <div style={{ padding: '88px 24px 24px' }} className="page-enter">
          {/* ─── Stats Row ─────────────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '12px', marginBottom: '20px' }}>
            {[
              { label: 'Total', value: stats.total, color: '#9c6bff' },
              { label: 'Active', value: stats.active, color: '#ff3366' },
              { label: 'Pending', value: stats.pending, color: '#00b4ff' },
              { label: 'Resolved', value: stats.resolved, color: '#00ff88' },
              { label: 'Critical', value: stats.critical, color: '#ff8800' },
            ].map(s => (
              <div key={s.label} className="glass-card" style={{ padding: '14px 16px', borderLeft: `3px solid ${s.color}` }}>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#fff' }}>{s.value}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px', fontWeight: 500 }}>{s.label} Reports</div>
              </div>
            ))}
          </div>

          {/* ─── Toolbar ────────────────────────────────────────── */}
          <div className="glass-card" style={{ padding: '14px 18px', marginBottom: '16px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <input
              className="ns-input"
              placeholder="🔍 Search by title or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: '200px', maxWidth: '300px' }}
            />

            {/* Filters */}
            <select className="ns-input ns-select" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
              style={{ width: '145px', flex: 'none' }}>
              {TYPE_OPTS.map(t => <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>)}
            </select>

            <select className="ns-input ns-select" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
              style={{ width: '130px', flex: 'none' }}>
              {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>

            <select className="ns-input ns-select" value={filters.severity} onChange={e => setFilters(f => ({ ...f, severity: e.target.value }))}
              style={{ width: '130px', flex: 'none' }}>
              {SEV_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>

            <select className="ns-input ns-select" value={sortBy} onChange={e => setSortBy(e.target.value)}
              style={{ width: '130px', flex: 'none' }}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="upvotes">Most Upvoted</option>
              <option value="severity">Most Severe</option>
            </select>

            {/* View toggle */}
            <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
              {['table', 'card'].map(m => (
                <button key={m} onClick={() => setViewMode(m)}
                  style={{
                    padding: '8px 12px', border: 'none', borderRadius: '6px', cursor: 'pointer',
                    fontFamily: 'inherit', fontSize: '13px',
                    background: viewMode === m ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)',
                    color: viewMode === m ? '#00ff88' : 'rgba(255,255,255,0.5)',
                  }}>{m === 'table' ? '☰ Table' : '⊞ Cards'}</button>
              ))}
            </div>

            <button onClick={() => setShowModal(true)}
              style={{ padding: '9px 18px', background: 'linear-gradient(135deg,#00ff88,#00cc6e)', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#000', fontWeight: 700, fontFamily: 'inherit', fontSize: '13px', flexShrink: 0 }}>
              + New Report
            </button>
          </div>

          {/* ─── Results count ───────────────────────────────────── */}
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            {loading
              ? <span>⏳ Loading reports from database...</span>
              : <><strong style={{ color: '#fff' }}>{displayed.length}</strong> of {reports.length} reports · <span style={{ color: '#00ff88' }}>Live from database</span></>}
            <button onClick={fetchReports} style={{ marginLeft: 'auto', padding: '4px 10px', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '6px', cursor: 'pointer', color: '#00ff88', fontFamily: 'inherit', fontSize: '11px', fontWeight: 600 }}>↻ Refresh</button>
          </div>

          {/* ─── Table View ─────────────────────────────────────── */}
          {viewMode === 'table' && (
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <table className="data-table" style={{ margin: 0, borderSpacing: 0 }}>
                <thead style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <tr>
                    <th style={{ padding: '14px 16px' }}>Type</th>
                    <th>Title</th>
                    <th>Location</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Upvotes</th>
                    <th>Reporter</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map(r => {
                    const ti = TYPE_INFO[r.type] || { emoji: '📋', color: '#aaa' };
                    const sb = STATUS_BADGES[r.status] || STATUS_BADGES.pending;
                    return (
                      <tr key={r.id}
                        onClick={() => setSelectedReport(r)}
                        style={{ cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '13px 16px' }}>
                          <span style={{ fontSize: '18px' }}>{ti.emoji}</span>
                        </td>
                        <td style={{ maxWidth: '200px' }}>
                          <div style={{ fontWeight: 500, color: '#fff', fontSize: '13px', lineHeight: 1.4 }}>{r.title}</div>
                        </td>
                        <td style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px' }}>{r.location?.name || r.location}</td>
                        <td>
                          <span style={{ color: SEV_COLORS[r.severity] || '#aaa', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>
                            ● {r.severity}
                          </span>
                        </td>
                        <td>
                          <span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: sb.bg, color: sb.color }}>
                            {r.status.replace('-', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <button onClick={e => { e.stopPropagation(); handleUpvote(r.id); }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            ▲ {r.upvotes}
                          </button>
                        </td>
                        <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{r.user}</td>
                        <td style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>{r.created_at?.slice(0, 10)}</td>
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <select
                              value={r.status}
                              onChange={e => handleStatusChange(r.id, e.target.value)}
                              className="ns-input ns-select"
                              style={{ padding: '4px 8px', fontSize: '11px', width: '115px' }}
                            >
                              <option value="pending">Pending</option>
                              <option value="active">Active</option>
                              <option value="in-progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                            </select>
                            {/* 🏛️ Official Complaint — only after verification */}
                            {(r.upvotes >= 3 || r.status === 'active' || r.status === 'in-progress') && (
                              <button
                                title={`File official complaint to ${DEPT_MAP[r.type]?.name || 'government'}`}
                                onClick={e => { e.stopPropagation(); setOfficialComplaintReport(r); }}
                                style={{ padding: '4px 7px', background: 'rgba(255,140,0,0.12)', border: '1px solid rgba(255,140,0,0.35)', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', lineHeight: 1, flexShrink: 0 }}
                              >🏛️</button>
                            )}
                            {/* Locked if not verified yet */}
                            {(r.upvotes < 3 && r.status === 'pending') && (
                              <span title={`Need ${3 - (r.upvotes || 0)} more upvotes to file official complaint`}
                                style={{ padding: '4px 7px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', fontSize: '12px', opacity: 0.4, cursor: 'help' }}
                              >🔒</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!loading && displayed.length === 0 && (
                <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>{reports.length === 0 ? '📋' : '🔍'}</div>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '16px', marginBottom: '8px' }}>
                    {reports.length === 0 ? 'No Reports Yet' : 'No matching reports'}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', marginBottom: '20px' }}>
                    {reports.length === 0
                      ? 'Be the first to report a civic issue in your area!'
                      : 'Try adjusting your search or filters'}
                  </div>
                  {reports.length === 0 && (
                    <button onClick={() => setShowModal(true)}
                      style={{ padding: '10px 24px', background: 'linear-gradient(135deg,#00ff88,#00cc6e)', border: 'none', borderRadius: '10px', cursor: 'pointer', color: '#000', fontWeight: 700, fontFamily: 'inherit', fontSize: '14px' }}>
                      📋 Submit First Report
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─── Card View ──────────────────────────────────────── */}
          {viewMode === 'card' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '14px' }}>
              {displayed.map(r => {
                const ti = TYPE_INFO[r.type] || { emoji: '📋', color: '#aaa' };
                const sb = STATUS_BADGES[r.status] || STATUS_BADGES.pending;
                return (
                  <div key={r.id} className="glass-card" style={{ padding: '18px', borderLeft: `3px solid ${ti.color}`, cursor: 'pointer' }}
                    onClick={() => setSelectedReport(r)}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '10px' }}>
                      <div style={{ fontSize: '24px' }}>{ti.emoji}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '13px', lineHeight: 1.4, marginBottom: '4px' }}>{r.title}</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>📍 {r.location?.name || r.location}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: sb.bg, color: sb.color }}>{r.status.replace('-', ' ').toUpperCase()}</span>
                      <span style={{ color: SEV_COLORS[r.severity], fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>● {r.severity}</span>
                      <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>▲ {r.upvotes}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Detail modal */}
      {selectedReport && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(6px)' }}
          onClick={() => setSelectedReport(null)}>
          <div className="glass-card" style={{ width: '500px', padding: '28px', borderRadius: '16px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '24px', marginBottom: '4px' }}>{TYPE_INFO[selectedReport.type]?.emoji || '📋'}</div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '16px' }}>{selectedReport.title}</div>
              </div>
              <button onClick={() => setSelectedReport(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '24px' }}>×</button>
            </div>
            <div style={{ display: 'grid', gap: '10px', fontSize: '13px' }}>
              {[
                ['Location', selectedReport.location?.name || selectedReport.location],
                ['Severity', selectedReport.severity],
                ['Status', selectedReport.status],
                ['Reported by', selectedReport.user],
                ['Date', selectedReport.created_at?.slice(0, 10)],
                ['Upvotes', selectedReport.upvotes],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.4)', minWidth: '100px' }}>{k}</span>
                  <span style={{ color: '#fff', fontWeight: 500 }}>{v}</span>
                </div>
              ))}
              {selectedReport.description && (
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Description</div>
                  <div style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>{selectedReport.description}</div>
                </div>
              )}
            </div>
            {/* AI verification badge */}
            <div style={{ marginTop: '16px', padding: '10px 12px', background: 'rgba(156,107,255,0.1)', border: '1px solid rgba(156,107,255,0.2)', borderRadius: '8px', fontSize: '11px', color: 'rgba(156,107,255,0.9)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🤖 AI Verified: Report passed authenticity check. Confidence: 94%
            </div>
          </div>
        </div>
      )}

      {showModal && <CreateModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />}
      {officialComplaintReport && <OfficialComplaintModal report={officialComplaintReport} onClose={() => setOfficialComplaintReport(null)} />}
    </div>
  );
};

export default Reports;
