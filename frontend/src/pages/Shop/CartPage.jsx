import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  Minus, 
  Plus, 
  ShieldCheck, 
  Lock,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-store-900 pt-32 pb-20 flex flex-col items-center justify-center px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-store-800 rounded-full flex items-center justify-center mx-auto mb-8 border border-store-700">
            <ShoppingBag className="w-10 h-10 text-store-500" />
          </div>
          <h1 className="text-4xl font-display font-bold text-store-50 mb-4">Cart is Empty</h1>
          <p className="text-store-400 mb-10 max-w-sm mx-auto">
            Your shopping vault is currently empty. Explore the Nexus and find the future of your lifestyle.
          </p>
          <Link to="/" className="btn-primary px-10 py-4 inline-flex items-center gap-2">
            Explore Marketplace <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="flex items-center justify-between mb-12">
          <h1 className="text-5xl font-display font-bold text-store-50">Shopping <span className="text-accent italic">Vault</span></h1>
          <Link to="/" className="group flex items-center gap-2 text-store-400 hover:text-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Back to Market</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div 
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="p-6 rounded-3xl bg-store-800/40 border border-store-700/50 flex flex-wrap md:flex-nowrap items-center gap-8 group"
                >
                  {/* Image */}
                  <Link to={`/product/${item._id}`} className="w-24 h-24 rounded-2xl overflow-hidden glass-panel border-store-700 flex-shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-[200px]">
                    <p className="text-[10px] font-black text-accent uppercase tracking-widest mb-1">{item.category}</p>
                    <h3 className="text-xl font-display font-bold text-store-50 mb-1 group-hover:text-accent transition-colors">
                      <Link to={`/product/${item._id}`}>{item.name}</Link>
                    </h3>
                    <p className="text-xs text-store-500">Unit Price: ${item.price}</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center bg-store-900 rounded-2xl p-1 border border-store-700 h-fit">
                    <button 
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="w-10 h-10 flex items-center justify-center text-store-400 hover:text-white transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-store-50">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-store-400 hover:text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Price & Remove */}
                  <div className="flex flex-col items-end gap-2 w-24">
                    <span className="text-xl font-black text-white">${(item.price * item.quantity).toFixed(2)}</span>
                    <button 
                      onClick={() => removeFromCart(item._id)}
                      className="text-store-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Checkout Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="p-10 rounded-[2.5rem] bg-store-800 border border-store-700 shadow-2xl sticky top-28">
              <h2 className="text-2xl font-display font-bold text-store-50 mb-8 flex items-center gap-3">
                Order Execution
              </h2>

              <div className="space-y-6 mb-8 pb-8 border-b border-store-700">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-store-400">Vault Subtotal</span>
                  <span className="text-store-100 font-bold">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-store-400">Nexus Logistics</span>
                  <span className="text-[#C1FF00] font-black uppercase text-[10px]">Free</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-store-400">Regulatory Tax</span>
                  <span className="text-store-100 font-bold">$0.00</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-10">
                <span className="text-xs font-black text-store-300 uppercase tracking-widest">Total Valuation</span>
                <span className="text-4xl font-black text-accent tracking-tighter">${cartTotal.toFixed(2)}</span>
              </div>

              <Link 
                to="/checkout"
                className="w-full py-5 bg-accent text-store-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.95] transition-all flex items-center justify-center gap-3 mb-6"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-store-900 shadow-inner border border-store-700/50">
                  <ShieldCheck className="text-[#C1FF00] w-5 h-5" />
                  <span className="text-[10px] text-store-400 font-black uppercase tracking-widest">Encrypted Checkout</span>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-store-900 shadow-inner border border-store-700/50">
                  <Lock className="text-store-500 w-5 h-5" />
                  <span className="text-[10px] text-store-400 font-black uppercase tracking-widest">Vault Protection Active</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CartPage;
