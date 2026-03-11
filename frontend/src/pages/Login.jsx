import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { authAPI } from '../services/api';

const DEMO_CREDS = { email: 'admin@nammasuraksha.com', password: 'password' };

const Login = () => {
  const navigate = useNavigate();
  const { setUser, addNotification } = useStore();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPass] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoad] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoad(true);
    try {
      if (mode === 'login') {
        const res = await authAPI.login({ email, password });
        const { user, token } = res.data.data;
        localStorage.setItem('ns_token', token);
        setUser(user);
        addNotification({ icon: '👋', title: `Welcome back, ${user.name}!`, message: 'You have successfully logged in.' });
        navigate('/');
      } else {
        const res = await authAPI.register({ email, password, name, phone });
        const { user, token } = res.data.data;
        localStorage.setItem('ns_token', token);
        setUser(user);
        addNotification({ icon: '🎉', title: `Welcome to Namma Suraksha, ${user.name}!`, message: 'Your account has been created.' });
        navigate('/');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Connection failed. Trying demo login...';
      // Demo fallback
      if (mode === 'login' && email === DEMO_CREDS.email && password === DEMO_CREDS.password) {
        const demoUser = { id: 1, email: 'admin@nammasuraksha.com', name: 'Admin User', role: 'admin' };
        setUser(demoUser);
        localStorage.setItem('ns_token', 'demo_token');
        addNotification({ icon: '👋', title: 'Welcome back, Admin!', message: 'Logged in with demo credentials.' });
        navigate('/');
      } else {
        setError(msg);
      }
    } finally { setLoad(false); }
  };

  const loginDemo = () => {
    setEmail(DEMO_CREDS.email);
    setPass(DEMO_CREDS.password);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg,#0a0a0f 0%,#0f0c25 50%,#0a1020 100%)',
      fontFamily: "'Inter',sans-serif",
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Animated background orbs */}
      {[{ top: '10%', left: '15%', c: '#00ff88' }, { top: '70%', right: '10%', c: '#9c6bff' }, { top: '40%', left: '60%', c: '#00b4ff' }].map((o, i) => (
        <div key={i} style={{
          position: 'absolute', width: '400px', height: '400px', borderRadius: '50%',
          background: `radial-gradient(circle,${o.c}10 0%,transparent 70%)`,
          top: o.top, left: o.left, right: o.right,
          animation: `float ${5 + i}s ease-in-out infinite`,
          pointerEvents: 'none',
        }} />
      ))}

      <div style={{ display: 'flex', gap: 0, width: '900px', maxWidth: '95vw', boxShadow: '0 32px 80px rgba(0,0,0,0.7)', borderRadius: '24px', overflow: 'hidden' }}>
        {/* Left Panel */}
        <div style={{ flex: '0 0 380px', background: 'linear-gradient(135deg,rgba(0,255,136,0.08),rgba(0,180,255,0.06))', borderRight: '1px solid rgba(255,255,255,0.07)', padding: '48px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '48px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg,#00ff88,#00cc6e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', boxShadow: '0 0 20px rgba(0,255,136,0.35)' }}>🛡️</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '16px', color: '#fff' }}>Namma Suraksha</div>
                <div style={{ fontSize: '11px', color: '#00ff88', fontWeight: 600, letterSpacing: '1px' }}>v2.0 PLATFORM</div>
              </div>
            </div>
            <div style={{ fontWeight: 800, fontSize: '28px', color: '#fff', lineHeight: 1.25, marginBottom: '16px' }}>
              Making Bengaluru<br /><span style={{ color: '#00ff88' }}>Safer Together</span>
            </div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, marginBottom: '32px' }}>
              Join the community-powered civic safety platform trusted by 14,000+ Bengaluru citizens.
            </div>
            {['🛡️ AI-Powered Safety Predictions', '🚨 Real-time Emergency Response', '👥 Community Safety Pods', '📊 Live Incident Analytics', '🗺️ Interactive Safety Heatmap'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
                <span>{f}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)', marginTop: '32px' }}>
            © 2026 Namma Suraksha. Bengaluru Civic Safety Platform.
          </div>
        </div>

        {/* Right Panel – Form */}
        <div style={{ flex: 1, background: 'rgba(10,10,18,0.97)', padding: '48px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: '24px', color: '#fff', marginBottom: '4px' }}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '32px' }}>
            {mode === 'login' ? 'Welcome back! Enter your credentials to continue.' : 'Join the Namma Suraksha community today.'}
          </div>

          {/* Demo credentials hint */}
          {mode === 'login' && (
            <div style={{ marginBottom: '20px', padding: '10px 14px', background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '8px', fontSize: '12px', color: 'rgba(0,255,136,0.8)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>🔑 Demo: admin@nammasuraksha.com / password</span>
              <button onClick={loginDemo} style={{ background: 'rgba(0,255,136,0.15)', border: 'none', borderRadius: '6px', padding: '3px 8px', cursor: 'pointer', color: '#00ff88', fontSize: '11px', fontFamily: 'inherit', fontWeight: 600 }}>Fill</button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label className="ns-label">Full Name</label>
                  <input className="ns-input" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div>
                  <label className="ns-label">Phone Number</label>
                  <input className="ns-input" placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} type="tel" />
                </div>
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label className="ns-label">Email Address</label>
              <input className="ns-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div style={{ marginBottom: error ? '10px' : '20px' }}>
              <label className="ns-label">Password</label>
              <input className="ns-input" type="password" placeholder="••••••••" value={password} onChange={e => setPass(e.target.value)} required minLength={6} />
            </div>

            {error && (
              <div style={{ marginBottom: '16px', padding: '10px 14px', background: 'rgba(255,51,102,0.1)', border: '1px solid rgba(255,51,102,0.25)', borderRadius: '8px', fontSize: '12px', color: '#ff3366' }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '13px', background: 'linear-gradient(135deg,#00ff88,#00cc6e)', border: 'none', borderRadius: '12px', cursor: loading ? 'wait' : 'pointer', color: '#000', fontWeight: 800, fontFamily: 'inherit', fontSize: '15px', letterSpacing: '0.3px', boxShadow: '0 0 20px rgba(0,255,136,0.25)', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}>
              {loading ? 'Please wait...' : mode === 'login' ? '🔐 Sign In' : '🚀 Create Account'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#00ff88', fontWeight: 700, fontFamily: 'inherit', fontSize: '13px' }}>
              {mode === 'login' ? 'Sign Up Free' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
