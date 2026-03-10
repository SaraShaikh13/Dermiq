import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchProductById, getProductReviews, createReview, toggleWishlist, getWishlist } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/Spinner/Spinner';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [qty, setQty]               = useState(1);
  const [added, setAdded]           = useState(false);
  const [reviews, setReviews]       = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg]   = useState('');
  const [reviewFocused, setReviewFocused] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [wlLoading, setWlLoading]   = useState(false);

  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      fetchProductById(id),
      getProductReviews(id),
      user ? getWishlist() : Promise.resolve({ data: [] }),
    ])
      .then(([pRes, rRes, wlRes]) => {
        setProduct(pRes.data);
        setReviews(rRes.data);
        setWishlisted(wlRes.data.some(p => p._id === id));
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading product..." />;
  if (!product) return null;

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleWishlist = async () => {
    if (!user) return navigate('/login');
    setWlLoading(true);
    try {
      await toggleWishlist(product._id);
      setWishlisted(w => !w);
    } finally { setWlLoading(false); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await createReview(id, reviewForm);
      setReviews(prev => [data, ...prev]);
      setReviewForm({ rating: 5, comment: '' });
      setReviewMsg('✓ Review submitted! Thank you.');
      setTimeout(() => setReviewMsg(''), 4000);
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Could not submit review.');
    } finally { setSubmitting(false); }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div style={{ background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', minHeight: '100vh', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>

      {/* ── Product section ── */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 40px 0' }}>

        {/* Breadcrumb */}
        <p style={{ fontSize: '11px', color: 'rgba(201,169,110,0.5)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '36px' }}>
          <Link to="/" style={{ color: 'rgba(201,169,110,0.5)', textDecoration: 'none' }}
            onMouseEnter={e => e.target.style.color = '#c9a96e'} onMouseLeave={e => e.target.style.color = 'rgba(201,169,110,0.5)'}>
            Shop
          </Link>
          <span style={{ margin: '0 8px', opacity: 0.4 }}>›</span>
          <span style={{ color: 'rgba(250,248,242,0.35)' }}>{product.category?.name}</span>
          <span style={{ margin: '0 8px', opacity: 0.4 }}>›</span>
          <span style={{ color: 'rgba(250,248,242,0.5)' }}>{product.name}</span>
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', background: 'rgba(255,245,230,0.03)', border: '1px solid rgba(201,169,110,0.12)', borderRadius: '24px', padding: '48px', boxShadow: '0 40px 100px rgba(0,0,0,0.4)' }}>

          {/* Image */}
          <div style={{ overflow: 'hidden', borderRadius: '18px', position: 'relative' }}>
            <img src={product.image} alt={product.name}
              style={{ width: '100%', height: '440px', objectFit: 'cover', display: 'block', transition: 'transform 0.5s ease' }}
              onMouseEnter={e => e.target.style.transform = 'scale(1.04)'}
              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            />
            {/* Wishlist button */}
            <button onClick={handleWishlist} disabled={wlLoading}
              style={{ position: 'absolute', top: '16px', right: '16px', width: '40px', height: '40px', borderRadius: '12px', background: wishlisted ? 'rgba(248,113,113,0.2)' : 'rgba(0,0,0,0.4)', border: wishlisted ? '1px solid rgba(248,113,113,0.5)' : '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: wishlisted ? '#f87171' : 'rgba(255,255,255,0.7)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
              {wishlisted ? '♥' : '♡'}
            </button>
            {product.stock <= 10 && product.stock > 0 && (
              <div style={{ position: 'absolute', top: '16px', left: '16px', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', fontSize: '9px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '6px 14px', borderRadius: '20px' }}>Low Stock</div>
            )}
            {product.stock === 0 && (
              <div style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(20,8,0,0.9)', color: '#c9a96e', fontSize: '9px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '6px 14px', borderRadius: '20px', border: '1px solid rgba(201,169,110,0.3)' }}>Sold Out</div>
            )}
          </div>

          {/* Info */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.35em', textTransform: 'uppercase', marginBottom: '12px', display: 'block' }}>
              {product.category?.name}
            </span>
            <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: '2.4rem', fontWeight: 700, color: '#faf8f2', lineHeight: 1.15, marginBottom: '16px' }}>
              {product.name}
            </h1>

            {/* Stars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[1,2,3,4,5].map(i => (
                  <span key={i} style={{ color: avgRating && i <= Math.round(avgRating) ? '#c9a96e' : 'rgba(201,169,110,0.25)', fontSize: '16px' }}>★</span>
                ))}
              </div>
              <span style={{ color: 'rgba(250,248,242,0.35)', fontSize: '12px' }}>
                {avgRating ? `${avgRating} (${reviews.length} review${reviews.length !== 1 ? 's' : ''})` : 'No reviews yet'}
              </span>
            </div>

            <p style={{ color: 'rgba(250,248,242,0.5)', fontSize: '14px', lineHeight: 1.85, marginBottom: '28px' }}>
              {product.description}
            </p>

            {/* Price + stock */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', paddingBottom: '28px', borderBottom: '1px solid rgba(201,169,110,0.12)' }}>
              <span style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ${product.price.toFixed(2)}
              </span>
              <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', padding: '6px 14px', borderRadius: '20px', background: product.stock > 0 ? 'rgba(46,160,67,0.15)' : 'rgba(200,50,50,0.15)', color: product.stock > 0 ? '#4ade80' : '#f87171', border: `1px solid ${product.stock > 0 ? 'rgba(46,160,67,0.3)' : 'rgba(200,50,50,0.3)'}` }}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Sold Out'}
              </span>
            </div>

            {product.stock > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Qty selector */}
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '14px', overflow: 'hidden', width: 'fit-content', background: 'rgba(255,245,230,0.04)' }}>
                  <button onClick={() => setQty(Math.max(1, qty - 1))}
                    style={{ width: '44px', height: '44px', background: 'none', border: 'none', color: '#c9a96e', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,169,110,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}>−</button>
                  <span style={{ width: '44px', textAlign: 'center', fontSize: '14px', fontWeight: 700, color: '#faf8f2' }}>{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    style={{ width: '44px', height: '44px', background: 'none', border: 'none', color: '#c9a96e', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,169,110,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}>+</button>
                </div>

                {/* Add to Bag */}
                <button onClick={handleAddToCart}
                  style={{ width: '100%', padding: '15px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.25em', textTransform: 'uppercase', border: 'none', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.3s', fontFamily: "'Plus Jakarta Sans',sans-serif", background: added ? 'linear-gradient(135deg,#2d6a2d,#3d8a3d)' : 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', boxShadow: added ? 'none' : '0 6px 24px rgba(201,169,110,0.4)' }}>
                  {added ? '✓ Added to Bag!' : 'Add to Bag'}
                </button>

                {/* View Bag */}
                <Link to="/cart" style={{ textDecoration: 'none', display: 'block' }}>
                  <button style={{ width: '100%', padding: '15px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', borderRadius: '14px', fontFamily: "'Plus Jakarta Sans',sans-serif", background: 'transparent', color: '#c9a96e', border: '1px solid rgba(201,169,110,0.45)', transition: 'all 0.3s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,169,110,0.1)'; e.currentTarget.style.borderColor = '#c9a96e'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(201,169,110,0.45)'; }}>
                    View Bag 🛍
                  </button>
                </Link>
              </div>
            )}

            {/* Trust badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(201,169,110,0.1)' }}>
              {[{ icon: '🔬', label: 'Clinically Tested' }, { icon: '🌿', label: 'Clean Formula' }, { icon: '📦', label: 'Free Shipping' }].map(({ icon, label }) => (
                <div key={label} style={{ textAlign: 'center', padding: '12px 8px', background: 'rgba(255,245,230,0.03)', border: '1px solid rgba(201,169,110,0.1)', borderRadius: '12px' }}>
                  <div style={{ fontSize: '20px', marginBottom: '6px' }}>{icon}</div>
                  <div style={{ fontSize: '10px', color: 'rgba(250,248,242,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Reviews section ── */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '60px 40px 80px' }}>
        <h2 style={{ fontFamily: "'Fraunces',serif", color: '#faf8f2', fontSize: '1.8rem', fontWeight: 600, marginBottom: '28px' }}>
          Customer Reviews{' '}
          <span style={{ color: 'rgba(201,169,110,0.5)', fontSize: '1rem', fontWeight: 400 }}>({reviews.length})</span>
        </h2>

        {/* Write review form */}
        {user && (
          <form onSubmit={handleReviewSubmit} style={{ background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '18px', padding: '24px', marginBottom: '24px' }}>
            <h4 style={{ color: '#faf8f2', fontSize: '14px', fontWeight: 700, marginBottom: '16px' }}>Write a Review</h4>

            {/* Star rating picker */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>Rating</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1,2,3,4,5].map(star => (
                  <button key={star} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: star }))}
                    style={{ fontSize: '26px', background: 'none', border: 'none', cursor: 'pointer', color: star <= reviewForm.rating ? '#c9a96e' : 'rgba(201,169,110,0.2)', transition: 'all 0.15s', padding: '0 2px' }}>
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>Comment</label>
              <textarea required value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                rows={3} placeholder="Share your experience with this product..."
                onFocus={() => setReviewFocused(true)} onBlur={() => setReviewFocused(false)}
                style={{ width: '100%', background: reviewFocused ? 'rgba(201,169,110,0.06)' : 'rgba(255,245,230,0.03)', border: reviewFocused ? '1px solid rgba(201,169,110,0.5)' : '1px solid rgba(201,169,110,0.15)', borderRadius: '12px', padding: '12px 16px', fontSize: '13px', color: '#faf8f2', outline: 'none', resize: 'none', fontFamily: "'Plus Jakarta Sans',sans-serif" }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <button type="submit" disabled={submitting}
                style={{ background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '11px 24px', borderRadius: '12px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", opacity: submitting ? 0.6 : 1 }}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
              {reviewMsg && (
                <span style={{ color: reviewMsg.startsWith('✓') ? '#4ade80' : '#f87171', fontSize: '13px', fontWeight: 500 }}>
                  {reviewMsg}
                </span>
              )}
            </div>
          </form>
        )}

        {!user && (
          <div style={{ background: 'rgba(255,245,230,0.03)', border: '1px solid rgba(201,169,110,0.12)', borderRadius: '14px', padding: '20px 24px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <p style={{ color: 'rgba(250,248,242,0.45)', fontSize: '13px' }}>Sign in to leave a review</p>
            <Link to="/login" style={{ color: '#c9a96e', fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none', background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', padding: '8px 18px', borderRadius: '10px' }}>Sign In</Link>
          </div>
        )}

        {/* Reviews list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {reviews.length === 0 ? (
            <div style={{ background: 'rgba(255,245,230,0.03)', border: '1px solid rgba(201,169,110,0.1)', borderRadius: '16px', padding: '48px', textAlign: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>⭐</div>
              <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '14px' }}>No reviews yet. Be the first to review this product!</p>
            </div>
          ) : reviews.map(r => (
            <div key={r._id} style={{ background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.12)', borderRadius: '16px', padding: '20px 22px', transition: 'border-color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,169,110,0.3)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(201,169,110,0.12)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, color: '#1a0a00', flexShrink: 0 }}>
                    {r.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 700, marginBottom: '3px' }}>{r.name}</p>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {[1,2,3,4,5].map(i => (
                        <span key={i} style={{ color: i <= r.rating ? '#c9a96e' : 'rgba(201,169,110,0.2)', fontSize: '13px' }}>★</span>
                      ))}
                    </div>
                  </div>
                </div>
                <span style={{ color: 'rgba(250,248,242,0.3)', fontSize: '11px' }}>
                  {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <p style={{ color: 'rgba(250,248,242,0.6)', fontSize: '13px', lineHeight: 1.75, marginLeft: '48px' }}>{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;