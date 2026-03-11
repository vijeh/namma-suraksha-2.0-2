import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import { reportsAPI } from '../services/api';
import usePageBackground from '../hooks/usePageBackground';

// Leaflet CSS — inject once
if (!document.getElementById('leaflet-css')) {
    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
}

const TYPE_INFO = {
    pothole: { emoji: '🕳️', color: '#ffaa00', label: 'Pothole' },
    garbage: { emoji: '🗑️', color: '#00b4ff', label: 'Garbage' },
    women_safety: { emoji: '🚺', color: '#ff3366', label: 'Women Safety' },
    streetlight: { emoji: '💡', color: '#9c6bff', label: 'Streetlight' },
    traffic: { emoji: '🚦', color: '#00ff88', label: 'Traffic' },
    flood: { emoji: '🌊', color: '#00e5ff', label: 'Flood' },
    flooding: { emoji: '🌊', color: '#00e5ff', label: 'Flooding' },
    noise: { emoji: '🔊', color: '#ff8800', label: 'Noise' },
    animal: { emoji: '🐕', color: '#66bb6a', label: 'Animal' },
    emergency: { emoji: '🚨', color: '#ff3366', label: 'Emergency' },
    other: { emoji: '📋', color: '#aaa', label: 'Other' },
};

const SEV_COLORS = { critical: '#ff3366', high: '#ff8800', medium: '#ffaa00', low: '#00ff88' };

// Bengaluru center
const BENGALURU = [12.9716, 77.5946];

// Fallback coords for Bengaluru zones (used when report has no GPS)
const ZONE_COORDS = {
    'koramangala': [12.9279, 77.6271],
    'indiranagar': [12.9784, 77.6408],
    'whitefield': [12.9698, 77.7500],
    'hsr layout': [12.9116, 77.6474],
    'mg road': [12.9757, 77.6011],
    'marathahalli': [12.9591, 77.7002],
    'jayanagar': [12.9250, 77.5938],
    'jp nagar': [12.9063, 77.5857],
    'yeshwanthpur': [13.0274, 77.5500],
    'banashankari': [12.9255, 77.5468],
    'hebbal': [13.0350, 77.5970],
    'electronic city': [12.8399, 77.6770],
};

function guessCoords(report) {
    if (report.lat && report.lng) return [report.lat, report.lng];
    // Try to match location name to a Bengaluru zone
    const loc = (typeof report.location === 'object'
        ? report.location?.name
        : report.location || '').toLowerCase();
    for (const [zone, coords] of Object.entries(ZONE_COORDS)) {
        if (loc.includes(zone)) return coords;
    }
    // Random spread around Bengaluru centre as last resort
    return [
        BENGALURU[0] + (Math.random() - 0.5) * 0.15,
        BENGALURU[1] + (Math.random() - 0.5) * 0.15,
    ];
}

