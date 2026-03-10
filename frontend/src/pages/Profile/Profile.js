import { useState, useEffect } from 'react';
import { getProfile, updateProfile, fetchMyOrders } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/Spinner/Spinner';
import { Link } from 'react-router-dom';

const STATUS_META = {
  pending:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: 'Pending',    icon: '⏳' },
  processing: { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', label: 'Processing', icon: '⚙️' },
  shipped:    { color: '#a78bfa', bg: 'rgba(167,139,250,0.12)',label: 'Shipped',    icon: '🚚' },
  delivered:  { color: '#4ade80', bg: 'rgba(74,222,128,0.12)', label: 'Delivered',  icon: '✅' },
  cancelled:  { color: '#f87171', bg: 'rgba(248,113,113,0.12)',label: 'Cancelled',  icon: '✕'  },
};

const inp = (focused, field) => ({
  width: '100%', background: focused === field ? 'rgba(201,169,110,0.06)' : 'rgba(255,245,230,0.03)',
  border: focused === field ? '1px solid rgba(201,169,110,0.5)' : '1px solid rgba(201,169,110,0.15)',
  borderRadius: '12px', padding: '12px 16px', fontSize: '13px', color: '#faf8f2',
  outline: 'none', fontFamily: "'Plus Jakarta Sans',sans-serif", transition: 'all 0.2s',
});
const labelSt = { display: 'block', color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '7px' };
const card = { background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '20px', padding: '28px' };

