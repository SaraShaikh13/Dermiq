import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await loginUser(form);
      login(data);
      navigate(data.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: '100%',
    background: focused === field ? 'rgba(201,169,110,0.06)' : 'rgba(255,245,230,0.03)',
    border: focused === field ? '1px solid rgba(201,169,110,0.55)' : '1px solid rgba(201,169,110,0.15)',
    borderRadius: '14px',
    padding: '14px 18px',
    fontSize: '14px',
    color: '#faf8f2',
    outline: 'none',
    fontFamily: "'Plus Jakarta Sans',sans-serif",
    transition: 'all 0.25s',
    boxShadow: focused === field ? '0 0 0 3px rgba(201,169,110,0.08)' : 'none',
  });

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 30% 20%,#2a1005 0%,#150700 40%,#0a0300 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'Plus Jakarta Sans',sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Ambient glow orbs */}
      <div style={{ position: 'absolute', top: '15%', left: '10%', width: '380px', height: '380px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,169,110,0.07) 0%,transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '8%', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,169,110,0.05) 0%,transparent 70%)', pointerEvents: 'none' }} />

      {/* Card */}
      <div style={{
        width: '100%',
        maxWidth: '440px',
        background: 'rgba(255,245,230,0.04)',
        border: '1px solid rgba(201,169,110,0.18)',
        borderRadius: '28px',
        padding: '48px 44px',
        boxShadow: '0 40px 100px rgba(0,0,0,0.5), 0 0 60px rgba(201,169,110,0.05)',
        backdropFilter: 'blur(20px)',
        position: 'relative',
        zIndex: 2,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", color: '#c9a96e', fontSize: '22px', fontWeight: 800, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Dermiq
            </h1>
          </Link>
          <div style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg,transparent,#c9a96e,transparent)', margin: '0 auto 12px' }} />
          <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '13px', letterSpacing: '0.05em' }}>Welcome back</p>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: 'rgba(200,50,50,0.1)', border: '1px solid rgba(200,50,50,0.25)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', color: '#f87171', fontSize: '13px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', color: 'rgba(201,169,110,0.7)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Email
            </label>
            <input
              type="email" required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused('')}
              placeholder="you@example.com"
              style={inputStyle('email')}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: 'rgba(201,169,110,0.7)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Password
            </label>
            <input
              type="password" required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused('')}
              placeholder="••••••••"
              style={inputStyle('password')}
            />
          </div>

          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '15px',
              background: loading ? 'rgba(201,169,110,0.5)' : 'linear-gradient(135deg,#c9a96e,#e8c98a)',
              color: '#1a0a00', border: 'none', borderRadius: '14px',
              fontSize: '11px', fontWeight: 800, letterSpacing: '0.25em', textTransform: 'uppercase',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              boxShadow: loading ? 'none' : '0 6px 24px rgba(201,169,110,0.35)',
              transition: 'all 0.3s', marginTop: '4px',
            }}
            onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(201,169,110,0.5)'; }}}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(201,169,110,0.35)'; }}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '24px 0' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(201,169,110,0.1)' }} />
          <span style={{ color: 'rgba(250,248,242,0.25)', fontSize: '11px', letterSpacing: '0.1em' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(201,169,110,0.1)' }} />
        </div>

        <p style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(250,248,242,0.35)' }}>
          New to Dermiq?{' '}
          <Link to="/register" style={{ color: '#c9a96e', fontWeight: 700, textDecoration: 'none', letterSpacing: '0.03em' }}
            onMouseEnter={e => e.target.style.textDecoration = 'underline'}
            onMouseLeave={e => e.target.style.textDecoration = 'none'}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
