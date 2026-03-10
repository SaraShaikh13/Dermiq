import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { createOrder, validateCoupon, useCoupon, getProfile } from '../../utils/api';
import { useEffect } from 'react';

const inp = (focused, field) => ({
  width: '100%',
  background: focused === field ? 'rgba(201,169,110,0.06)' : 'rgba(255,245,230,0.03)',
  border: focused === field ? '1px solid rgba(201,169,110,0.5)' : '1px solid rgba(201,169,110,0.15)',
  borderRadius: '12px', padding: '13px 16px', fontSize: '13px', color: '#faf8f2',
  outline: 'none', fontFamily: "'Plus Jakarta Sans',sans-serif", transition: 'all 0.2s',
});
const labelSt = { display: 'block', color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' };

const Checkout = () => {
  const { cart, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ address: '', city: '', postalCode: '', country: '' });
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [focused, setFocused]   = useState('');

  // Coupon state
  const [couponCode, setCouponCode]     = useState('');
  const [couponApplied, setCouponApplied] = useState(null);
  const [couponError, setCouponError]   = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  // Pre-fill address from profile
  useEffect(() => {
    getProfile().then(({ data }) => {
      if (data.address) setAddress({ address: data.address, city: data.city || '', postalCode: '', country: data.country || '' });
    }).catch(() => {});
  }, []);

  const discount    = couponApplied ? Math.round(totalPrice * couponApplied.discount / 100 * 100) / 100 : 0;
  const finalTotal  = Math.max(0, totalPrice - discount);

  const handleCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponError('');
    try {
      const { data } = await validateCoupon(couponCode.trim());
      setCouponApplied(data);
    } catch (err) { setCouponError(err.response?.data?.message || 'Invalid coupon'); setCouponApplied(null); }
    finally { setCouponLoading(false); }
  };

  const handleOrder = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const items = cart.map(i => ({ product: i._id, name: i.name, price: i.price, quantity: i.quantity }));
      await createOrder({ items, shippingAddress: address, totalPrice: finalTotal });
      if (couponApplied) await useCoupon(couponApplied.code).catch(() => {});
      clearCart();
      navigate('/profile');
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };

  if (cart.length === 0) return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '56px', marginBottom: '20px' }}>🛍</div>
        <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '16px', marginBottom: '24px' }}>Your cart is empty</p>
        <button onClick={() => navigate('/')} style={{ background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '13px 32px', borderRadius: '14px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Start Shopping</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', padding: '60px 24px 100px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        <div style={{ marginBottom: '40px' }}>
          <span style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.4em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Almost There</span>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: '2.4rem', fontWeight: 400, color: '#faf8f2' }}>
            Secure <strong style={{ fontWeight: 700, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Checkout</strong>
          </h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '28px', alignItems: 'flex-start' }}>

          {/* ── Form ── */}
          <div style={{ background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '24px', padding: '36px' }}>
            {error && <div style={{ background: 'rgba(200,50,50,0.1)', border: '1px solid rgba(200,50,50,0.25)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', color: '#f87171', fontSize: '13px', textAlign: 'center' }}>{error}</div>}

            <form onSubmit={handleOrder} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <h2 style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.35em', textTransform: 'uppercase', marginBottom: '4px' }}>Shipping Address</h2>

              {[
                { key: 'address', label: 'Street Address', ph: '123 Park Avenue' },
                { key: 'city',    label: 'City',           ph: 'New York' },
                { key: 'postalCode', label: 'Postal Code', ph: '10001' },
                { key: 'country', label: 'Country',        ph: 'United States' },
              ].map(({ key, label, ph }) => (
                <div key={key}>
                  <label style={labelSt}>{label}</label>
                  <input required value={address[key]} onChange={e => setAddress({ ...address, [key]: e.target.value })}
                    placeholder={ph} onFocus={() => setFocused(key)} onBlur={() => setFocused('')}
                    style={inp(focused, key)} />
                </div>
              ))}

              {/* Coupon code */}
              <div style={{ paddingTop: '8px', borderTop: '1px solid rgba(201,169,110,0.1)' }}>
                <label style={labelSt}>Coupon Code</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input value={couponCode} onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponApplied(null); setCouponError(''); }}
                    placeholder="e.g. DERMIQ20" onFocus={() => setFocused('coupon')} onBlur={() => setFocused('')}
                    style={{ ...inp(focused, 'coupon'), flex: 1 }} />
                  <button type="button" onClick={handleCoupon} disabled={couponLoading || !couponCode.trim()}
                    style={{ padding: '0 20px', background: 'rgba(201,169,110,0.12)', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '12px', color: '#c9a96e', fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", whiteSpace: 'nowrap', opacity: couponLoading ? 0.6 : 1 }}>
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
                {couponApplied && <p style={{ color: '#4ade80', fontSize: '12px', marginTop: '8px', fontWeight: 600 }}>✓ {couponApplied.discount}% discount applied! You save ${discount.toFixed(2)}</p>}
                {couponError && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '8px' }}>✕ {couponError}</p>}
              </div>

              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '16px', background: loading ? 'rgba(201,169,110,0.5)' : 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', borderRadius: '14px', fontSize: '12px', fontWeight: 800, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: '0 6px 24px rgba(201,169,110,0.35)', marginTop: '8px' }}>
                {loading ? 'Placing Order...' : `Place Order · $${finalTotal.toFixed(2)}`}
              </button>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', paddingTop: '8px' }}>
                {['🔒 Secure', '📦 Free Shipping', '↩️ Easy Returns'].map(t => (
                  <span key={t} style={{ color: 'rgba(250,248,242,0.3)', fontSize: '11px' }}>{t}</span>
                ))}
              </div>
            </form>
          </div>

          {/* ── Order Summary ── */}
          <div style={{ background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '24px', padding: '28px', position: 'sticky', top: '80px' }}>
            <h2 style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.35em', textTransform: 'uppercase', marginBottom: '20px' }}>Order Summary</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {cart.map(item => (
                <div key={item._id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img src={item.image} alt={item.name} style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(201,169,110,0.15)', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 600, marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                    <p style={{ color: 'rgba(201,169,110,0.5)', fontSize: '11px' }}>×{item.quantity}</p>
                  </div>
                  <span style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid rgba(201,169,110,0.1)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(250,248,242,0.4)', fontSize: '13px' }}>Subtotal</span>
                <span style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 600 }}>${totalPrice.toFixed(2)}</span>
              </div>
              {couponApplied && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#4ade80', fontSize: '13px' }}>Coupon ({couponApplied.discount}%)</span>
                  <span style={{ color: '#4ade80', fontSize: '13px', fontWeight: 600 }}>−${discount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(250,248,242,0.4)', fontSize: '13px' }}>Shipping</span>
                <span style={{ color: '#4ade80', fontSize: '13px', fontWeight: 600 }}>Free</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid rgba(201,169,110,0.1)', marginTop: '2px' }}>
                <span style={{ color: '#faf8f2', fontSize: '15px', fontWeight: 700 }}>Total</span>
                <span style={{ fontSize: '20px', fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>${finalTotal.toFixed(2)}</span>
              </div>
              {couponApplied && (
                <p style={{ color: 'rgba(201,169,110,0.5)', fontSize: '11px', textAlign: 'center', marginTop: '4px' }}>🎉 You're saving ${discount.toFixed(2)} with {couponApplied.code}!</p>
              )}
            </div>

            {/* Loyalty points preview */}
            <div style={{ marginTop: '18px', padding: '12px 16px', background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)', borderRadius: '12px' }}>
              <p style={{ color: '#a78bfa', fontSize: '11px', fontWeight: 600 }}>⭐ You'll earn <strong>{Math.floor(finalTotal)}</strong> loyalty points with this order!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
