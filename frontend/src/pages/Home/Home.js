import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchProducts, fetchCategories } from '../../utils/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import Spinner from '../../components/Spinner/Spinner';

// ── Animated counter hook ──
function useCounter(target, duration = 1800, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    const isFloat = String(target).includes('.');
    const numeric = parseFloat(String(target).replace(/[^0-9.]/g, ''));
    const suffix = String(target).replace(/[0-9.]/g, '');
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = isFloat
        ? (eased * numeric).toFixed(1)
        : Math.floor(eased * numeric);
      setCount(`${value}${suffix}`);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return count;
}

// ── Stat item with animated counter ──
function StatItem({ value, label, animate }) {
  const display = useCounter(value, 1800, animate);
  return (
    <div>
      <p style={{ fontFamily: "'Fraunces',serif", fontSize: '26px', fontWeight: 700, color: '#c9a96e', marginBottom: '4px', lineHeight: 1 }}>
        {animate ? display : value}
      </p>
      <p style={{ color: 'rgba(250,248,242,0.38)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 500 }}>{label}</p>
    </div>
  );
}

const FEATURES = [
  { icon: '🔬', title: 'Lab Formulated', desc: 'Developed in certified labs with pharmaceutical-grade ingredients.' },
  { icon: '🌿', title: 'Clean Beauty', desc: 'Free from parabens, sulfates & synthetic fragrances.' },
  { icon: '✅', title: 'Clinically Tested', desc: 'Dermatologist-approved, tested for safety and efficacy.' },
  { icon: '📦', title: 'Free Shipping', desc: 'Complimentary delivery on every order, always.' },
  { icon: '↩️', title: '30-Day Returns', desc: 'Full refund within 30 days, no questions asked.' },
  { icon: '💬', title: '24/7 Support', desc: 'Skincare experts available around the clock for you.' },
];

const STATS = [
  { value: '50000+', display: '50K+', label: 'Happy Customers' },
  { value: '98%', display: '98%', label: 'Satisfaction' },
  { value: '12', display: '12', label: 'Expert Formulas' },
  { value: '4.9★', display: '4.9★', label: 'Avg Rating' },
];

const SLIDES = [
  {
    tag: 'New Launch — 2026',
    title: 'Nourish Your Skin,', title2: 'Reveal Your Glow.',
    sub: 'Science-backed luxury formulas crafted for the modern professional. Clinically tested. Dermatologist approved.',
    cta: 'Shop Now', cta2: 'Explore',
    img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=480&h=540&fit=crop',
    model: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=520&h=680&fit=crop',
  },
  {
    tag: 'Best Seller',
    title: 'Hydrating Body Lotion,', title2: 'Softer, Smoother Skin in 7 Days.',
    sub: 'Enriched with Shea Butter & Hyaluronic Acid — the perfect blend for deep hydration and long-lasting glow.',
    cta: 'Shop Serums', cta2: 'See Results',
    img: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=480&h=540&fit=crop',
    model: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=520&h=680&fit=crop',
  },
];

export default function Home() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [slide, setSlide] = useState(0);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef(null);
  const timer = useRef(null);

  // Slide auto-advance
  useEffect(() => {
    timer.current = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 5500);
    return () => clearInterval(timer.current);
  }, []);

  // Stats intersection observer — trigger count when scrolled into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStatsVisible(true); observer.disconnect(); } },
      { threshold: 0.4 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  // Load categories
  useEffect(() => { fetchCategories().then(({ data }) => setCategories(data)); }, []);

  // Handle navbar filter/search from location state
  useEffect(() => {
    if (!location.state) return;
    if (location.state.filterCategory !== undefined) {
      const catName = location.state.filterCategory;
      if (catName === '') { setSelectedCat(''); setSearch(''); }
      else if (categories.length > 0) {
        const match = categories.find(c => c.name === catName);
        if (match) { setSelectedCat(match._id); setSearch(''); }
      }
      setPage(1);
    }
    if (location.state.navSearch !== undefined) {
      setSearch(location.state.navSearch);
      setSelectedCat('');
      setPage(1);
    }
  }, [location.state, categories]);

  // Load products
  useEffect(() => {
    setLoading(true);
    fetchProducts({ search, category: selectedCat, page })
      .then(({ data }) => { setProducts(data.products); setPages(data.pages); })
      .finally(() => setLoading(false));
  }, [search, selectedCat, page]);

  const goSlide = (i) => { clearInterval(timer.current); setSlide(i); };
  const filterByCat = (id) => { setSelectedCat(id); setPage(1); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); };
  const handleSub = (e) => { e.preventDefault(); setSubMsg('Welcome to Dermiq! 🖤'); setEmail(''); setTimeout(() => setSubMsg(''), 4000); };

  const s = SLIDES[slide];

  const globalCss = `
    .btn-gold { background:linear-gradient(135deg,#c9a96e,#e8c98a); color:#1a0a00; border:none; padding:13px 32px; font-family:'Plus Jakarta Sans',sans-serif; font-size:11px; font-weight:800; letter-spacing:0.22em; text-transform:uppercase; cursor:pointer; border-radius:14px; transition:all 0.3s; box-shadow:0 4px 20px rgba(201,169,110,0.35); }
    .btn-gold:hover { transform:translateY(-2px); box-shadow:0 8px 28px rgba(201,169,110,0.5); }
    .btn-ghost { background:transparent; color:#c9a96e; border:1px solid rgba(201,169,110,0.4); padding:13px 32px; font-family:'Plus Jakarta Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:0.22em; text-transform:uppercase; cursor:pointer; border-radius:14px; transition:all 0.3s; }
    .btn-ghost:hover { border-color:#c9a96e; background:rgba(201,169,110,0.08); transform:translateY(-2px); }
    .glass { background:rgba(255,245,230,0.04); border:1px solid rgba(201,169,110,0.14); border-radius:20px; transition:all 0.3s; }
    .glass:hover { background:rgba(255,245,230,0.08); border-color:rgba(201,169,110,0.35); transform:translateY(-5px); box-shadow:0 24px 56px rgba(0,0,0,0.35); }
    .cat-pill { background:rgba(255,245,230,0.05); border:1px solid rgba(201,169,110,0.18); color:rgba(201,169,110,0.7); padding:9px 22px; font-family:'Plus Jakarta Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:0.12em; text-transform:uppercase; cursor:pointer; border-radius:24px; transition:all 0.2s; }
    .cat-pill:hover { background:rgba(201,169,110,0.1); border-color:#c9a96e; color:#c9a96e; }
    .cat-pill.active { background:linear-gradient(135deg,rgba(201,169,110,0.2),rgba(232,201,138,0.1)); border-color:#c9a96e; color:#c9a96e; box-shadow:0 0 16px rgba(201,169,110,0.15); }
    .section-tag { color:#c9a96e; font-size:10px; letter-spacing:0.4em; font-weight:700; text-transform:uppercase; font-family:'Plus Jakarta Sans',sans-serif; margin-bottom:12px; display:block; }
    .section-title { font-family:'Fraunces',serif; font-size:clamp(1.9rem,3.5vw,2.8rem); font-weight:400; color:#faf8f2; line-height:1.2; }
    .section-title strong { font-weight:700; background:linear-gradient(135deg,#c9a96e,#e8c98a); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  `;

  return (
    <div style={{ background: 'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', minHeight: '100vh' }}>
      <style>{globalCss}</style>

      {/* ══ ANNOUNCEMENT BAR ══ */}
      <div style={{ background: 'linear-gradient(90deg,#1a0a00,#2e1408,#1a0a00)', borderBottom: '1px solid rgba(201,169,110,0.12)', padding: '10px 0', textAlign: 'center' }}>
        <p style={{ color: '#c9a96e', fontSize: '11px', letterSpacing: '0.28em', margin: 0, fontWeight: 600, textTransform: 'uppercase' }}>
          ✦ &nbsp; Free Shipping Worldwide &nbsp;·&nbsp; New Arrivals Every Week &nbsp;·&nbsp; Use <strong>DERMIQ10</strong> For 10% Off &nbsp; ✦
        </p>
      </div>

      {/* ══ HERO ══ */}
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '72px 40px 100px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '56px', alignItems: 'center', position: 'relative', minHeight: '90vh' }}>
        <div style={{ position: 'absolute', top: '10%', left: '-5%', width: '440px', height: '440px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,169,110,0.07) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '5%', right: '-5%', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,169,110,0.05) 0%,transparent 70%)', pointerEvents: 'none' }} />

        {/* Text */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(201,169,110,0.08)', border: '1px solid rgba(201,169,110,0.22)', padding: '7px 16px', borderRadius: '24px', marginBottom: '30px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#c9a96e', display: 'inline-block', boxShadow: '0 0 10px #c9a96e' }} />
            <span style={{ color: '#c9a96e', fontSize: '10px', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase' }}>{s.tag}</span>
          </div>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(2.6rem,4.5vw,4.2rem)', fontWeight: 300, lineHeight: 1.1, color: '#faf8f2', marginBottom: '6px' }}>{s.title}</h1>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(2.6rem,4.5vw,4.2rem)', fontWeight: 700, lineHeight: 1.1, marginBottom: '26px', background: 'linear-gradient(135deg,#c9a96e,#e8c98a,#c9a96e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.title2}</h1>
          <p style={{ color: 'rgba(250,248,242,0.48)', fontSize: '15px', lineHeight: 1.8, marginBottom: '40px', maxWidth: '400px' }}>{s.sub}</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '52px' }}>
            <button className="btn-gold" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>{s.cta}</button>
            <button className="btn-ghost" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>{s.cta2}</button>
          </div>
          {/* ── ANIMATED STATS ── */}
          <div ref={statsRef} style={{ display: 'flex', gap: '28px', flexWrap: 'wrap', paddingTop: '30px', borderTop: '1px solid rgba(201,169,110,0.12)' }}>
            {STATS.map(({ value, label }) => (
              <StatItem key={label} value={value} label={label} animate={statsVisible} />
            ))}
          </div>
        </div>

        {/* Image */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ borderRadius: '28px', overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.55)', position: 'relative' }}>
            <img src={s.model} alt="hero" style={{ width: '100%', height: '580px', objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,transparent 55%,rgba(8,3,0,0.65))' }} />
          </div>
          <div style={{ position: 'absolute', bottom: '-18px', left: '-24px', background: 'rgba(20,8,0,0.72)', backdropFilter: 'blur(20px)', border: '1px solid rgba(201,169,110,0.22)', borderRadius: '18px', padding: '16px 20px', display: 'flex', gap: '14px', alignItems: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.4)' }}>
            <img src={s.img} alt="product" style={{ width: '54px', height: '54px', objectFit: 'cover', borderRadius: '12px' }} />
            <div>
              <p style={{ color: '#c9a96e', fontSize: '9px', letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '3px' }}>Featured</p>
              <p style={{ color: '#faf8f2', fontSize: '13px', fontWeight: 700, marginBottom: '2px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Best Seller</p>
              <p style={{ color: 'rgba(201,169,110,0.8)', fontSize: '12px', fontWeight: 600 }}>from $38.00</p>
            </div>
          </div>
          <div style={{ position: 'absolute', top: '24px', right: '24px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {SLIDES.map((_, i) => (
              <button key={i} onClick={() => goSlide(i)} style={{ width: '8px', height: i === slide ? '28px' : '8px', borderRadius: '4px', background: i === slide ? '#c9a96e' : 'rgba(201,169,110,0.25)', border: 'none', cursor: 'pointer', transition: 'all 0.35s' }} />
            ))}
          </div>
        </div>
      </div>

      {/* ══ TRUSTED BY ══ */}
      <div style={{ borderTop: '1px solid rgba(201,169,110,0.08)', borderBottom: '1px solid rgba(201,169,110,0.08)', padding: '22px 0', background: 'rgba(255,245,230,0.02)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '20px', padding: '0 40px' }}>
          <span style={{ color: 'rgba(201,169,110,0.3)', fontSize: '9px', letterSpacing: '0.3em', textTransform: 'uppercase', fontWeight: 700 }}>As Featured In</span>
          {["Vogue Beauty","Harper's Bazaar","Elle","Allure","Forbes Health"].map(b => (
            <span key={b} style={{ color: 'rgba(201,169,110,0.35)', fontSize: '13px', fontWeight: 500, letterSpacing: '0.08em', fontFamily: "'Fraunces',serif", fontStyle: 'italic' }}>{b}</span>
          ))}
        </div>
      </div>

      {/* ══ KEY FEATURES ══ */}
      <div id="features" style={{ maxWidth: '1240px', margin: '0 auto', padding: '100px 40px', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '80px', alignItems: 'start' }}>
        <div style={{ position: 'sticky', top: '88px' }}>
          <span className="section-tag">Why Dermiq</span>
          <h2 className="section-title">Key<br /><strong>Features</strong></h2>
          <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '14px', lineHeight: 1.85, margin: '18px 0 32px' }}>
            Everything we create is rooted in scientific rigour and a commitment to clean, effective skincare.
          </p>
          <button className="btn-gold" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>Explore Products</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          {FEATURES.map(({ icon, title, desc }) => (
            <div key={title} className="glass" style={{ padding: '28px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: 'linear-gradient(135deg,rgba(201,169,110,0.18),rgba(201,169,110,0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', marginBottom: '16px', border: '1px solid rgba(201,169,110,0.18)' }}>{icon}</div>
              <h4 style={{ color: '#faf8f2', fontSize: '14px', fontWeight: 700, marginBottom: '8px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{title}</h4>
              <p style={{ color: 'rgba(250,248,242,0.4)', fontSize: '12px', lineHeight: 1.72 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ══ CATEGORY GRID ══ */}
      <div style={{ background: 'rgba(255,245,230,0.02)', borderTop: '1px solid rgba(201,169,110,0.08)', padding: '80px 40px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="section-tag">Collections</span>
            <h2 className="section-title">Shop By Category</h2>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '36px' }}>
            {[{ _id: '', name: 'All Products' }, ...categories].map(cat => (
              <button key={cat._id} className={`cat-pill ${selectedCat === cat._id ? 'active' : ''}`} onClick={() => filterByCat(cat._id)}>
                {cat.name}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}>
            {[
              { name: 'Serums', img: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=480&h=280&fit=crop' },
              { name: 'Moisturizers', img: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=480&h=280&fit=crop' },
              { name: 'Treatments', img: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=480&h=280&fit=crop' },
            ].map(({ name, img }) => (
              <button key={name} onClick={() => filterByCat(categories.find(c => c.name === name)?._id || '')}
                style={{ position: 'relative', overflow: 'hidden', borderRadius: '20px', border: '1px solid rgba(201,169,110,0.14)', cursor: 'pointer', background: 'none', padding: 0, display: 'block', transition: 'transform 0.3s,box-shadow 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 24px 56px rgba(0,0,0,0.45)'; e.currentTarget.querySelector('img').style.transform = 'scale(1.07)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.querySelector('img').style.transform = 'scale(1)'; }}>
                <img src={img} alt={name} style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block', transition: 'transform 0.5s' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(10,3,0,0.8) 0%,transparent 55%)' }} />
                <div style={{ position: 'absolute', bottom: '20px', left: '20px' }}>
                  <p style={{ color: '#faf8f2', fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{name}</p>
                  <p style={{ color: '#c9a96e', fontSize: '10px', letterSpacing: '0.22em', fontWeight: 700 }}>EXPLORE →</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══ PRODUCTS GRID ══ */}
      <div id="shop" style={{ maxWidth: '1240px', margin: '0 auto', padding: '100px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '36px', borderBottom: '1px solid rgba(201,169,110,0.1)', paddingBottom: '22px' }}>
          <div>
            <span className="section-tag">Our Range</span>
            <h2 className="section-title">{selectedCat ? categories.find(c => c._id === selectedCat)?.name : 'New & Trending'}</h2>
          </div>
        </div>
        {loading ? <Spinner text="Loading products..." /> : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'rgba(201,169,110,0.3)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
            <p style={{ letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: '12px' }}>No products found</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '20px' }}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
        {pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '48px' }}>
            {[...Array(pages)].map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                style={{ width: '42px', height: '42px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', borderRadius: '12px', background: page === i + 1 ? 'linear-gradient(135deg,#c9a96e,#e8c98a)' : 'rgba(255,245,230,0.04)', color: page === i + 1 ? '#1a0a00' : '#c9a96e', border: '1px solid rgba(201,169,110,0.25)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ══ CTA ══ */}
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '100px 40px', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: '500px', height: '500px', borderRadius: '50%', border: '1px solid rgba(201,169,110,0.05)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: '720px', height: '720px', borderRadius: '50%', border: '1px solid rgba(201,169,110,0.03)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <span className="section-tag">Get The App</span>
          <h2 className="section-title" style={{ marginBottom: '14px' }}>Join Our Platform<br /><strong>To Glow.</strong></h2>
          <p style={{ color: 'rgba(250,248,242,0.38)', fontSize: '14px', maxWidth: '400px', margin: '0 auto 40px', lineHeight: 1.8 }}>
            Personalised routines, exclusive app-only deals, and expert consultations at your fingertips.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-gold">🍎 &nbsp; App Store</button>
            <button className="btn-ghost">▶ &nbsp; Google Play</button>
          </div>
        </div>
      </div>

      {/* ══ NEWSLETTER ══ */}
      <div style={{ borderTop: '1px solid rgba(201,169,110,0.1)', padding: '70px 40px', background: 'rgba(255,245,230,0.02)', textAlign: 'center' }}>
        <span className="section-tag">Stay Connected</span>
        <h2 className="section-title" style={{ marginBottom: '12px' }}>Join the Dermiq Community</h2>
        <p style={{ color: 'rgba(250,248,242,0.38)', fontSize: '14px', marginBottom: '32px', maxWidth: '360px', margin: '0 auto 32px', lineHeight: 1.8 }}>
          Early access to launches, exclusive discounts, and expert skincare advice.
        </p>
        {subMsg ? (
          <p style={{ color: '#c9a96e', fontSize: '15px', fontWeight: 600 }}>{subMsg}</p>
        ) : (
          <form onSubmit={handleSub} style={{ display: 'flex', maxWidth: '440px', margin: '0 auto', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(201,169,110,0.25)', boxShadow: '0 0 40px rgba(201,169,110,0.1)' }}>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address"
              style={{ flex: 1, padding: '14px 20px', fontSize: '13px', border: 'none', outline: 'none', background: 'rgba(255,245,230,0.05)', color: '#faf8f2', fontFamily: "'Plus Jakarta Sans',sans-serif" }} />
            <button type="submit" className="btn-gold" style={{ borderRadius: '0', padding: '14px 24px' }}>Subscribe</button>
          </form>
        )}
      </div>
    </div>
  );
}
