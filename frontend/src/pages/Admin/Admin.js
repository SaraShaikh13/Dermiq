import { useEffect, useState } from 'react';
import {
  fetchProducts, deleteProduct, fetchCategories, createProduct, updateProduct, createCategory, deleteCategory,
  fetchAllOrders, updateOrderStatus,
  getAllUsers, getAllReviews, deleteReview,
  getCoupons, createCoupon, deleteCoupon, toggleCoupon,
} from '../../utils/api';
import Spinner from '../../components/Spinner/Spinner';

const STATUS_META = {
  pending:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.3)',  label: 'Pending',    icon: '⏳' },
  processing: { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.3)',  label: 'Processing', icon: '⚙️' },
  shipped:    { color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', border: 'rgba(167,139,250,0.3)', label: 'Shipped',    icon: '🚚' },
  delivered:  { color: '#4ade80', bg: 'rgba(74,222,128,0.12)',  border: 'rgba(74,222,128,0.3)',  label: 'Delivered',  icon: '✅' },
  cancelled:  { color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.3)', label: 'Cancelled',  icon: '✕'  },
};
const ALL_STATUSES = ['pending','processing','shipped','delivered','cancelled'];
const inp = (focused, field) => ({ width: '100%', background: focused === field ? 'rgba(201,169,110,0.06)' : 'rgba(255,245,230,0.03)', border: focused === field ? '1px solid rgba(201,169,110,0.55)' : '1px solid rgba(201,169,110,0.15)', borderRadius: '12px', padding: '11px 16px', fontSize: '13px', color: '#faf8f2', outline: 'none', fontFamily: "'Plus Jakarta Sans',sans-serif", transition: 'all 0.2s' });
const labelSt = { display: 'block', color: 'rgba(201,169,110,0.65)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '7px' };
const card = { background: 'rgba(255,245,230,0.04)', border: '1px solid rgba(201,169,110,0.14)', borderRadius: '18px', padding: '24px' };
const btnGold = { background: 'linear-gradient(135deg,#c9a96e,#e8c98a)', color: '#1a0a00', border: 'none', padding: '10px 22px', borderRadius: '12px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: '0 4px 16px rgba(201,169,110,0.3)', transition: 'all 0.2s' };
const btnGhost = { background: 'transparent', color: '#c9a96e', border: '1px solid rgba(201,169,110,0.3)', padding: '10px 22px', borderRadius: '12px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", transition: 'all 0.2s' };
const btnDanger = { background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)', padding: '5px 14px', borderRadius: '8px', fontSize: '10px', fontWeight: 700, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif" };

export default function Admin() {
  const [tab, setTab]             = useState('dashboard');
  const [products, setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders]       = useState([]);
  const [users, setUsers]         = useState([]);
  const [reviews, setReviews]     = useState([]);
  const [coupons, setCoupons]     = useState([]);
  const [loading, setLoading]     = useState(true);

  // product form
  const [showForm, setShowForm]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm]           = useState({ name:'', description:'', price:'', stock:'', image:'', category:'' });
  const [saving, setSaving]       = useState(false);
  const [focused, setFocused]     = useState('');

  // category
  const [catName, setCatName]     = useState('');

  // orders
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [editOrder, setEditOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('');

  // coupon form
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponForm, setCouponForm] = useState({ code:'', discount:'', maxUses:'100', expiresAt:'' });

  const loadData = async () => {
    setLoading(true);
    const [pRes, cRes, oRes, uRes, rRes, cpRes] = await Promise.all([
      fetchProducts({ limit: 200 }), fetchCategories(), fetchAllOrders(),
      getAllUsers(), getAllReviews(), getCoupons(),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data || []);
    setOrders(oRes.data || []);
    setUsers(uRes.data || []);
    setReviews(rRes.data || []);
    setCoupons(cpRes.data || []);
    setLoading(false);
  };
  useEffect(() => { loadData(); }, []);

  // Product handlers
  const handleDelete = async (id) => { if (!window.confirm('Remove this product?')) return; await deleteProduct(id); loadData(); };
  const openEdit = (p) => { setEditProduct(p); setForm({ name:p.name, description:p.description, price:p.price, stock:p.stock, image:p.image, category:p.category?._id||'' }); setShowForm(true); setTab('products'); };
  const resetForm = () => { setShowForm(false); setEditProduct(null); setForm({ name:'', description:'', price:'', stock:'', image:'', category:'' }); };
  const handleSubmit = async (e) => { e.preventDefault(); setSaving(true); try { editProduct ? await updateProduct(editProduct._id, form) : await createProduct(form); resetForm(); loadData(); } finally { setSaving(false); } };

  // Order handlers
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrder(orderId);
    try { await updateOrderStatus(orderId, newStatus); await loadData(); } finally { setUpdatingOrder(null); }
  };
  const saveEditOrder = async () => { if (!editOrder) return; await handleStatusChange(editOrder._id, editStatus); setEditOrder(null); };

  // Coupon handlers
  const handleCreateCoupon = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await createCoupon({ ...couponForm, code: couponForm.code.toUpperCase() }); setCouponForm({ code:'', discount:'', maxUses:'100', expiresAt:'' }); setShowCouponForm(false); loadData(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to create coupon'); }
    finally { setSaving(false); }
  };

  // Export CSV
  const exportCSV = () => {
    const rows = [['Order ID','Customer','Items','Total','Status','Date']];
    orders.forEach(o => {
      rows.push([o._id.slice(-8).toUpperCase(), o.user?.name||'N/A', o.items?.map(i=>`${i.name}x${i.quantity}`).join(';'), `$${o.totalPrice?.toFixed(2)}`, o.status, new Date(o.createdAt).toLocaleDateString()]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'dermiq-orders.csv'; a.click();
  };

  // Stats
  const stats = {
    totalOrders: orders.length,
    pending:     orders.filter(o => o.status==='pending').length,
    processing:  orders.filter(o => o.status==='processing').length,
    shipped:     orders.filter(o => o.status==='shipped').length,
    delivered:   orders.filter(o => o.status==='delivered').length,
    cancelled:   orders.filter(o => o.status==='cancelled').length,
    revenue:     orders.filter(o => o.status!=='cancelled').reduce((s,o) => s+o.totalPrice, 0),
    totalProducts: products.length,
    lowStock:    products.filter(p => p.stock<=5 && p.stock>0).length,
    outOfStock:  products.filter(p => p.stock===0).length,
    totalUsers:  users.length,
    totalReviews: reviews.length,
  };

  // Monthly revenue for chart
  const monthlyRevenue = () => {
    const map = {};
    orders.filter(o => o.status!=='cancelled').forEach(o => {
      const month = new Date(o.createdAt).toLocaleDateString('en-US',{month:'short',year:'2-digit'});
      map[month] = (map[month]||0) + o.totalPrice;
    });
    return Object.entries(map).slice(-6);
  };
  const revenueData = monthlyRevenue();
  const maxRevenue  = Math.max(...revenueData.map(([,v]) => v), 1);

  const filteredOrders = orders
    .filter(o => orderFilter==='all' || o.status===orderFilter)
    .filter(o => !orderSearch || o._id.toLowerCase().includes(orderSearch.toLowerCase()) || o.user?.name?.toLowerCase().includes(orderSearch.toLowerCase()) || o.shippingAddress?.city?.toLowerCase().includes(orderSearch.toLowerCase()));

  const TABS = ['dashboard','orders','products','customers','reviews','coupons','categories'];

  if (loading) return <Spinner text="Loading admin panel..." />;

  return (
    <div style={{ minHeight:'100vh', background:'radial-gradient(ellipse at 20% 0%,#2a1005 0%,#150700 35%,#0a0300 100%)', fontFamily:"'Plus Jakarta Sans',sans-serif", padding:'40px 32px 80px' }}>
      <div style={{ maxWidth:'1240px', margin:'0 auto' }}>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'40px', flexWrap:'wrap', gap:'16px' }}>
          <div>
            <span style={{ color:'#c9a96e', fontSize:'10px', fontWeight:700, letterSpacing:'0.4em', textTransform:'uppercase', display:'block', marginBottom:'8px' }}>Management Console</span>
            <h1 style={{ fontFamily:"'Fraunces',serif", fontSize:'2.4rem', fontWeight:400, color:'#faf8f2', lineHeight:1.1 }}>
              Admin <strong style={{ fontWeight:700, background:'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Portal</strong>
            </h1>
          </div>
          <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
            {[
              { label:'Revenue',   val:`$${stats.revenue.toFixed(0)}`,  color:'#c9a96e' },
              { label:'Orders',    val:stats.totalOrders,                color:'#faf8f2' },
              { label:'Pending',   val:stats.pending,                    color:'#f59e0b' },
              { label:'Customers', val:stats.totalUsers,                 color:'#a78bfa' },
              { label:'Reviews',   val:stats.totalReviews,               color:'#60a5fa' },
            ].map(({ label, val, color }) => (
              <div key={label} style={{ ...card, padding:'14px 20px', textAlign:'center', minWidth:'85px' }}>
                <p style={{ fontFamily:"'Fraunces',serif", fontSize:'20px', fontWeight:700, color, lineHeight:1 }}>{val}</p>
                <p style={{ color:'rgba(250,248,242,0.35)', fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase', marginTop:'4px' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:'2px', marginBottom:'32px', borderBottom:'1px solid rgba(201,169,110,0.1)', overflowX:'auto', paddingBottom:'0' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding:'10px 18px', fontSize:'10px', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', background:'none', border:'none', cursor:'pointer', fontFamily:"'Plus Jakarta Sans',sans-serif", borderBottom:tab===t?'2px solid #c9a96e':'2px solid transparent', color:tab===t?'#c9a96e':'rgba(250,248,242,0.4)', marginBottom:'-1px', transition:'all 0.2s', whiteSpace:'nowrap' }}>
              {t==='dashboard'?'📊 Dashboard':t==='orders'?`📦 Orders${stats.pending>0?` (${stats.pending})`:''}`:t==='products'?'🧴 Products':t==='customers'?`👥 Customers (${stats.totalUsers})`:t==='reviews'?`⭐ Reviews (${stats.totalReviews})`:t==='coupons'?`🎟 Coupons`:'🗂 Categories'}
            </button>
          ))}
        </div>

        {/* ══ DASHBOARD ══ */}
        {tab==='dashboard' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'24px' }}>

            {/* Order status clickable cards */}
            <div>
              <p style={{ color:'rgba(201,169,110,0.6)', fontSize:'10px', fontWeight:700, letterSpacing:'0.3em', textTransform:'uppercase', marginBottom:'14px' }}>Order Overview — click to filter</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))', gap:'12px' }}>
                {[
                  { label:'Total Orders', val:stats.totalOrders, color:'#faf8f2', icon:'📋', filter:'all' },
                  { label:'Pending',      val:stats.pending,     color:'#f59e0b', icon:'⏳', filter:'pending' },
                  { label:'Processing',   val:stats.processing,  color:'#60a5fa', icon:'⚙️', filter:'processing' },
                  { label:'Shipped',      val:stats.shipped,     color:'#a78bfa', icon:'🚚', filter:'shipped' },
                  { label:'Delivered',    val:stats.delivered,   color:'#4ade80', icon:'✅', filter:'delivered' },
                  { label:'Cancelled',    val:stats.cancelled,   color:'#f87171', icon:'✕',  filter:'cancelled' },
                ].map(({ label, val, color, icon, filter }) => (
                  <div key={label} onClick={() => { setOrderFilter(filter); setTab('orders'); }}
                    style={{ ...card, cursor:'pointer', transition:'all 0.25s', position:'relative', overflow:'hidden' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(201,169,110,0.4)'; e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(0,0,0,0.3)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(201,169,110,0.14)'; e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
                    <div style={{ fontSize:'22px', marginBottom:'10px' }}>{icon}</div>
                    <p style={{ fontFamily:"'Fraunces',serif", fontSize:'30px', fontWeight:700, color, lineHeight:1, marginBottom:'6px' }}>{val}</p>
                    <p style={{ color:'rgba(250,248,242,0.4)', fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase' }}>{label}</p>
                    <div style={{ position:'absolute', bottom:'10px', right:'12px', color:'rgba(201,169,110,0.3)', fontSize:'10px', fontWeight:700 }}>View →</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue chart + inventory */}
            <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:'16px' }}>
              {/* Revenue bar chart */}
              <div style={card}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
                  <p style={{ color:'rgba(201,169,110,0.6)', fontSize:'10px', fontWeight:700, letterSpacing:'0.3em', textTransform:'uppercase' }}>💰 Revenue by Month</p>
                  <button onClick={exportCSV} style={{ ...btnGhost, padding:'6px 16px', fontSize:'9px' }}>📥 Export CSV</button>
                </div>
                {revenueData.length === 0
                  ? <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'13px' }}>No revenue data yet</p>
                  : <div style={{ display:'flex', alignItems:'flex-end', gap:'10px', height:'140px' }}>
                    {revenueData.map(([month, val]) => (
                      <div key={month} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'6px', height:'100%', justifyContent:'flex-end' }}>
                        <span style={{ color:'#c9a96e', fontSize:'10px', fontWeight:700 }}>${val.toFixed(0)}</span>
                        <div style={{ width:'100%', borderRadius:'6px 6px 0 0', background:'linear-gradient(180deg,#c9a96e,#e8c98a)', height:`${(val/maxRevenue)*100}%`, minHeight:'4px', transition:'height 0.5s' }} />
                        <span style={{ color:'rgba(250,248,242,0.3)', fontSize:'10px', textAlign:'center' }}>{month}</span>
                      </div>
                    ))}
                  </div>
                }
                <div style={{ marginTop:'16px', paddingTop:'14px', borderTop:'1px solid rgba(201,169,110,0.1)', display:'flex', gap:'24px' }}>
                  <div>
                    <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase', marginBottom:'3px' }}>Total Revenue</p>
                    <p style={{ fontFamily:"'Fraunces',serif", fontSize:'22px', fontWeight:700, background:'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>${stats.revenue.toFixed(2)}</p>
                  </div>
                  <div>
                    <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase', marginBottom:'3px' }}>Avg Order</p>
                    <p style={{ fontFamily:"'Fraunces',serif", fontSize:'22px', fontWeight:700, color:'#faf8f2' }}>${stats.delivered > 0 ? (stats.revenue/stats.delivered).toFixed(2) : '0.00'}</p>
                  </div>
                </div>
              </div>

              {/* Inventory alerts */}
              <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
                <div style={{ ...card, flex:1 }}>
                  <p style={{ color:'rgba(201,169,110,0.6)', fontSize:'10px', fontWeight:700, letterSpacing:'0.3em', textTransform:'uppercase', marginBottom:'14px' }}>⚠️ Low Stock ({stats.lowStock})</p>
                  {products.filter(p => p.stock<=5 && p.stock>0).length===0
                    ? <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'13px' }}>All stocked 🎉</p>
                    : products.filter(p => p.stock<=5 && p.stock>0).map(p => (
                      <div key={p._id} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid rgba(201,169,110,0.06)' }}>
                        <span style={{ color:'#faf8f2', fontSize:'12px' }}>{p.name}</span>
                        <span style={{ color:'#f59e0b', fontSize:'11px', fontWeight:700 }}>{p.stock} left</span>
                      </div>
                    ))
                  }
                </div>
                <div style={{ ...card, flex:1 }}>
                  <p style={{ color:'rgba(201,169,110,0.6)', fontSize:'10px', fontWeight:700, letterSpacing:'0.3em', textTransform:'uppercase', marginBottom:'14px' }}>🚫 Out of Stock ({stats.outOfStock})</p>
                  {products.filter(p => p.stock===0).length===0
                    ? <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'13px' }}>None 🎉</p>
                    : products.filter(p => p.stock===0).map(p => (
                      <div key={p._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderBottom:'1px solid rgba(201,169,110,0.06)' }}>
                        <span style={{ color:'#faf8f2', fontSize:'12px' }}>{p.name}</span>
                        <button onClick={() => openEdit(p)} style={{ ...btnGhost, padding:'3px 10px', fontSize:'9px' }}>Restock</button>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>

            {/* Recent orders */}
            <div style={card}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
                <p style={{ color:'rgba(201,169,110,0.6)', fontSize:'10px', fontWeight:700, letterSpacing:'0.3em', textTransform:'uppercase' }}>Recent Orders</p>
                <button onClick={() => setTab('orders')} style={{ ...btnGhost, padding:'6px 16px', fontSize:'9px' }}>View All →</button>
              </div>
              {orders.slice(0,5).map(order => {
                const st = STATUS_META[order.status]||STATUS_META.pending;
                return (
                  <div key={order._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'11px 0', borderBottom:'1px solid rgba(201,169,110,0.06)', flexWrap:'wrap', gap:'8px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                      <span style={{ color:'#c9a96e', fontSize:'12px', fontWeight:700 }}>#{order._id.slice(-8).toUpperCase()}</span>
                      {order.user?.name && <span style={{ color:'rgba(250,248,242,0.35)', fontSize:'12px' }}>{order.user.name}</span>}
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                      <span style={{ background:st.bg, color:st.color, border:`1px solid ${st.border}`, fontSize:'9px', fontWeight:800, letterSpacing:'0.15em', textTransform:'uppercase', padding:'4px 10px', borderRadius:'14px' }}>{st.icon} {st.label}</span>
                      <span style={{ color:'#faf8f2', fontSize:'13px', fontWeight:700 }}>${order.totalPrice?.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ ORDERS ══ */}
        {tab==='orders' && (
          <div>
            <div style={{ display:'flex', gap:'12px', marginBottom:'16px', flexWrap:'wrap', alignItems:'center' }}>
              <input type="text" placeholder="Search by order ID, customer, or city..." value={orderSearch} onChange={e => setOrderSearch(e.target.value)}
                style={{ ...inp(focused,'osearch'), maxWidth:'320px', flex:1 }} onFocus={() => setFocused('osearch')} onBlur={() => setFocused('')} />
              <button onClick={exportCSV} style={{ ...btnGhost, padding:'9px 18px', fontSize:'10px' }}>📥 Export CSV</button>
            </div>
            <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'20px' }}>
              {['all',...ALL_STATUSES].map(f => {
                const count = f==='all'?orders.length:orders.filter(o=>o.status===f).length;
                const active = orderFilter===f;
                return (
                  <button key={f} onClick={() => setOrderFilter(f)} style={{ padding:'8px 16px', borderRadius:'20px', fontSize:'11px', fontWeight:700, letterSpacing:'0.1em', textTransform:'capitalize', cursor:'pointer', border:active?`1px solid ${f==='all'?'#c9a96e':STATUS_META[f]?.color}`:'1px solid rgba(201,169,110,0.15)', background:active?(f==='all'?'rgba(201,169,110,0.15)':STATUS_META[f]?.bg):'rgba(255,245,230,0.03)', color:active?(f==='all'?'#c9a96e':STATUS_META[f]?.color):'rgba(250,248,242,0.4)', fontFamily:"'Plus Jakarta Sans',sans-serif", transition:'all 0.2s' }}>
                    {f==='all'?'📋 All':`${STATUS_META[f]?.icon} ${STATUS_META[f]?.label}`} ({count})
                  </button>
                );
              })}
            </div>
            <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'12px', marginBottom:'14px' }}>{filteredOrders.length} order{filteredOrders.length!==1?'s':''} shown</p>
            {filteredOrders.length===0
              ? <div style={{ ...card, textAlign:'center', padding:'60px' }}><div style={{ fontSize:'48px', marginBottom:'16px' }}>📭</div><p style={{ color:'rgba(250,248,242,0.35)', fontSize:'14px' }}>No orders match this filter</p></div>
              : <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
                {filteredOrders.map(order => {
                  const st = STATUS_META[order.status]||STATUS_META.pending;
                  const isUpdating = updatingOrder===order._id;
                  return (
                    <div key={order._id} style={{ ...card, padding:0, overflow:'hidden', transition:'border-color 0.2s,box-shadow 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(201,169,110,0.3)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(0,0,0,0.3)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(201,169,110,0.14)'; e.currentTarget.style.boxShadow='none'; }}>
                      <div style={{ padding:'15px 22px', borderBottom:'1px solid rgba(201,169,110,0.08)', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'10px', background:'rgba(255,245,230,0.02)' }}>
                        <div>
                          <p style={{ color:'#faf8f2', fontSize:'13px', fontWeight:700, marginBottom:'2px' }}>
                            Order <span style={{ color:'#c9a96e' }}>#{order._id.slice(-8).toUpperCase()}</span>
                            {order.user?.name && <span style={{ color:'rgba(250,248,242,0.4)', fontWeight:400, fontSize:'12px' }}> · {order.user.name}</span>}
                          </p>
                          <p style={{ color:'rgba(250,248,242,0.3)', fontSize:'11px' }}>{new Date(order.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})}{order.shippingAddress?.city && ` · 📍 ${order.shippingAddress.city}, ${order.shippingAddress.country}`}</p>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap' }}>
                          <span style={{ background:st.bg, color:st.color, border:`1px solid ${st.border}`, fontSize:'10px', fontWeight:800, letterSpacing:'0.15em', textTransform:'uppercase', padding:'6px 12px', borderRadius:'14px' }}>{st.icon} {st.label}</span>
                          <select value={order.status} disabled={isUpdating||order.status==='cancelled'} onChange={e => handleStatusChange(order._id, e.target.value)}
                            style={{ background:'rgba(255,245,230,0.06)', border:'1px solid rgba(201,169,110,0.25)', borderRadius:'10px', padding:'7px 12px', fontSize:'11px', color:'#c9a96e', fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, cursor:'pointer', outline:'none', opacity:isUpdating?0.5:1 }}>
                            {ALL_STATUSES.map(s => <option key={s} value={s} style={{ background:'#1a0a00', color:'#faf8f2' }}>{STATUS_META[s].icon} {STATUS_META[s].label}</option>)}
                          </select>
                          {isUpdating && <span style={{ color:'#c9a96e', fontSize:'11px' }}>Saving...</span>}
                        </div>
                      </div>
                      <div style={{ padding:'12px 22px', borderBottom:'1px solid rgba(201,169,110,0.06)' }}>
                        {order.items?.map((item,i) => (
                          <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'5px 0' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                              <div style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#c9a96e', flexShrink:0 }} />
                              <span style={{ color:'rgba(250,248,242,0.7)', fontSize:'13px' }}>{item.name}</span>
                              <span style={{ background:'rgba(201,169,110,0.08)', color:'rgba(201,169,110,0.6)', fontSize:'10px', fontWeight:700, padding:'2px 8px', borderRadius:'8px' }}>×{item.quantity}</span>
                            </div>
                            <span style={{ color:'#faf8f2', fontSize:'13px', fontWeight:700 }}>${(item.price*item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ padding:'11px 22px', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'10px' }}>
                        <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                          <button onClick={() => { setEditOrder(order); setEditStatus(order.status); }} style={{ background:'rgba(96,165,250,0.1)', color:'#60a5fa', border:'1px solid rgba(96,165,250,0.25)', padding:'7px 14px', borderRadius:'10px', fontSize:'10px', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>✏️ Edit</button>
                          {order.status==='pending' && <button onClick={() => handleStatusChange(order._id,'processing')} style={{ background:'rgba(96,165,250,0.1)', color:'#60a5fa', border:'1px solid rgba(96,165,250,0.25)', padding:'7px 14px', borderRadius:'10px', fontSize:'10px', fontWeight:700, cursor:'pointer', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>⚙️ Process</button>}
                          {order.status==='processing' && <button onClick={() => handleStatusChange(order._id,'shipped')} style={{ background:'rgba(167,139,250,0.1)', color:'#a78bfa', border:'1px solid rgba(167,139,250,0.25)', padding:'7px 14px', borderRadius:'10px', fontSize:'10px', fontWeight:700, cursor:'pointer', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>🚚 Ship</button>}
                          {order.status==='shipped' && <button onClick={() => handleStatusChange(order._id,'delivered')} style={{ background:'rgba(74,222,128,0.1)', color:'#4ade80', border:'1px solid rgba(74,222,128,0.25)', padding:'7px 14px', borderRadius:'10px', fontSize:'10px', fontWeight:700, cursor:'pointer', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>✅ Deliver</button>}
                          {order.status!=='cancelled'&&order.status!=='delivered' && <button onClick={() => { if(window.confirm('Cancel this order?')) handleStatusChange(order._id,'cancelled'); }} style={{ ...btnDanger, padding:'7px 14px', borderRadius:'10px', letterSpacing:'0.1em', textTransform:'uppercase' }}>✕ Cancel</button>}
                        </div>
                        <div style={{ textAlign:'right' }}>
                          <p style={{ color:'rgba(201,169,110,0.5)', fontSize:'9px', fontWeight:700, letterSpacing:'0.2em', textTransform:'uppercase', marginBottom:'2px' }}>Total</p>
                          <p style={{ fontSize:'18px', fontWeight:800, background:'linear-gradient(135deg,#c9a96e,#e8c98a)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>${order.totalPrice?.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            }
          </div>
        )}

        {/* ══ PRODUCTS ══ */}
        {tab==='products' && (
          <>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
              <p style={{ color:'rgba(250,248,242,0.35)', fontSize:'13px' }}>{products.length} products listed</p>
              <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={btnGold}>{showForm?'Close Form':'+ Add Product'}</button>
            </div>
            {showForm && (
              <form onSubmit={handleSubmit} style={{ ...card, marginBottom:'24px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
                <div style={{ gridColumn:'span 2' }}><h3 style={{ fontFamily:"'Fraunces',serif", color:'#faf8f2', fontSize:'18px', fontWeight:600 }}>{editProduct?'Edit Product':'New Product'}</h3></div>
                {[{key:'name',label:'Product Name',type:'text',span:2},{key:'price',label:'Price (USD)',type:'number'},{key:'stock',label:'Stock Qty',type:'number'},{key:'image',label:'Image URL',type:'text',span:2}].map(({key,label,type,span}) => (
                  <div key={key} style={{ gridColumn:span?`span ${span}`:'span 1' }}>
                    <label style={labelSt}>{label}</label>
                    <input type={type} required value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})} onFocus={() => setFocused(key)} onBlur={() => setFocused('')} style={inp(focused,key)} />
                  </div>
                ))}
                <div>
                  <label style={labelSt}>Category</label>
                  <select required value={form.category} onChange={e => setForm({...form,category:e.target.value})} style={{...inp(focused,'cat'),appearance:'none'}}>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c._id} value={c._id} style={{ background:'#1a0a00' }}>{c.name}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn:'span 2' }}>
                  <label style={labelSt}>Description</label>
                  <textarea required value={form.description} onChange={e => setForm({...form,description:e.target.value})} rows={3} style={{...inp(focused,'desc'),resize:'none'}} />
                </div>
                <div style={{ gridColumn:'span 2', display:'flex', gap:'10px' }}>
                  <button type="submit" disabled={saving} style={{...btnGold,opacity:saving?0.6:1}}>{saving?'Saving...':'Save Product'}</button>
                  <button type="button" onClick={resetForm} style={btnGhost}>Cancel</button>
                </div>
              </form>
            )}
            <div style={{...card,padding:0,overflow:'hidden'}}>
              <div style={{overflowX:'auto'}}>
                <table style={{width:'100%',borderCollapse:'collapse',fontSize:'13px'}}>
                  <thead>
                    <tr style={{borderBottom:'1px solid rgba(201,169,110,0.12)'}}>
                      {['','Product','Category','Price','Stock','Actions'].map(h => <th key={h} style={{padding:'14px 18px',textAlign:'left',color:'rgba(201,169,110,0.6)',fontSize:'9px',fontWeight:700,letterSpacing:'0.25em',textTransform:'uppercase'}}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p._id} style={{borderBottom:'1px solid rgba(201,169,110,0.06)',transition:'background 0.2s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(201,169,110,0.04)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                        <td style={{padding:'12px 18px'}}><img src={p.image} alt={p.name} style={{width:'44px',height:'44px',objectFit:'cover',borderRadius:'10px',border:'1px solid rgba(201,169,110,0.15)'}}/></td>
                        <td style={{padding:'12px 18px',color:'#faf8f2',fontWeight:600}}>{p.name}</td>
                        <td style={{padding:'12px 18px',color:'rgba(201,169,110,0.6)',fontSize:'10px',letterSpacing:'0.12em',textTransform:'uppercase'}}>{p.category?.name}</td>
                        <td style={{padding:'12px 18px',fontWeight:800,background:'linear-gradient(135deg,#c9a96e,#e8c98a)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>${p.price}</td>
                        <td style={{padding:'12px 18px'}}>
                          <span style={{background:p.stock===0?'rgba(248,113,113,0.12)':p.stock<=5?'rgba(245,158,11,0.12)':'rgba(74,222,128,0.12)',color:p.stock===0?'#f87171':p.stock<=5?'#f59e0b':'#4ade80',border:`1px solid ${p.stock===0?'rgba(248,113,113,0.3)':p.stock<=5?'rgba(245,158,11,0.3)':'rgba(74,222,128,0.3)'}`,fontSize:'10px',fontWeight:700,padding:'3px 10px',borderRadius:'10px'}}>
                            {p.stock===0?'Out of Stock':p.stock<=5?`Low: ${p.stock}`:p.stock}
                          </span>
                        </td>
                        <td style={{padding:'12px 18px'}}>
                          <div style={{display:'flex',gap:'8px'}}>
                            <button onClick={() => openEdit(p)} style={{background:'rgba(96,165,250,0.1)',color:'#60a5fa',border:'1px solid rgba(96,165,250,0.25)',padding:'5px 14px',borderRadius:'8px',fontSize:'10px',fontWeight:700,cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Edit</button>
                            <button onClick={() => handleDelete(p._id)} style={btnDanger}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products.length===0 && <div style={{textAlign:'center',padding:'60px',color:'rgba(250,248,242,0.25)',fontSize:'13px'}}>No products yet.</div>}
              </div>
            </div>
          </>
        )}

        {/* ══ CUSTOMERS ══ */}
        {tab==='customers' && (
          <div>
            <p style={{ color:'rgba(250,248,242,0.35)', fontSize:'13px', marginBottom:'20px' }}>{users.length} registered customers</p>
            <div style={{...card,padding:0,overflow:'hidden'}}>
              <div style={{overflowX:'auto'}}>
                <table style={{width:'100%',borderCollapse:'collapse',fontSize:'13px'}}>
                  <thead>
                    <tr style={{borderBottom:'1px solid rgba(201,169,110,0.12)'}}>
                      {['Customer','Email','Orders','Total Spent','Points','Joined'].map(h => <th key={h} style={{padding:'14px 18px',textAlign:'left',color:'rgba(201,169,110,0.6)',fontSize:'9px',fontWeight:700,letterSpacing:'0.25em',textTransform:'uppercase'}}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} style={{borderBottom:'1px solid rgba(201,169,110,0.06)',transition:'background 0.2s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(201,169,110,0.04)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                        <td style={{padding:'14px 18px'}}>
                          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                            <div style={{width:'36px',height:'36px',borderRadius:'50%',background:'linear-gradient(135deg,#c9a96e,#e8c98a)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',fontWeight:800,color:'#1a0a00',flexShrink:0}}>
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <span style={{color:'#faf8f2',fontWeight:600}}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{padding:'14px 18px',color:'rgba(250,248,242,0.5)',fontSize:'12px'}}>{u.email}</td>
                        <td style={{padding:'14px 18px'}}><span style={{background:'rgba(201,169,110,0.1)',color:'#c9a96e',fontSize:'11px',fontWeight:700,padding:'4px 10px',borderRadius:'10px'}}>{u.orderCount||0}</span></td>
                        <td style={{padding:'14px 18px',fontWeight:700,background:'linear-gradient(135deg,#c9a96e,#e8c98a)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>${(u.totalSpent||0).toFixed(2)}</td>
                        <td style={{padding:'14px 18px',color:'#a78bfa',fontWeight:700}}>{u.loyaltyPoints||0} pts</td>
                        <td style={{padding:'14px 18px',color:'rgba(250,248,242,0.35)',fontSize:'12px'}}>{new Date(u.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length===0 && <div style={{textAlign:'center',padding:'60px',color:'rgba(250,248,242,0.25)',fontSize:'13px'}}>No customers yet.</div>}
              </div>
            </div>
          </div>
        )}

        {/* ══ REVIEWS ══ */}
        {tab==='reviews' && (
          <div>
            <p style={{ color:'rgba(250,248,242,0.35)', fontSize:'13px', marginBottom:'20px' }}>{reviews.length} total reviews</p>
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              {reviews.length===0
                ? <div style={{...card,textAlign:'center',padding:'60px'}}><div style={{fontSize:'48px',marginBottom:'16px'}}>⭐</div><p style={{color:'rgba(250,248,242,0.35)'}}>No reviews yet</p></div>
                : reviews.map(r => (
                  <div key={r._id} style={{...card,padding:0,overflow:'hidden'}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(201,169,110,0.3)';e.currentTarget.style.boxShadow='0 12px 32px rgba(0,0,0,0.25)';}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(201,169,110,0.14)';e.currentTarget.style.boxShadow='none';}}>
                    <div style={{padding:'14px 20px',borderBottom:'1px solid rgba(201,169,110,0.07)',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'10px',background:'rgba(255,245,230,0.02)'}}>
                      <div style={{display:'flex',alignItems:'center',gap:'14px'}}>
                        <div style={{width:'34px',height:'34px',borderRadius:'50%',background:'linear-gradient(135deg,#c9a96e,#e8c98a)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'13px',fontWeight:800,color:'#1a0a00'}}>
                          {r.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p style={{color:'#faf8f2',fontSize:'13px',fontWeight:700,marginBottom:'2px'}}>{r.name}</p>
                          <p style={{color:'rgba(250,248,242,0.35)',fontSize:'11px'}}>on <span style={{color:'#c9a96e'}}>{r.product?.name}</span></p>
                        </div>
                      </div>
                      <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                        <div style={{display:'flex',gap:'2px'}}>
                          {[1,2,3,4,5].map(i => <span key={i} style={{color:i<=r.rating?'#c9a96e':'rgba(201,169,110,0.2)',fontSize:'14px'}}>★</span>)}
                        </div>
                        <span style={{color:'rgba(250,248,242,0.3)',fontSize:'11px'}}>{new Date(r.createdAt).toLocaleDateString()}</span>
                        <button onClick={async () => { if(window.confirm('Delete this review?')) { await deleteReview(r.product?._id,r._id); loadData(); } }} style={btnDanger}>Delete</button>
                      </div>
                    </div>
                    <div style={{padding:'14px 20px'}}>
                      <p style={{color:'rgba(250,248,242,0.6)',fontSize:'13px',lineHeight:1.7}}>{r.comment}</p>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ══ COUPONS ══ */}
        {tab==='coupons' && (
          <div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'20px'}}>
              <p style={{color:'rgba(250,248,242,0.35)',fontSize:'13px'}}>{coupons.length} coupons created</p>
              <button onClick={() => setShowCouponForm(!showCouponForm)} style={btnGold}>{showCouponForm?'Close':'+ New Coupon'}</button>
            </div>
            {showCouponForm && (
              <form onSubmit={handleCreateCoupon} style={{...card,marginBottom:'24px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:'16px'}}>
                <div style={{gridColumn:'span 2'}}><h3 style={{fontFamily:"'Fraunces',serif",color:'#faf8f2',fontSize:'18px',fontWeight:600}}>Create Coupon</h3></div>
                {[{key:'code',label:'Coupon Code',type:'text',ph:'e.g. DERMIQ20'},{key:'discount',label:'Discount %',type:'number',ph:'e.g. 20'},{key:'maxUses',label:'Max Uses',type:'number',ph:'100'},{key:'expiresAt',label:'Expires At (optional)',type:'date',ph:''}].map(({key,label,type,ph}) => (
                  <div key={key}>
                    <label style={labelSt}>{label}</label>
                    <input type={type} value={couponForm[key]} onChange={e => setCouponForm({...couponForm,[key]:e.target.value})} placeholder={ph} onFocus={()=>setFocused(key)} onBlur={()=>setFocused('')} style={inp(focused,key)} required={key!=='expiresAt'} />
                  </div>
                ))}
                <div style={{gridColumn:'span 2',display:'flex',gap:'10px'}}>
                  <button type="submit" disabled={saving} style={{...btnGold,opacity:saving?0.6:1}}>{saving?'Creating...':'Create Coupon'}</button>
                  <button type="button" onClick={() => setShowCouponForm(false)} style={btnGhost}>Cancel</button>
                </div>
              </form>
            )}
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:'14px'}}>
              {coupons.length===0
                ? <div style={{...card,textAlign:'center',padding:'60px',gridColumn:'1/-1'}}><div style={{fontSize:'48px',marginBottom:'16px'}}>🎟</div><p style={{color:'rgba(250,248,242,0.35)'}}>No coupons yet. Create one!</p></div>
                : coupons.map(c => (
                  <div key={c._id} style={{...card,opacity:c.active?1:0.55,transition:'all 0.3s'}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(201,169,110,0.4)';e.currentTarget.style.transform='translateY(-3px)';}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(201,169,110,0.14)';e.currentTarget.style.transform='none';}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'14px'}}>
                      <div>
                        <p style={{color:'#c9a96e',fontSize:'18px',fontWeight:800,letterSpacing:'0.15em',fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{c.code}</p>
                        <p style={{color:'rgba(250,248,242,0.4)',fontSize:'11px',marginTop:'2px'}}>{c.discount}% off</p>
                      </div>
                      <span style={{background:c.active?'rgba(74,222,128,0.12)':'rgba(248,113,113,0.12)',color:c.active?'#4ade80':'#f87171',fontSize:'9px',fontWeight:800,letterSpacing:'0.2em',textTransform:'uppercase',padding:'4px 10px',borderRadius:'12px',border:`1px solid ${c.active?'rgba(74,222,128,0.3)':'rgba(248,113,113,0.3)'}`}}>
                        {c.active?'Active':'Paused'}
                      </span>
                    </div>
                    <div style={{display:'flex',gap:'16px',marginBottom:'16px'}}>
                      <div><p style={{color:'rgba(250,248,242,0.3)',fontSize:'9px',letterSpacing:'0.2em',textTransform:'uppercase',marginBottom:'2px'}}>Used</p><p style={{color:'#faf8f2',fontWeight:700}}>{c.usedCount} / {c.maxUses}</p></div>
                      {c.expiresAt && <div><p style={{color:'rgba(250,248,242,0.3)',fontSize:'9px',letterSpacing:'0.2em',textTransform:'uppercase',marginBottom:'2px'}}>Expires</p><p style={{color:'#faf8f2',fontWeight:700}}>{new Date(c.expiresAt).toLocaleDateString()}</p></div>}
                    </div>
                    {/* Usage bar */}
                    <div style={{background:'rgba(255,245,230,0.05)',borderRadius:'4px',height:'4px',marginBottom:'14px',overflow:'hidden'}}>
                      <div style={{height:'100%',borderRadius:'4px',background:'linear-gradient(90deg,#c9a96e,#e8c98a)',width:`${Math.min((c.usedCount/c.maxUses)*100,100)}%`,transition:'width 0.5s'}} />
                    </div>
                    <div style={{display:'flex',gap:'8px'}}>
                      <button onClick={async () => { await toggleCoupon(c._id); loadData(); }} style={{flex:1,background:c.active?'rgba(248,113,113,0.1)':'rgba(74,222,128,0.1)',color:c.active?'#f87171':'#4ade80',border:`1px solid ${c.active?'rgba(248,113,113,0.3)':'rgba(74,222,128,0.3)'}`,padding:'7px',borderRadius:'8px',fontSize:'10px',fontWeight:700,cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
                        {c.active?'Pause':'Activate'}
                      </button>
                      <button onClick={async () => { if(window.confirm('Delete this coupon?')) { await deleteCoupon(c._id); loadData(); } }} style={{...btnDanger,padding:'7px 14px'}}>Delete</button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ══ CATEGORIES ══ */}
        {tab==='categories' && (
          <>
            <form onSubmit={async e => { e.preventDefault(); await createCategory({name:catName}); setCatName(''); loadData(); }} style={{display:'flex',gap:'10px',marginBottom:'24px'}}>
              <input value={catName} onChange={e => setCatName(e.target.value)} placeholder="e.g. Body Care" required style={{...inp(focused,'catAdd'),flex:1,maxWidth:'280px'}} onFocus={()=>setFocused('catAdd')} onBlur={()=>setFocused('')} />
              <button type="submit" style={btnGold}>Add Category</button>
            </form>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:'12px'}}>
              {categories.map(c => (
                <div key={c._id} style={{...card,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px'}}>
                  <span style={{color:'#faf8f2',fontSize:'14px',fontWeight:600}}>{c.name}</span>
                  <button onClick={async () => { if(window.confirm('Delete this category?')) { await deleteCategory(c._id); loadData(); } }} style={btnDanger}>Remove</button>
                </div>
              ))}
            </div>
          </>
        )}

      </div>

      {/* ══ ORDER EDIT MODAL ══ */}
      {editOrder && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',backdropFilter:'blur(8px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:9999,padding:'24px'}} onClick={e => { if(e.target===e.currentTarget) setEditOrder(null); }}>
          <div style={{background:'linear-gradient(135deg,#1a0a00,#250f00)',border:'1px solid rgba(201,169,110,0.3)',borderRadius:'24px',padding:'36px',width:'100%',maxWidth:'500px',boxShadow:'0 40px 100px rgba(0,0,0,0.7)'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'24px'}}>
              <div>
                <p style={{color:'#c9a96e',fontSize:'10px',fontWeight:700,letterSpacing:'0.3em',textTransform:'uppercase',marginBottom:'6px'}}>Edit Order</p>
                <h3 style={{fontFamily:"'Fraunces',serif",color:'#faf8f2',fontSize:'22px',fontWeight:600}}>#{editOrder._id.slice(-8).toUpperCase()}</h3>
              </div>
              <button onClick={() => setEditOrder(null)} style={{background:'rgba(255,245,230,0.06)',border:'1px solid rgba(201,169,110,0.2)',color:'rgba(250,248,242,0.6)',width:'36px',height:'36px',borderRadius:'10px',fontSize:'16px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>✕</button>
            </div>
            <div style={{background:'rgba(255,245,230,0.03)',border:'1px solid rgba(201,169,110,0.1)',borderRadius:'14px',padding:'16px',marginBottom:'22px'}}>
              {editOrder.items?.map((item,i) => (
                <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:i<editOrder.items.length-1?'1px solid rgba(201,169,110,0.07)':'none'}}>
                  <span style={{color:'rgba(250,248,242,0.65)',fontSize:'13px'}}>{item.name} <span style={{color:'rgba(201,169,110,0.5)'}}>×{item.quantity}</span></span>
                  <span style={{color:'#faf8f2',fontSize:'13px',fontWeight:700}}>${(item.price*item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div style={{display:'flex',justifyContent:'space-between',marginTop:'12px',paddingTop:'10px',borderTop:'1px solid rgba(201,169,110,0.15)'}}>
                <span style={{color:'rgba(201,169,110,0.6)',fontSize:'11px',fontWeight:700,letterSpacing:'0.2em',textTransform:'uppercase'}}>Total</span>
                <span style={{fontSize:'16px',fontWeight:800,background:'linear-gradient(135deg,#c9a96e,#e8c98a)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>${editOrder.totalPrice?.toFixed(2)}</span>
              </div>
            </div>
            <div style={{marginBottom:'24px'}}>
              <label style={{...labelSt,marginBottom:'10px'}}>Update Status</label>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'}}>
                {ALL_STATUSES.map(s => {
                  const sm = STATUS_META[s]; const active = editStatus===s;
                  return <button key={s} onClick={() => setEditStatus(s)} style={{padding:'12px 16px',borderRadius:'12px',fontSize:'12px',fontWeight:700,cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif",border:active?`1px solid ${sm.color}`:'1px solid rgba(201,169,110,0.15)',background:active?sm.bg:'rgba(255,245,230,0.03)',color:active?sm.color:'rgba(250,248,242,0.45)',transition:'all 0.2s'}}>{sm.icon} {sm.label}</button>;
                })}
              </div>
            </div>
            <div style={{display:'flex',gap:'10px'}}>
              <button onClick={saveEditOrder} disabled={updatingOrder===editOrder._id} style={{...btnGold,flex:1,opacity:updatingOrder===editOrder._id?0.6:1}}>{updatingOrder===editOrder._id?'Saving...':'Save Changes'}</button>
              <button onClick={() => setEditOrder(null)} style={{...btnGhost,flex:1}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
