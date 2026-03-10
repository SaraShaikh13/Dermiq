import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-4" style={{ backgroundColor: '#faf9f7' }}>
    <p style={{ color: '#c9a96e' }} className="text-8xl font-bold tracking-tighter">404</p>
    <h1 className="text-2xl font-semibold text-gray-800 mt-4 tracking-tight">Page not found</h1>
    <p className="text-gray-400 text-sm mt-2 max-w-xs">The page you're looking for doesn't exist or has been moved.</p>
    <Link
      to="/"
      className="mt-8 text-white px-8 py-3 text-xs font-semibold tracking-widest uppercase hover:opacity-80 transition"
      style={{ backgroundColor: '#0f0f0f' }}
    >
      Back to Shop
    </Link>
  </div>
);

export default NotFound;
