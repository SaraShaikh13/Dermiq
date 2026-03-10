import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useState } from 'react';

const NAV_LINKS = [
  { label: 'Shop', category: '' },
  { label: 'Serums', category: 'Serums' },
  { label: 'Moisturizers', category: 'Moisturizers' },
  { label: 'Treatments', category: 'Treatments' },
];

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [searchVal, setSearchVal]       = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [menuOpen, setMenuOpen]         = useState(false);

  const handleNavClick = (category) => {
    navigate('/', { state: { filterCategory: category } });
    setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 120);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchVal.trim()) return;
    navigate('/', { state: { navSearch: searchVal.trim() } });
    setSearchVal('');
    setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 120);
  };

  const handleLogout = () => { logout(); navigate('/login'); setMenuOpen(false); };

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 1000, background: 'rgba(12,4,0,0.9)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(201,169,110,0.12)', padding: '0 36px', height: '68px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.45)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>

      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        <span style={{ color: '#c9a96e', fontSize: '19px', fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase' }}>Dermiq</span>
        <span style={{ color: 'rgba(201,169,110,0.3)', fontSize: '9px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 500, borderLeft: '1px solid rgba(201,169,110,0.15)', paddingLeft: '12px', display: 'none' }} className="tagline">Glow From Within</span>
      </Link>

      {/* Nav category links — hidden for admin */}
      {!isAdmin && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
          {NAV_LINKS.map(({ label, category }) => (
            <button key={label} onClick={() => handleNavClick(category)}
              style={{ color: 'rgba(250,248,242,0.52)', fontSize: '12px', fontWeight: 500, letterSpacing: '0.06em', background: 'none', border: 'none', cursor: 'pointer', padding: '8px 13px', borderRadius: '10px', transition: 'all 0.2s', whiteSpace: 'nowrap', fontFamily: "'Plus Jakarta Sans',sans-serif" }}
              onMouseEnter={e => { e.currentTarget.style.color = '#c9a96e'; e.currentTarget.style.background = 'rgba(201,169,110,0.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(250,248,242,0.52)'; e.currentTarget.style.background = 'none'; }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Search — hidden for admin */}
      {!isAdmin && (
        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '260px', position: 'relative' }}>
          <input type="text" placeholder="Search products..." value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
            onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
            style={{ width: '100%', background: searchFocused ? 'rgba(201,169,110,0.08)' : 'rgba(255,245,230,0.05)', border: searchFocused ? '1px solid rgba(201,169,110,0.5)' : '1px solid rgba(201,169,110,0.18)', borderRadius: '24px', padding: '8px 38px 8px 16px', fontSize: '12px', color: '#faf8f2', outline: 'none', fontFamily: "'Plus Jakarta Sans',sans-serif", transition: 'all 0.25s' }} />
          <button type="submit" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', color: '#c9a96e', opacity: 0.7, padding: 0 }}>🔍</button>
        </form>
      )}

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {user ? (
          <>
            {isAdmin ? (
              /* Admin: just Admin pill + Logout */
              <>
                <Link to="/admin" style={{ color: '#c9a96e', fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none', background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)', padding: '7px 16px', borderRadius: '24px', whiteSpace: 'nowrap' }}>
                  Admin
                </Link>
                <button onClick={handleLogout} style={{ color: 'rgba(250,248,242,0.4)', fontSize: '11px', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", padding: '7px 8px', whiteSpace: 'nowrap' }}>
                  Logout
                </button>
              </>
            ) : (
              /* Regular user: Profile · Wishlist · Orders · Logout · Cart */
              <>
                <Link to="/profile"
                  style={{ color: 'rgba(250,248,242,0.5)', fontSize: '11px', fontWeight: 500, textDecoration: 'none', padding: '7px 10px', whiteSpace: 'nowrap', borderRadius: '8px', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#c9a96e'; e.currentTarget.style.background = 'rgba(201,169,110,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(250,248,242,0.5)'; e.currentTarget.style.background = 'none'; }}>
                  👤 Profile
                </Link>
                <Link to="/wishlist"
                  style={{ color: 'rgba(250,248,242,0.5)', fontSize: '11px', fontWeight: 500, textDecoration: 'none', padding: '7px 10px', whiteSpace: 'nowrap', borderRadius: '8px', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#c9a96e'; e.currentTarget.style.background = 'rgba(201,169,110,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(250,248,242,0.5)'; e.currentTarget.style.background = 'none'; }}>
                  🤍 Wishlist
                </Link>
                <Link to="/orders"
                  style={{ color: 'rgba(250,248,242,0.5)', fontSize: '11px', fontWeight: 500, textDecoration: 'none', padding: '7px 10px', whiteSpace: 'nowrap', borderRadius: '8px', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#c9a96e'; e.currentTarget.style.background = 'rgba(201,169,110,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(250,248,242,0.5)'; e.currentTarget.style.background = 'none'; }}>
                  📦 Orders
                </Link>
                <button onClick={handleLogout} style={{ color: 'rgba(250,248,242,0.35)', fontSize: '11px', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", padding: '7px 6px', whiteSpace: 'nowrap' }}>
                  Logout
                </button>
                {/* Cart */}
                <Link to="/cart" style={{ position: 'relative', textDecoration: 'none', flexShrink: 0, marginLeft: '4px' }}>
                  <div style={{ width: '40px', height: '40px', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', background: 'rgba(201,169,110,0.06)', cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.5)'; e.currentTarget.style.background = 'rgba(201,169,110,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(201,169,110,0.2)'; e.currentTarget.style.background = 'rgba(201,169,110,0.06)'; }}>
                    🛍
                  </div>
                  {totalItems > 0 && (
                    <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', fontSize: '9px', fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif", borderRadius: '10px', minWidth: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>
                      {totalItems}
                    </span>
                  )}
                </Link>
              </>
            )}
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: 'rgba(250,248,242,0.5)', fontSize: '11px', fontWeight: 500, textDecoration: 'none', padding: '7px 12px', whiteSpace: 'nowrap' }}>Login</Link>
            <Link to="/register" style={{ color: '#1a0a00', background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none', padding: '9px 18px', borderRadius: '24px', boxShadow: '0 4px 16px rgba(201,169,110,0.3)', whiteSpace: 'nowrap' }}>Join</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
