import { useEffect, useState } from 'react';
import { fetchMyOrders } from '../../utils/api';
import { Link } from 'react-router-dom';
import Spinner from '../../components/Spinner/Spinner';

const STATUS = {
  pending:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.3)',  label: 'Pending',    icon: '⏳' },
  processing: { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.3)',  label: 'Processing', icon: '⚙️' },
  shipped:    { color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', border: 'rgba(167,139,250,0.3)', label: 'Shipped',    icon: '🚚' },
  delivered:  { color: '#4ade80', bg: 'rgba(74,222,128,0.12)',  border: 'rgba(74,222,128,0.3)',  label: 'Delivered',  icon: '✅' },
  cancelled:  { color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.3)', label: 'Cancelled',  icon: '✕' },
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyOrders()
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading orders..." />;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)',
      padding: '60px 24px 100px',
      fontFamily: "'Plus Jakarta Sans',sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glow orbs */}
      <div style={{ position: 'absolute', top: '10%', left: '5%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,169,110,0.06) 0%,transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,169,110,0.04) 0%,transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '780px', margin: '0 auto', position: 'relative', zIndex: 2 }}>

        {/* Header */}
        <div style={{ marginBottom: '48px' }}>
          <span style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.4em', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
            Your Account
          </span>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: '2.8rem', fontWeight: 400, color: '#faf8f2', lineHeight: 1.1, marginBottom: '6px' }}>
            Order <strong style={{ fontWeight: 700, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>History</strong>
          </h1>
          <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '14px' }}>
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
          </p>
        </div>

        {orders.length === 0 ? (
          /* ── Empty state ── */
          <div style={{ background: 'rgba(255,245,230,0.03)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '24px', padding: '80px 40px', textAlign: 'center' }}>
            <div style={{ fontSize: '56px', marginBottom: '20px' }}>📦</div>
            <h3 style={{ fontFamily: "'Fraunces',serif", color: '#faf8f2', fontSize: '22px', fontWeight: 400, marginBottom: '10px' }}>No orders yet</h3>
            <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '14px', marginBottom: '32px' }}>You haven't placed any orders yet. Start shopping!</p>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <button style={{ background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '13px 36px', borderRadius: '14px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: '0 6px 24px rgba(201,169,110,0.35)' }}>
                Start Shopping
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((order) => {
              const st = STATUS[order.status] || STATUS.pending;
              return (
                <div key={order._id}
                  style={{ background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '22px', overflow: 'hidden', transition: 'border-color 0.3s, box-shadow 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.3)'; e.currentTarget.style.boxShadow = '0 20px 50px rgba(0,0,0,0.3)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.14)'; e.currentTarget.style.boxShadow = 'none'; }}>

                  {/* Card header */}
                  <div style={{ padding: '22px 28px', borderBottom: '1px solid rgba(201,169,110,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(201,169,110,0.08)', border: '1px solid rgba(201,169,110,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                        🧾
                      </div>
                      <div>
                        <p style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '3px' }}>
                          Order <span style={{ color: '#c9a96e' }}>#{order._id.slice(-8).toUpperCase()}</span>
                        </p>
                        <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '11px' }}>
                          {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    {/* Status badge */}
                    <span style={{
                      fontSize: '10px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase',
                      padding: '7px 16px', borderRadius: '20px',
                      background: st.bg, color: st.color, border: `1px solid ${st.border}`,
                      display: 'flex', alignItems: 'center', gap: '6px',
                    }}>
                      {st.icon} {st.label}
                    </span>
                  </div>

                  {/* Items */}
                  <div style={{ padding: '18px 28px', borderBottom: '1px solid rgba(201,169,110,0.08)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {order.items.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', flexShrink: 0 }} />
                          <span style={{ color: 'rgba(250,248,242,0.75)', fontSize: '13px', fontWeight: 500 }}>{item.name}</span>
                          <span style={{ color: 'rgba(201,169,110,0.5)', fontSize: '11px', fontWeight: 600, background: 'rgba(201,169,110,0.08)', padding: '2px 8px', borderRadius: '8px' }}>× {item.quantity}</span>
                        </div>
                        <span style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 700 }}>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div style={{ padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(250,248,242,0.35)', fontSize: '12px' }}>
                      <span>📍</span>
                      <span style={{ letterSpacing: '0.06em' }}>
                        {order.shippingAddress?.city}, {order.shippingAddress?.country}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ color: 'rgba(201,169,110,0.5)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '2px' }}>Total</p>
                      <p style={{ fontSize: '20px', fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                        ${order.totalPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Back to shop */}
            <div style={{ textAlign: 'center', paddingTop: '16px' }}>
              <Link to="/" style={{ textDecoration: 'none' }}>
                <button style={{ background: 'transparent', color: '#c9a96e', border: '1px solid rgba(201,169,110,0.35)', padding: '12px 32px', borderRadius: '14px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,169,110,0.08)'; e.currentTarget.style.borderColor = '#c9a96e'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(201,169,110,0.35)'; }}>
                  ← Continue Shopping
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;