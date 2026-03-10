import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const Cart = () => {
  const { cart, removeFromCart, updateQty, clearCart, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) return navigate('/login');
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: '#faf9f7' }}>
        <div className="text-5xl mb-4">🛍</div>
        <h2 className="text-xl font-semibold text-gray-700 tracking-wide mb-2">Your bag is empty</h2>
        <p className="text-gray-400 text-sm mb-6">Add something beautiful to get started.</p>
        <Link to="/" className="text-white px-8 py-3 text-sm font-semibold tracking-widest uppercase hover:opacity-80 transition" style={{ backgroundColor: '#0f0f0f' }}>
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12" style={{ backgroundColor: '#faf9f7', minHeight: '100vh' }}>
      <h1 className="text-2xl font-bold text-gray-900 mb-8 tracking-tight uppercase">Your Bag <span className="text-gray-400 font-normal text-base">({totalItems})</span></h1>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          {cart.map((item) => (
            <div key={item._id} className="bg-white p-5 flex gap-5 items-center border border-gray-100">
              <img src={item.image} alt={item.name} className="w-20 h-20 object-cover" />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-sm">{item.name}</h3>
                <p style={{ color: '#c9a96e' }} className="font-bold text-sm mt-1">${item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2 border border-gray-200">
                <button onClick={() => updateQty(item._id, Math.max(1, item.quantity - 1))} className="w-8 h-8 hover:bg-gray-100 text-gray-600">−</button>
                <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                <button onClick={() => updateQty(item._id, item.quantity + 1)} className="w-8 h-8 hover:bg-gray-100 text-gray-600">+</button>
              </div>
              <div className="text-gray-900 font-bold text-sm w-20 text-right">
                ${(item.price * item.quantity).toFixed(2)}
              </div>
              <button onClick={() => removeFromCart(item._id)} className="text-gray-300 hover:text-red-400 ml-2 text-lg">✕</button>
            </div>
          ))}
          <button onClick={clearCart} className="text-xs text-gray-400 hover:text-red-400 transition tracking-widest uppercase">Clear Bag</button>
        </div>

        <div className="bg-white border border-gray-100 p-7 h-fit">
          <h2 className="text-sm font-bold text-gray-800 mb-5 tracking-widest uppercase">Order Summary</h2>
          <div className="space-y-3 text-sm text-gray-500">
            <div className="flex justify-between"><span>Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="text-emerald-600">Complimentary</span></div>
            <hr className="my-3 border-gray-100" />
            <div className="flex justify-between font-bold text-gray-900 text-base">
              <span>Total</span><span>${totalPrice.toFixed(2)}</span>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            className="mt-7 w-full text-white font-semibold py-3 text-sm tracking-widest uppercase hover:opacity-80 transition"
            style={{ backgroundColor: '#0f0f0f' }}
          >
            Checkout
          </button>
          <Link to="/" className="block text-center text-xs text-gray-400 hover:underline mt-4 tracking-widest uppercase">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