export default function Profile() {
  const { user: authUser, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('profile');
  const [focused, setFocused] = useState('');
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [form, setForm]       = useState({ name:'', phone:'', address:'', city:'', country:'' });

  useEffect(() => {
    Promise.all([getProfile(), fetchMyOrders()])
      .then(([pRes, oRes]) => {
        setProfile(pRes.data);
        setOrders(oRes.data);
        const p = pRes.data;
        setForm({ name: p.name||'', phone: p.phone||'', address: p.address||'', city: p.city||'', country: p.country||'' });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await updateProfile(form);
      setProfile(data);
      login({ ...authUser, name: data.name });
      setSaved(true); setTimeout(() => setSaved(false), 3000);
    } finally { setSaving(false); }
  };

  if (loading) return <Spinner text="Loading profile..." />;

  const totalSpent = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalPrice, 0);
  const TABS = ['profile', 'orders', 'loyalty'];

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', padding: '60px 24px 100px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '40px' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 800, color: '#1a0a00', flexShrink: 0 }}>
            {profile?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <span style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.4em', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>My Account</span>
            <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: '2rem', fontWeight: 700, color: '#faf8f2', lineHeight: 1.1 }}>{profile?.name}</h1>
            <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '13px', marginTop: '2px' }}>{profile?.email}</p>
          </div>
          {/* Quick stats */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '12px' }}>
            {[
              { val: orders.length, label: 'Orders' },
              { val: `$${totalSpent.toFixed(0)}`, label: 'Spent' },
              { val: profile?.loyaltyPoints || 0, label: 'Points' },
            ].map(({ val, label }) => (
              <div key={label} style={{ ...card, padding: '14px 20px', textAlign: 'center', minWidth: '80px' }}>
                <p style={{ fontFamily: "'Fraunces',serif", fontSize: '20px', fontWeight: 700, color: '#c9a96e', marginBottom: '3px' }}>{val}</p>
                <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid rgba(201,169,110,0.1)', marginBottom: '28px' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 22px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'capitalize', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", borderBottom: tab === t ? '2px solid #c9a96e' : '2px solid transparent', color: tab === t ? '#c9a96e' : 'rgba(250,248,242,0.4)', marginBottom: '-1px', transition: 'all 0.2s' }}>
              {t === 'profile' ? '👤 Profile' : t === 'orders' ? `📦 Orders (${orders.length})` : '⭐ Loyalty Points'}
            </button>
          ))}
        </div>

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <form onSubmit={handleSave} style={card}>
            <h3 style={{ fontFamily: "'Fraunces',serif", color: '#faf8f2', fontSize: '18px', fontWeight: 600, marginBottom: '24px' }}>Personal Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[
                { key: 'name', label: 'Full Name', type: 'text', span: 2 },
                { key: 'phone', label: 'Phone Number', type: 'tel' },
                { key: 'country', label: 'Country', type: 'text' },
                { key: 'city', label: 'City', type: 'text' },
                { key: 'address', label: 'Street Address', type: 'text' },
              ].map(({ key, label, type, span }) => (
                <div key={key} style={{ gridColumn: span ? `span ${span}` : 'span 1' }}>
                  <label style={labelSt}>{label}</label>
                  <input type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                    onFocus={() => setFocused(key)} onBlur={() => setFocused('')}
                    style={inp(focused, key)} placeholder={`Enter ${label.toLowerCase()}`} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <button type="submit" disabled={saving} style={{ background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '12px 28px', borderRadius: '12px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", opacity: saving ? 0.6 : 1 }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              {saved && <span style={{ color: '#4ade80', fontSize: '13px', fontWeight: 600 }}>✓ Profile updated!</span>}
            </div>
          </form>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {orders.length === 0 ? (
              <div style={{ ...card, textAlign: 'center', padding: '60px' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📦</div>
                <p style={{ color: 'rgba(250,248,242,0.35)', marginBottom: '20px' }}>No orders yet</p>
                <Link to="/" style={{ textDecoration: 'none' }}>
                  <button style={{ background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '12px 28px', borderRadius: '12px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Start Shopping</button>
                </Link>
              </div>
            ) : orders.map(order => {
              const st = STATUS_META[order.status] || STATUS_META.pending;
              // Order tracking steps
              const steps = ['pending','processing','shipped','delivered'];
              const stepIdx = steps.indexOf(order.status);
              return (
                <div key={order._id} style={{ ...card, padding: 0, overflow: 'hidden' }}>
                  <div style={{ padding: '16px 22px', borderBottom: '1px solid rgba(201,169,110,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <p style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 700, marginBottom: '2px' }}>Order <span style={{ color: '#c9a96e' }}>#{order._id.slice(-8).toUpperCase()}</span></p>
                      <p style={{ color: 'rgba(250,248,242,0.3)', fontSize: '11px' }}>{new Date(order.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })}</p>
                    </div>
                    <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', padding: '6px 14px', borderRadius: '16px', border: `1px solid ${st.color}44` }}>
                      {st.icon} {st.label}
                    </span>
                  </div>

                  {/* Visual tracking bar */}
                  {order.status !== 'cancelled' && (
                    <div style={{ padding: '16px 22px', borderBottom: '1px solid rgba(201,169,110,0.06)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                        {steps.map((step, i) => {
                          const done = stepIdx >= i;
                          const active = stepIdx === i;
                          return (
                            <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 0 }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: done ? 'linear-gradient(135deg,#c9a96e,#e8c98a)' : 'rgba(255,245,230,0.06)', border: done ? 'none' : '1px solid rgba(201,169,110,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', boxShadow: active ? '0 0 12px rgba(201,169,110,0.5)' : 'none', transition: 'all 0.3s' }}>
                                  {done ? <span style={{ color: '#1a0a00', fontWeight: 800, fontSize: '11px' }}>✓</span> : <span style={{ color: 'rgba(201,169,110,0.3)', fontSize: '10px' }}>○</span>}
                                </div>
                                <span style={{ color: done ? '#c9a96e' : 'rgba(250,248,242,0.25)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{step}</span>
                              </div>
                              {i < steps.length - 1 && (
                                <div style={{ flex: 1, height: '2px', background: stepIdx > i ? 'linear-gradient(90deg,#c9a96e,#e8c98a)' : 'rgba(201,169,110,0.1)', margin: '0 4px', marginBottom: '20px', transition: 'all 0.3s' }} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Items + total */}
                  <div style={{ padding: '12px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ color: 'rgba(250,248,242,0.5)', fontSize: '13px' }}>
                      {order.items.map(i => `${i.name} ×${i.quantity}`).join(' · ')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>${order.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* LOYALTY TAB */}
        {tab === 'loyalty' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Points balance */}
            <div style={{ ...card, textAlign: 'center', padding: '48px', background: 'rgba(201,169,110,0.06)', border: '1px solid rgba(201,169,110,0.25)' }}>
              <p style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.4em', textTransform: 'uppercase', marginBottom: '12px' }}>Your Balance</p>
              <p style={{ fontFamily: "'Fraunces',serif", fontSize: '5rem', fontWeight: 700, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: '8px' }}>
                {profile?.loyaltyPoints || 0}
              </p>
              <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '14px' }}>Loyalty Points</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              {[
                { icon: '🛒', title: 'Earn Points', desc: 'Get 1 point for every $1 you spend on any order.' },
                { icon: '🎁', title: 'Redeem Rewards', desc: '100 points = $5 discount on your next order.' },
                { icon: '🚀', title: 'Double Points', desc: 'New products earn 2x points in the first 7 days.' },
                { icon: '💎', title: 'VIP Status', desc: 'Earn 500+ points to unlock VIP early access.' },
              ].map(({ icon, title, desc }) => (
                <div key={title} style={card}>
                  <div style={{ fontSize: '24px', marginBottom: '10px' }}>{icon}</div>
                  <h4 style={{ color: '#faf8f2', fontSize: '14px', fontWeight: 700, marginBottom: '6px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{title}</h4>
                  <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '12px', lineHeight: 1.6 }}>{desc}</p>
                </div>
              ))}
            </div>

            {/* Points history from orders */}
            <div style={card}>
              <h3 style={{ fontFamily: "'Fraunces',serif", color: '#faf8f2', fontSize: '17px', fontWeight: 600, marginBottom: '18px' }}>Points History</h3>
              {orders.filter(o => o.status !== 'cancelled').length === 0
                ? <p style={{ color: 'rgba(250,248,242,0.3)', fontSize: '13px' }}>Place your first order to start earning points!</p>
                : orders.filter(o => o.status !== 'cancelled').map(o => (
                  <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(201,169,110,0.07)' }}>
                    <div>
                      <p style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 500, marginBottom: '2px' }}>Order #{o._id.slice(-8).toUpperCase()}</p>
                      <p style={{ color: 'rgba(250,248,242,0.3)', fontSize: '11px' }}>{new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span style={{ color: '#4ade80', fontSize: '14px', fontWeight: 800 }}>+{Math.floor(o.totalPrice)} pts</span>
                  </div>
                ))
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