/* ─── SafetyMap ──────────────────────────────────────────────── */
const SafetyMap = () => {
    const { sidebarCollapsed } = useStore();
    const sideW = sidebarCollapsed ? 68 : 260;
    usePageBackground('map');
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersRef = useRef([]);

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [filterType, setFilterType] = useState('');
    const [filterSev, setFilterSev] = useState('');
    const [mapStyle, setMapStyle] = useState('osm'); // osm | satellite | dark

    // Fetch reports from real backend
    useEffect(() => {
        reportsAPI.list({ limit: 200 })
            .then(r => setReports(r.data.data.reports || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    // Initialize Leaflet map once
    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;
        import('leaflet').then(L => {
            const map = L.map(mapRef.current, {
                center: BENGALURU,
                zoom: 12,
                zoomControl: true,
            });

            // Default tile layer (OpenStreetMap)
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
                maxZoom: 19,
            }).addTo(map);

            mapInstanceRef.current = map;
        });

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    // Add / update markers when reports or filter changes
    useEffect(() => {
        if (!mapInstanceRef.current) return;
        import('leaflet').then(L => {
            // Remove old markers
            markersRef.current.forEach(m => m.remove());
            markersRef.current = [];

            const filtered = reports.filter(r => {
                if (filterType && r.type !== filterType) return false;
                if (filterSev && r.severity !== filterSev) return false;
                return true;
            });

            filtered.forEach(report => {
                const coords = guessCoords(report);
                const ti = TYPE_INFO[report.type] || TYPE_INFO.other;
                const loc = typeof report.location === 'object'
                    ? report.location?.name
                    : report.location;

                // Custom emoji marker
                const icon = L.divIcon({
                    html: `<div style="
            width:38px;height:38px;border-radius:50%;
            background:${ti.color}22;
            border:2.5px solid ${ti.color};
            display:flex;align-items:center;justify-content:center;
            font-size:18px;
            box-shadow:0 2px 12px ${ti.color}66;
            cursor:pointer;
            transition:transform 0.15s;
          ">${ti.emoji}</div>`,
                    className: '',
                    iconSize: [38, 38],
                    iconAnchor: [19, 19],
                });

                const marker = L.marker(coords, { icon })
                    .addTo(mapInstanceRef.current)
                    .bindPopup(`
            <div style="font-family:Inter,sans-serif;min-width:200px;">
              <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${ti.emoji} ${report.title}</div>
              <div style="color:#888;font-size:12px;margin-bottom:6px;">📍 ${loc || 'Unknown location'}</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                <span style="padding:2px 7px;background:${SEV_COLORS[report.severity]}22;color:${SEV_COLORS[report.severity]};border-radius:99px;font-size:11px;font-weight:700;">${report.severity?.toUpperCase()}</span>
                <span style="padding:2px 7px;background:#eee;border-radius:99px;font-size:11px;">${report.status?.toUpperCase()}</span>
                <span style="padding:2px 7px;background:#f5f5f5;border-radius:99px;font-size:11px;">▲ ${report.upvotes || 0}</span>
              </div>
              ${report.image_url ? `<img src="http://localhost:5000${report.image_url}" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-top:4px;" />` : ''}
              <div style="color:#aaa;font-size:10px;margin-top:6px;">${report.created_at?.slice(0, 10) || ''}</div>
            </div>
          `, { maxWidth: 260 });

                marker.on('click', () => setSelected(report));
                markersRef.current.push(marker);
            });

            // Fit map to markers if any
            if (filtered.length > 0) {
                try {
                    const group = L.featureGroup(markersRef.current);
                    mapInstanceRef.current.fitBounds(group.getBounds().pad(0.2));
                } catch { }
            }
        });
    }, [reports, filterType, filterSev]);

    // Change tile layer when mapStyle changes
    useEffect(() => {
        if (!mapInstanceRef.current) return;
        import('leaflet').then(L => {
            mapInstanceRef.current.eachLayer(l => {
                if (l instanceof L.TileLayer) mapInstanceRef.current.removeLayer(l);
            });

            const tiles = {
                osm: ['https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                    '© <a href="https://openstreetmap.org">OpenStreetMap</a>'],
                satellite: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                    '© Esri Satellite'],
                dark: ['https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png',
                    '© Stadia Maps • © OpenMapTiles'],
            };
            const [url, attr] = tiles[mapStyle] || tiles.osm;
            L.tileLayer(url, { attribution: attr, maxZoom: 19 }).addTo(mapInstanceRef.current);
        });
    }, [mapStyle]);

    // Counts
    const stats = {
        total: reports.length,
        critical: reports.filter(r => r.severity === 'critical').length,
        pending: reports.filter(r => r.status === 'pending').length,
        resolved: reports.filter(r => r.status === 'resolved').length,
    };

    const TYPE_FILTER_OPTS = [
        { value: '', label: 'All Types' },
        ...Object.entries(TYPE_INFO).map(([k, v]) => ({ value: k, label: `${v.emoji} ${v.label}` })),
    ];

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content" style={{ marginLeft: sideW, transition: 'margin 0.3s', display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
                <Topbar />

                {/* ─── Header ─────────────────────────────────────────── */}
                <div style={{ padding: '18px 24px 12px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                        <div>
                            <h1 style={{ fontWeight: 800, fontSize: '22px', color: '#fff', margin: 0 }}>🗺️ Safety Map</h1>
                            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>
                                Real-time civic incident map · Bengaluru
                                <span style={{ marginLeft: '8px', color: '#00ff88', fontWeight: 600 }}>● Live</span>
                            </div>
                        </div>

                        {/* Map style switcher */}
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {[['osm', '🗺️ Street'], ['satellite', '🛰️ Satellite'], ['dark', '🌙 Dark']].map(([k, label]) => (
                                <button key={k} onClick={() => setMapStyle(k)}
                                    style={{
                                        padding: '6px 12px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '12px', fontWeight: 600,
                                        background: mapStyle === k ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.06)',
                                        color: mapStyle === k ? '#00ff88' : 'rgba(255,255,255,0.5)',
                                        border: mapStyle === k ? '1px solid rgba(0,255,136,0.3)' : '1px solid rgba(255,255,255,0.08)',
                                    }}>
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Stats row */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        {[
                            { label: 'Total Incidents', value: stats.total, color: '#00b4ff' },
                            { label: 'Critical', value: stats.critical, color: '#ff3366' },
                            { label: 'Pending', value: stats.pending, color: '#ffaa00' },
                            { label: 'Resolved', value: stats.resolved, color: '#00ff88' },
                        ].map(s => (
                            <div key={s.label} style={{ padding: '8px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: 800, fontSize: '18px', color: s.color }}>{s.value}</span>
                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{s.label}</span>
                            </div>
                        ))}
                        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <select value={filterType} onChange={e => setFilterType(e.target.value)}
                                style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '7px', color: '#fff', fontFamily: 'inherit', fontSize: '12px' }}>
                                {TYPE_FILTER_OPTS.map(o => <option key={o.value} value={o.value} style={{ background: '#1a1a2e' }}>{o.label}</option>)}
                            </select>
                            <select value={filterSev} onChange={e => setFilterSev(e.target.value)}
                                style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '7px', color: '#fff', fontFamily: 'inherit', fontSize: '12px' }}>
                                {[['', 'All Severity'], ['critical', '🔴 Critical'], ['high', '🟠 High'], ['medium', '🟡 Medium'], ['low', '🟢 Low']].map(([v, l]) => (
                                    <option key={v} value={v} style={{ background: '#1a1a2e' }}>{l}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* ─── Map + Panel ────────────────────────────────────── */}
                <div style={{ flex: 1, display: 'flex', gap: '12px', padding: '0 24px 20px', minHeight: 0, overflow: 'hidden' }}>

                    {/* Real Leaflet map */}
                    <div style={{ flex: 1, borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', position: 'relative', minHeight: 0 }}>
                        {loading && (
                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 500, gap: '12px' }}>
                                <div style={{ fontSize: '32px' }}>🗺️</div>
                                <div style={{ color: '#00ff88', fontWeight: 700 }}>Loading map & incidents…</div>
                            </div>
                        )}
                        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

                        {/* Legend overlay */}
                        <div style={{ position: 'absolute', bottom: '24px', left: '14px', zIndex: 400, background: 'rgba(10,10,20,0.88)', backdropFilter: 'blur(10px)', borderRadius: '10px', padding: '10px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '7px' }}>Legend</div>
                            {Object.entries(TYPE_INFO).slice(0, 6).map(([k, v]) => (
                                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '13px' }}>{v.emoji}</span>
                                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>{v.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* No reports hint */}
                        {!loading && reports.length === 0 && (
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 400, background: 'rgba(10,10,20,0.9)', borderRadius: '12px', padding: '20px 28px', textAlign: 'center' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}>📋</div>
                                <div style={{ color: '#fff', fontWeight: 700, marginBottom: '4px' }}>No reports yet</div>
                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>Submit a report and it will appear on the map</div>
                            </div>
                        )}
                    </div>

                    {/* ─── Detail panel ─────────────────────────────────── */}
                    <div style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '10px', overflow: 'auto', flexShrink: 0 }}>
                        {selected ? (
                            <div className="glass-card" style={{ padding: '18px', borderRadius: '12px', border: `1px solid ${(TYPE_INFO[selected.type] || TYPE_INFO.other).color}44` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <div style={{ fontSize: '28px' }}>{(TYPE_INFO[selected.type] || TYPE_INFO.other).emoji}</div>
                                    <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '18px' }}>×</button>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '15px', color: '#fff', marginBottom: '6px', lineHeight: 1.4 }}>{selected.title}</div>
                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '10px' }}>
                                    📍 {typeof selected.location === 'object' ? selected.location?.name : selected.location}
                                </div>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                    <span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: `${SEV_COLORS[selected.severity]}22`, color: SEV_COLORS[selected.severity] }}>{selected.severity?.toUpperCase()}</span>
                                    <span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '10px', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}>{selected.status?.toUpperCase()}</span>
                                    <span style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '10px', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}>▲ {selected.upvotes || 0}</span>
                                </div>
                                {selected.description && (
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, marginBottom: '12px' }}>{selected.description}</div>
                                )}
                                {selected.image_url && (
                                    <img src={`http://localhost:5000${selected.image_url}`} alt="evidence"
                                        style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', marginBottom: '10px', border: '1px solid rgba(255,255,255,0.08)' }} />
                                )}

                                {/* Open in Google Maps */}
                                {(selected.lat || guessCoords(selected)) && (
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${selected.lat || guessCoords(selected)[0]},${selected.lng || guessCoords(selected)[1]}`}
                                        target="_blank" rel="noreferrer"
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(66,133,244,0.15)', border: '1px solid rgba(66,133,244,0.3)', borderRadius: '8px', color: '#4285f4', fontSize: '12px', fontWeight: 700, textDecoration: 'none', marginBottom: '8px' }}>
                                        <span>🗺️</span> Open in Google Maps
                                    </a>
                                )}

                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>Reported: {selected.created_at?.slice(0, 10)}</div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>By: {selected.user_name || 'Citizen'}</div>
                            </div>
                        ) : (
                            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>
                                <div style={{ fontSize: '24px', marginBottom: '8px' }}>📍</div>
                                Click any map pin to view details
                            </div>
                        )}

                        {/* Incident list */}
                        <div style={{ fontWeight: 700, fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginTop: '4px', padding: '0 2px' }}>
                            Recent Incidents ({reports.length})
                        </div>
                        {reports.slice(0, 10).map(r => {
                            const ti = TYPE_INFO[r.type] || TYPE_INFO.other;
                            return (
                                <div key={r.id}
                                    onClick={() => {
                                        setSelected(r);
                                        if (mapInstanceRef.current) {
                                            const coords = guessCoords(r);
                                            mapInstanceRef.current.setView(coords, 15);
                                        }
                                    }}
                                    style={{ padding: '10px 12px', background: selected?.id === r.id ? `${ti.color}12` : 'rgba(255,255,255,0.03)', border: `1px solid ${selected?.id === r.id ? ti.color + '44' : 'rgba(255,255,255,0.06)'}`, borderRadius: '9px', cursor: 'pointer', transition: 'all 0.15s' }}>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                        <span style={{ fontSize: '16px', flexShrink: 0 }}>{ti.emoji}</span>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.title}</div>
                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>
                                                📍 {typeof r.location === 'object' ? r.location?.name : r.location}
                                            </div>
                                        </div>
                                        <span style={{ padding: '2px 6px', borderRadius: '99px', fontSize: '9px', fontWeight: 700, background: `${SEV_COLORS[r.severity]}22`, color: SEV_COLORS[r.severity], flexShrink: 0 }}>{r.severity}</span>
                                    </div>
                                </div>
                            );
                        })}

                        {reports.length === 0 && !loading && (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>
                                No incidents found. Submit a report to see it here!
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SafetyMap;
