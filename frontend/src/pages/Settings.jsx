import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import useStore from '../store/useStore';
import usePageBackground from '../hooks/usePageBackground';

const Section = ({ title, children, accent }) => (
    <div className="glass-card" style={{
        padding: '24px', marginBottom: '16px',
        borderTop: accent ? `3px solid ${accent}` : undefined,
    }}>
        <div style={{ fontWeight: 700, color: '#fff', fontSize: '15px', marginBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '12px' }}>{title}</div>
        {children}
    </div>
);

const Field = ({ label, value, type = 'text', onChange, options, hint }) => (
    <div style={{ marginBottom: '16px' }}>
        <label className="ns-label">{label}</label>
        {type === 'select' ? (
            <select className="ns-input ns-select" value={value} onChange={e => onChange(e.target.value)}>
                {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
        ) : type === 'toggle' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div onClick={() => onChange(!value)}
                    style={{ width: '44px', height: '24px', borderRadius: '99px', position: 'relative', cursor: 'pointer', background: value ? '#00ff88' : 'rgba(255,255,255,0.1)', transition: 'background 0.2s ease', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ position: 'absolute', top: '2px', left: value ? '22px' : '2px', width: '18px', height: '18px', borderRadius: '50%', background: value ? '#000' : 'rgba(255,255,255,0.5)', transition: 'left 0.2s ease' }} />
                </div>
                <span style={{ fontSize: '13px', color: value ? '#00ff88' : 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{value ? 'Enabled' : 'Disabled'}</span>
            </div>
        ) : (
            <input className="ns-input" type={type} value={value} onChange={e => onChange(e.target.value)} />
        )}
        {hint && <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>{hint}</div>}
    </div>
);

/* ─── Emergency Contact Row ────────────────────────────────── */
const ContactRow = ({ idx, contact, onChange }) => {
    const filled = contact.name.trim() || contact.phone.trim();
    return (
        <div style={{
            padding: '16px', borderRadius: '12px', marginBottom: '10px',
            background: filled ? 'rgba(255,51,102,0.05)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${filled ? 'rgba(255,51,102,0.2)' : 'rgba(255,255,255,0.07)'}`,
            transition: 'all 0.2s',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <div style={{
                    width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                    background: filled ? 'rgba(255,51,102,0.2)' : 'rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '13px', fontWeight: 800, color: filled ? '#ff3366' : 'rgba(255,255,255,0.3)',
                }}>{idx + 1}</div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: filled ? '#fff' : 'rgba(255,255,255,0.4)' }}>
                    {filled ? (contact.name || 'Contact ' + (idx + 1)) : `Contact ${idx + 1} (empty)`}
                </span>
                {filled && idx < 2 && (
                    <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#ff3366', fontWeight: 700, background: 'rgba(255,51,102,0.1)', padding: '2px 8px', borderRadius: '99px' }}>REQUIRED</span>
                )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                    <label className="ns-label" style={{ fontSize: '10px' }}>Full Name *</label>
                    <input className="ns-input" value={contact.name} placeholder="e.g. Ravi Kumar"
                        onChange={e => onChange(idx, 'name', e.target.value)}
                        style={{ fontSize: '13px' }} />
                </div>
                <div>
                    <label className="ns-label" style={{ fontSize: '10px' }}>Phone Number *</label>
                    <input className="ns-input" value={contact.phone} placeholder="+91 98765 43210" type="tel"
                        onChange={e => onChange(idx, 'phone', e.target.value)}
                        style={{ fontSize: '13px' }} />
                </div>
                <div>
                    <label className="ns-label" style={{ fontSize: '10px' }}>Relation</label>
                    <select className="ns-input ns-select" value={contact.relation}
                        onChange={e => onChange(idx, 'relation', e.target.value)}
                        style={{ fontSize: '13px' }}>
                        <option value="">Select...</option>
                        <option value="Parent">Parent</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Friend">Friend</option>
                        <option value="Colleague">Colleague</option>
                        <option value="Neighbor">Neighbor</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
            </div>
        </div>
    );
};

const Settings = () => {
    const {
        sidebarCollapsed, theme, toggleTheme, addNotification,
        lang, setLang,
        storyLang, setStoryLang,
        emergencyContacts, setEmergencyContacts,
    } = useStore();
    const sideW = sidebarCollapsed ? 68 : 260;
    usePageBackground('settings');
    const [activeTab, setTab] = useState('profile');

    /* Profile settings */
    const [name, setName] = useState('Admin User');
    const [email, setEmail] = useState('admin@nammasuraksha.com');
    const [phone, setPhone] = useState('+91 98765 43210');
    const [zone, setZone] = useState('Bengaluru Central');

    /* Notification settings */
    const [notifPush, setNPush] = useState(true);
    const [notifEmail, setNEmail] = useState(true);
    const [notifSMS, setNSMS] = useState(false);
    const [notifEmerg, setNEmerg] = useState(true);
    const [notifComm, setNComm] = useState(true);
    const [notifAI, setNAI] = useState(true);

    /* Privacy settings */
    const [anonReport, setAnon] = useState(false);
    const [locTrack, setLocT] = useState(true);
    const [dataShare, setDataS] = useState(true);
    const [twoFactor, set2FA] = useState(false);

    /* App settings */
    const [fontSize, setFont] = useState('medium');
    const [mapDefault, setMapDef] = useState('standard');
    const [refreshRate, setRefr] = useState('30');
    const [compactMode, setComp] = useState(false);

    /* Local copy of emergency contacts for editing */
    const [contacts, setContacts] = useState(() =>
        emergencyContacts.length > 0 ? emergencyContacts : [
            { name: '', phone: '', relation: '' },
            { name: '', phone: '', relation: '' },
            { name: '', phone: '', relation: '' },
        ]
    );

    const handleContactChange = (idx, field, val) => {
        setContacts(prev => prev.map((c, i) => i === idx ? { ...c, [field]: val } : c));
    };

    /* Count valid contacts (name + phone both filled) */
    const validContacts = contacts.filter(c => c.name.trim() && c.phone.trim());
    const contactsValid = validContacts.length >= 2;

    const saveSettings = () => {
        if (!contactsValid) {
            addNotification({
                icon: '⚠️',
                title: 'Emergency Contacts Required',
                message: 'Please add at least 2 emergency contacts with name and phone number before saving.',
            });
            setTab('profile');
            return;
        }
        setEmergencyContacts(contacts);
        addNotification({ icon: '✅', title: 'Settings Saved', message: 'Your preferences and emergency contacts have been updated.' });
    };

    const tabs = [
        { id: 'profile', label: '👤 Profile' },
        { id: 'notifications', label: '🔔 Notifications' },
        { id: 'privacy', label: '🔒 Privacy' },
        { id: 'appearance', label: '🎨 Appearance' },
        { id: 'danger', label: '⚠️ Danger Zone' },
    ];

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content" style={{ marginLeft: `${sideW}px`, transition: 'margin-left 0.3s ease' }}>
                <Topbar title="⚙️ Settings" subtitle="Manage your account, preferences, and platform configuration" />

                <div style={{ padding: '88px 24px 24px' }} className="page-enter">
                    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '20px' }}>

                        {/* Left Nav */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {tabs.map(t => (
                                <button key={t.id} onClick={() => setTab(t.id)}
                                    style={{
                                        padding: '11px 14px', border: 'none', borderRadius: '10px', cursor: 'pointer', textAlign: 'left',
                                        fontFamily: 'inherit', fontSize: '13px', fontWeight: 600,
                                        background: activeTab === t.id ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.03)',
                                        color: activeTab === t.id ? '#00ff88' : 'rgba(255,255,255,0.55)',
                                        borderLeft: activeTab === t.id ? '3px solid #00ff88' : '3px solid transparent',
                                        transition: 'all 0.15s',
                                    }}>{t.label}</button>
                            ))}

                            {/* Emergency contact warning badge */}
                            {!contactsValid && (
                                <div style={{ marginTop: '8px', padding: '10px 12px', background: 'rgba(255,51,102,0.08)', border: '1px solid rgba(255,51,102,0.25)', borderRadius: '10px' }}>
                                    <div style={{ fontSize: '11px', color: '#ff3366', fontWeight: 700, marginBottom: '4px' }}>⚠️ Action Required</div>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                                        Add at least <strong style={{ color: '#fff' }}>2 emergency contacts</strong> in Profile tab to enable SOS.
                                    </div>
                                </div>
                            )}

                            {/* Account Info card */}
                            <div style={{ marginTop: '12px', padding: '16px', background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: '12px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg,#9c6bff,#6b4fcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800, color: '#fff', marginBottom: '10px' }}>A</div>
                                <div style={{ fontWeight: 700, color: '#fff', fontSize: '13px' }}>{name}</div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Admin · Verified ✓</div>
                                <div style={{ fontSize: '11px', color: '#00ff88', marginTop: '6px', fontWeight: 600 }}>🛡️ Guardian Badge</div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>
                                    🌐 {lang === 'en' ? 'English' : lang === 'kn' ? 'ಕನ್ನಡ' : lang === 'hi' ? 'हिंदी' : 'தமிழ்'}
                                </div>
                            </div>
                        </div>

                        {/* Right Content */}
                        <div>
                            {/* PROFILE */}
                            {activeTab === 'profile' && (
                                <>
                                    <Section title="👤 Profile Information">
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                            <Field label="Full Name" value={name} onChange={setName} />
                                            <Field label="Email Address" value={email} onChange={setEmail} type="email" />
                                            <Field label="Phone Number" value={phone} onChange={setPhone} type="tel" />
                                            <Field label="Zone / Area" value={zone} onChange={setZone} />
                                        </div>
                                        {/* ✅ FIXED: lang and setLang are now from the store */}
                                        <Field label="Language" value={lang} onChange={(v) => {
                                            setLang(v);
                                            const labels = { en: 'English', kn: 'ಕನ್ನಡ (Kannada)', hi: 'हिंदी (Hindi)', ta: 'தமிழ் (Tamil)' };
                                            addNotification({ icon: '🌐', title: 'Language Updated', message: `App language set to ${labels[v]}` });
                                        }} type="select" options={[
                                            { v: 'en', l: '🇬🇧 English' },
                                            { v: 'kn', l: '🇮🇳 ಕನ್ನಡ (Kannada)' },
                                            { v: 'hi', l: '🇮🇳 हिंदी (Hindi)' },
                                            { v: 'ta', l: '🇮🇳 தமிழ் (Tamil)' },
                                        ]} hint="Changes the display language for profile and UI labels" />
                                    </Section>

                                    {/* ─── EMERGENCY CONTACTS ─────────────────────────── */}
                                    <Section title="🆘 Emergency Contacts" accent="#ff3366">
                                        {/* Info banner */}
                                        <div style={{ padding: '12px 14px', background: 'rgba(255,51,102,0.06)', border: '1px solid rgba(255,51,102,0.2)', borderRadius: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: '16px' }}>
                                            🚨 <strong style={{ color: '#ff3366' }}>Required — add at least 2 contacts.</strong> When you activate SOS on the Emergency page, these contacts will be <strong>automatically called / messaged</strong> with your live location. Keep their numbers up to date.
                                        </div>

                                        {/* Validation badge */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                                            <div style={{
                                                padding: '5px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700,
                                                background: contactsValid ? 'rgba(0,255,136,0.12)' : 'rgba(255,51,102,0.12)',
                                                color: contactsValid ? '#00ff88' : '#ff3366',
                                                border: `1px solid ${contactsValid ? 'rgba(0,255,136,0.3)' : 'rgba(255,51,102,0.3)'}`,
                                            }}>
                                                {contactsValid ? `✓ ${validContacts.length} contact${validContacts.length > 1 ? 's' : ''} saved` : `⚠️ ${validContacts.length}/2 minimum contacts filled`}
                                            </div>
                                            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>Min 2 required · Max 3 slots</span>
                                        </div>

                                        {contacts.map((c, i) => (
                                            <ContactRow key={i} idx={i} contact={c} onChange={handleContactChange} />
                                        ))}

                                        {/* What happens on SOS box */}
                                        <div style={{ padding: '12px 14px', background: 'rgba(0,180,255,0.05)', border: '1px solid rgba(0,180,255,0.15)', borderRadius: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.7, marginTop: '4px' }}>
                                            📱 <strong style={{ color: '#00b4ff' }}>When SOS is activated:</strong> All saved contacts receive an automated SMS + call with your GPS coordinates, emergency type, and a live tracking link.
                                        </div>
                                    </Section>

                                    {/* Voice Language Card */}
                                    <Section title="🔊 Story Drive Voice Language">
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', marginBottom: '14px' }}>
                                            Choose the language for the Story Drive audio narrator.
                                        </div>
                                        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                                            {[{ code: 'en', emoji: '🇬🇧', label: 'English', sub: 'en-IN voice' }, { code: 'kn', emoji: '🇮🇳', label: 'ಕನ್ನಡ', sub: 'kn-IN voice' }].map(l => (
                                                <div key={l.code} onClick={() => {
                                                    setStoryLang(l.code);
                                                    addNotification({ icon: l.code === 'kn' ? '🇮🇳' : '🇬🇧', title: 'Story Language Updated', message: `Story Drive will now play in ${l.label}` });
                                                }} style={{
                                                    flex: 1, padding: '16px', borderRadius: '12px', cursor: 'pointer', textAlign: 'center',
                                                    background: storyLang === l.code ? 'rgba(255,170,0,0.12)' : 'rgba(255,255,255,0.04)',
                                                    border: `2px solid ${storyLang === l.code ? '#ffaa00' : 'rgba(255,255,255,0.08)'}`,
                                                    transition: 'all 0.2s',
                                                }}>
                                                    <div style={{ fontSize: '28px', marginBottom: '6px' }}>{l.emoji}</div>
                                                    <div style={{ fontWeight: 700, color: storyLang === l.code ? '#ffaa00' : '#fff', fontSize: '14px' }}>{l.label}</div>
                                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{l.sub}</div>
                                                    {storyLang === l.code && <div style={{ marginTop: '6px', fontSize: '10px', color: '#ffaa00', fontWeight: 700 }}>ACTIVE ✓</div>}
                                                </div>
                                            ))}
                                        </div>
                                        {storyLang === 'kn' && (
                                            <div style={{ padding: '12px 14px', background: 'rgba(255,170,0,0.07)', border: '1px solid rgba(255,170,0,0.2)', borderRadius: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.7 }}>
                                                🔊 <strong style={{ color: '#ffaa00' }}>Kannada voice active.</strong> Make sure you have a <strong>kn-IN</strong> voice installed.
                                                &nbsp;&nbsp;<strong style={{ color: '#00e5ff' }}>Microsoft Edge</strong> works best for Kannada TTS.
                                                Install voice: <em>Windows Settings → Time &amp; Language → Speech → Add voices → Kannada</em>
                                            </div>
                                        )}
                                    </Section>

                                    <Section title="🔑 Security">
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                            <Field label="Current Password" value="" onChange={() => { }} type="password" />
                                            <Field label="New Password" value="" onChange={() => { }} type="password" />
                                        </div>
                                        <Field label="Two-Factor Authentication" value={twoFactor} onChange={set2FA} type="toggle" hint="Adds an extra layer of security to your account" />
                                    </Section>
                                </>
                            )}

                            {/* NOTIFICATIONS */}
                            {activeTab === 'notifications' && (
                                <Section title="🔔 Notification Preferences">
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {[
                                            { label: 'Push Notifications', value: notifPush, onChange: setNPush, hint: 'Browser push notifications for real-time alerts' },
                                            { label: 'Email Notifications', value: notifEmail, onChange: setNEmail, hint: 'Receive daily / weekly summaries via email' },
                                            { label: 'SMS Alerts', value: notifSMS, onChange: setNSMS, hint: 'Get critical alerts via SMS on your phone' },
                                            { label: 'Emergency Alerts', value: notifEmerg, onChange: setNEmerg, hint: 'Always notified of active emergencies in your zone' },
                                            { label: 'Community Activity', value: notifComm, onChange: setNComm, hint: 'Pod updates, leaderboard changes, events' },
                                            { label: 'AI Predictions', value: notifAI, onChange: setNAI, hint: 'Get notified when AI detects risks in your area' },
                                        ].map(n => (
                                            <div key={n.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div>
                                                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#fff' }}>{n.label}</div>
                                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{n.hint}</div>
                                                </div>
                                                <Field label="" value={n.value} onChange={n.onChange} type="toggle" />
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* PRIVACY */}
                            {activeTab === 'privacy' && (
                                <Section title="🔒 Privacy &amp; Data">
                                    {[
                                        { label: 'Anonymous Reporting', value: anonReport, onChange: setAnon, hint: 'Submit reports without revealing your identity' },
                                        { label: 'Location Tracking', value: locTrack, onChange: setLocT, hint: 'Allow the platform to use your location for better predictions' },
                                        { label: 'Data Sharing', value: dataShare, onChange: setDataS, hint: 'Share anonymised data with BBMP and city agencies' },
                                    ].map(p => (
                                        <div key={p.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div>
                                                <div style={{ fontSize: '14px', fontWeight: 500, color: '#fff' }}>{p.label}</div>
                                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{p.hint}</div>
                                            </div>
                                            <Field label="" value={p.value} onChange={p.onChange} type="toggle" />
                                        </div>
                                    ))}

                                    <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.2)', borderRadius: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                                        ℹ️ Namma Suraksha stores only hashed personal data. Location data is aggregated and never shared individually.
                                        All incident data complies with India's Digital Personal Data Protection Act 2023.
                                    </div>
                                </Section>
                            )}

                            {/* APPEARANCE */}
                            {activeTab === 'appearance' && (
                                <>
                                    <Section title="🎨 Display Preferences">
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                            <Field label="Font Size" value={fontSize} onChange={setFont} type="select"
                                                options={[{ v: 'small', l: 'Small' }, { v: 'medium', l: 'Medium' }, { v: 'large', l: 'Large' }]} />
                                            <Field label="Default Map Layer" value={mapDefault} onChange={setMapDef} type="select"
                                                options={[{ v: 'standard', l: 'Standard' }, { v: 'heatmap', l: 'Heatmap' }, { v: 'satellite', l: 'Satellite' }]} />
                                            <Field label="Data Refresh Rate (sec)" value={refreshRate} onChange={setRefr} type="select"
                                                options={[{ v: '10', l: '10 seconds' }, { v: '30', l: '30 seconds' }, { v: '60', l: '1 minute' }, { v: '300', l: '5 minutes' }]} />
                                        </div>
                                        <Field label="Compact Mode" value={compactMode} onChange={setComp} type="toggle" hint="Reduce spacing for a denser information layout" />
                                    </Section>

                                    <Section title="🌗 Theme">
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            {['dark', 'light'].map(t => (
                                                <div key={t} onClick={() => { if (theme !== t) toggleTheme(); }}
                                                    style={{
                                                        width: '120px', height: '80px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '6px',
                                                        background: t === 'dark' ? '#0a0a0f' : '#f0f0f5',
                                                        border: theme === t ? '2px solid #00ff88' : '2px solid rgba(255,255,255,0.1)',
                                                        color: t === 'dark' ? '#fff' : '#000',
                                                    }}>
                                                    <span style={{ fontSize: '24px' }}>{t === 'dark' ? '🌙' : '☀️'}</span>
                                                    <span style={{ fontSize: '12px', fontWeight: 600, textTransform: 'capitalize' }}>{t}</span>
                                                    {theme === t && <span style={{ fontSize: '9px', color: '#00ff88', fontWeight: 700 }}>ACTIVE</span>}
                                                </div>
                                            ))}
                                        </div>
                                    </Section>
                                </>
                            )}

                            {/* DANGER ZONE */}
                            {activeTab === 'danger' && (
                                <div className="glass-card" style={{ padding: '24px', borderColor: 'rgba(255,51,102,0.2)' }}>
                                    <div style={{ fontWeight: 700, color: '#ff3366', fontSize: '15px', marginBottom: '18px', borderBottom: '1px solid rgba(255,51,102,0.15)', paddingBottom: '12px' }}>⚠️ Danger Zone</div>
                                    {[
                                        { title: 'Clear All Notifications', desc: 'Permanently delete all notifications from your feed.', btn: 'Clear Notifications', color: '#ffaa00' },
                                        { title: 'Export Your Data', desc: 'Download all your reports, activity and profile data as JSON.', btn: 'Export Data', color: '#00b4ff' },
                                        { title: 'Deactivate Account', desc: 'Temporarily disable your account. You can reactivate later.', btn: 'Deactivate', color: '#ff8800' },
                                        { title: 'Delete Account Permanently', desc: 'This will permanently erase all your data. This action cannot be undone.', btn: 'Delete Account', color: '#ff3366' },
                                    ].map(d => (
                                        <div key={d.title} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', marginBottom: '3px' }}>{d.title}</div>
                                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{d.desc}</div>
                                            </div>
                                            <button style={{ padding: '8px 16px', background: 'transparent', border: `1px solid ${d.color}40`, borderRadius: '8px', cursor: 'pointer', color: d.color, fontFamily: 'inherit', fontSize: '12px', fontWeight: 600, flexShrink: 0, transition: 'all 0.2s' }}
                                                onMouseEnter={e => { e.currentTarget.style.background = `${d.color}15`; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                            >{d.btn}</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Save Button */}
                            {activeTab !== 'danger' && (
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                                    <button style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', fontFamily: 'inherit', fontSize: '14px' }}>
                                        Discard
                                    </button>
                                    <button onClick={saveSettings}
                                        style={{
                                            padding: '10px 28px',
                                            background: contactsValid ? 'linear-gradient(135deg,#00ff88,#00cc6e)' : 'rgba(255,255,255,0.1)',
                                            border: contactsValid ? 'none' : '1px solid rgba(255,51,102,0.3)',
                                            borderRadius: '10px', cursor: 'pointer',
                                            color: contactsValid ? '#000' : 'rgba(255,255,255,0.5)',
                                            fontWeight: 700, fontFamily: 'inherit', fontSize: '14px',
                                            boxShadow: contactsValid ? '0 0 20px rgba(0,255,136,0.25)' : 'none',
                                            transition: 'all 0.2s',
                                        }}>
                                        {contactsValid ? '💾 Save Changes' : '⚠️ Add Contacts First'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
