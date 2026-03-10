import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { toggleWishlist } from '../../utils/api';
import { useState } from 'react';

const ProductCard = ({ product, wishlisted: initWishlisted = false }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [hovered, setHovered]       = useState(false);
  const [added, setAdded]           = useState(false);
  const [wishlisted, setWishlisted] = useState(initWishlisted);
  const [wlLoading, setWlLoading]   = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return;
    setWlLoading(true);
    try {
      await toggleWishlist(product._id);
      setWishlisted(w => !w);
    } finally { setWlLoading(false); }
  };

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ borderRadius: '20px', border: hovered ? '1px solid rgba(201,169,110,0.4)' : '1px solid rgba(201,169,110,0.12)', background: hovered ? 'rgba(255,245,230,0.07)' : 'rgba(255,245,230,0.03)', overflow: 'hidden', transition: 'all 0.35s cubic-bezier(0.25,0.46,0.45,0.94)', boxShadow: hovered ? '0 24px 60px rgba(0,0,0,0.45),0 0 40px rgba(201,169,110,0.07)' : '0 2px 16px rgba(0,0,0,0.2)', transform: hovered ? 'translateY(-6px)' : 'translateY(0)', display: 'flex', flexDirection: 'column' }}>

      {/* Image */}
      <Link to={`/products/${product._id}`} style={{ display: 'block', overflow: 'hidden', position: 'relative' }}>
        <img src={product.image} alt={product.name} style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block', transition: 'transform 0.55s ease', transform: hovered ? 'scale(1.07)' : 'scale(1)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,transparent 45%,rgba(10,3,0,0.6))' }} />

        {/* Wishlist heart */}
        {user && (
          <button onClick={handleWishlist} disabled={wlLoading}
            style={{ position: 'absolute', top: '12px', right: '12px', width: '34px', height: '34px', borderRadius: '10px', background: wishlisted ? 'rgba(248,113,113,0.2)' : 'rgba(0,0,0,0.35)', border: wishlisted ? '1px solid rgba(248,113,113,0.5)' : '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: wishlisted ? '#f87171' : 'rgba(255,255,255,0.6)', fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', zIndex: 2 }}>
            {wishlisted ? '♥' : '♡'}
          </button>
        )}

        {product.stock === 0 && (
          <div style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: 'rgba(20,8,0,0.85)', color: '#c9a96e', fontSize: '9px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(201,169,110,0.25)', backdropFilter: 'blur(8px)' }}>Sold Out</div>
        )}
        {product.stock > 0 && product.stock <= 10 && (
          <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', fontSize: '9px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '5px 12px', borderRadius: '20px' }}>Low Stock</div>
        )}
      </Link>

      {/* Content */}
      <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <p style={{ color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '2px' }}>{product.category?.name}</p>
        <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
          <h3 style={{ color: '#faf8f2', fontSize: '15px', fontFamily: "'Fraunces',serif", fontWeight: 600, lineHeight: 1.3, marginBottom: '4px' }}>{product.name}</h3>
        </Link>
        <p style={{ color: 'rgba(250,248,242,0.38)', fontSize: '12px', lineHeight: 1.65, flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.description}</p>
        <div style={{ display: 'flex', gap: '2px', marginTop: '4px' }}>
          {[1,2,3,4,5].map(i => <span key={i} style={{ color: '#c9a96e', fontSize: '11px' }}>★</span>)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
          <span style={{ fontSize: '19px', fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>${product.price.toFixed(2)}</span>
          <button onClick={handleAdd} disabled={product.stock === 0}
            style={{ flex: 1, padding: '11px 14px', fontSize: '10px', fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', border: 'none', cursor: product.stock === 0 ? 'not-allowed' : 'pointer', transition: 'all 0.25s', opacity: product.stock === 0 ? 0.35 : 1, borderRadius: '12px', background: added ? 'linear-gradient(135deg,#2d6a2d,#3d8a3d)' : 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', boxShadow: added ? 'none' : hovered ? '0 6px 20px rgba(201,169,110,0.4)' : '0 2px 8px rgba(201,169,110,0.2)' }}>
            {added ? '✓ Added' : product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
