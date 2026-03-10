import { Link } from 'react-router-dom';

const Footer = () => (
  <footer style={{ background: 'linear-gradient(180deg,#080200 0%,#040100 100%)', borderTop: '1px solid rgba(201,169,110,0.1)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 40px 40px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '48px' }}>
      <div>
        <h2 style={{ color: '#c9a96e', fontSize: '19px', fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: '14px' }}>Dermiq</h2>
        <p style={{ fontSize: '13px', lineHeight: 1.85, color: 'rgba(250,248,242,0.3)', maxWidth: '230px', marginBottom: '24px' }}>
          Science-backed luxury skincare for the modern professional. Clinically tested. Dermatologist approved.
        </p>
        <p style={{ color: '#c9a96e', fontSize: '9px', letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '12px' }}>Follow Us</p>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['f','in','tw','ig'].map(s => (
            <span key={s} style={{ width: '34px', height: '34px', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: 'rgba(201,169,110,0.55)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}>{s}</span>
          ))}
        </div>
      </div>
      {[
        { title: 'Shop', links: ['All Products','Serums','Moisturizers','Treatments','SPF & Protection','Eye Care'] },
        { title: 'Company', links: ['About Us','Our Story','Ingredients','Sustainability','Careers','Press'] },
        { title: 'Support', links: ['Help Center','FAQ','Shipping','Returns','Track Order','Contact Us'] },
      ].map(({ title, links }) => (
        <div key={title}>
          <h3 style={{ color: '#c9a96e', fontSize: '9px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '20px' }}>{title}</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {links.map(item => (
              <li key={item}><Link to="/" style={{ color: 'rgba(250,248,242,0.3)', fontSize: '13px', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#c9a96e'} onMouseLeave={e => e.target.style.color = 'rgba(250,248,242,0.3)'}>{item}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div style={{ borderTop: '1px solid rgba(201,169,110,0.07)', maxWidth: '1240px', margin: '0 auto', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
      <p style={{ fontSize: '12px', color: 'rgba(250,248,242,0.18)', margin: 0 }}>© {new Date().getFullYear()} Dermiq. All rights reserved.</p>
      <div style={{ display: 'flex', gap: '20px' }}>
        {['Privacy Policy','Terms of Service','Cookies'].map(t => (
          <span key={t} style={{ fontSize: '11px', color: 'rgba(250,248,242,0.18)', cursor: 'pointer', letterSpacing: '0.04em', transition: 'color 0.2s' }}
            onMouseEnter={e => e.target.style.color = '#c9a96e'} onMouseLeave={e => e.target.style.color = 'rgba(250,248,242,0.18)'}>{t}</span>
        ))}
      </div>
    </div>
  </footer>
);

export default Footer;
