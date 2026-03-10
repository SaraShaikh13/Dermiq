import { useEffect, useState } from 'react';
import { getWishlist, toggleWishlist } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { Link } from 'react-router-dom';
import Spinner from '../../components/Spinner/Spinner';

export default function Wishlist() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [added, setAdded]   = useState({});

  const load = () => getWishlist().then(({ data }) => { setItems(data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleRemove = async (productId) => {
    await toggleWishlist(productId);
    setItems(prev => prev.filter(p => p._id !== productId));
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    setAdded(prev => ({ ...prev, [product._id]: true }));
    setTimeout(() => setAdded(prev => ({ ...prev, [product._id]: false })), 2000);
  };

  if (loading) return <Spinner text="Loading wishlist..." />;

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', padding: '60px 24px 100px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ marginBottom: '40px' }}>
          <span style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.4em', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>Saved Items</span>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: '2.8rem', fontWeight: 400, color: '#faf8f2', lineHeight: 1.1 }}>
            My <strong style={{ fontWeight: 700, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Wishlist</strong>
          </h1>
          <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '14px', marginTop: '6px' }}>{items.length} saved item{items.length !== 1 ? 's' : ''}</p>
        </div>

        {items.length === 0 ? (
          <div style={{ background: 'rgba(255,245,230,0.03)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '24px', padding: '80px 40px', textAlign: 'center' }}>
            <div style={{ fontSize: '56px', marginBottom: '20px' }}>🤍</div>
            <h3 style={{ fontFamily: "'Fraunces',serif", color: '#faf8f2', fontSize: '22px', fontWeight: 400, marginBottom: '10px' }}>Your wishlist is empty</h3>
            <p style={{ color: 'rgba(250,248,242,0.35)', fontSize: '14px', marginBottom: '32px' }}>Save products you love by clicking the heart icon</p>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <button style={{ background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '13px 36px', borderRadius: '14px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                Browse Products
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '20px' }}>
            {items.map(product => (
              <div key={product._id} style={{ background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '20px', overflow: 'hidden', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.4)'; e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 24px 56px rgba(0,0,0,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.14)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ position: 'relative', overflow: 'hidden' }}>
                  <Link to={`/products/${product._id}`}>
                    <img src={product.image} alt={product.name} style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block', transition: 'transform 0.4s' }} />
                  </Link>
                  <button onClick={() => handleRemove(product._id)}
                    style={{ position: 'absolute', top: '12px', right: '12px', width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171', fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    title="Remove from wishlist">♥</button>
                </div>
                <div style={{ padding: '16px 18px' }}>
                  <p style={{ color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '5px' }}>{product.category?.name}</p>
                  <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{ color: '#faf8f2', fontSize: '15px', fontFamily: "'Fraunces',serif", fontWeight: 600, marginBottom: '10px', lineHeight: 1.3 }}>{product.name}</h3>
                  </Link>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px', fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>${product.price.toFixed(2)}</span>
                    <button onClick={() => handleAddToCart(product)}
                      style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', border: 'none', borderRadius: '10px', cursor: 'pointer', background: added[product._id] ? 'linear-gradient(135deg,#2d6a2d,#3d8a3d)' : 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', transition: 'all 0.25s' }}>
                      {added[product._id] ? '✓ Added' : 'Add to Bag'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
