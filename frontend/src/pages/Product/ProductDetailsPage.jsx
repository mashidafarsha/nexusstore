import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingCart, 
  Heart, 
  ArrowLeft, 
  ShieldCheck, 
  Truck, 
  Zap, 
  Info,
  Box,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products/${id}`);
        if (!response.ok) throw new Error('Asset not found in Nexus network');
        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-store-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-store-400 font-display animate-pulse uppercase tracking-[0.2em] text-xs">Syncing with Nexus...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-store-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
          <Info className="text-red-500 w-10 h-10" />
        </div>
        <h1 className="text-3xl font-display font-bold text-store-50 mb-2">Sync Error</h1>
        <p className="text-store-400 mb-8 max-w-md">{error || "The requested asset does not exist or has been decommissioned."}</p>
        <Link to="/" className="btn-primary px-8 py-4">Return to Nexus</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-store-900 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Breadcrumbs & Back */}
        <div className="flex items-center justify-between mb-12">
          <Link to="/" className="group flex items-center gap-2 text-store-400 hover:text-accent transition-colors">
            <div className="w-10 h-10 rounded-xl bg-store-800 border border-store-700 flex items-center justify-center group-hover:border-accent group-hover:bg-accent/10">
              <ArrowLeft className="w-4 h-4" />
            </div>
            <span className="text-xs font-black uppercase tracking-widest">Back to Grid</span>
          </Link>
          <div className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-store-500">
            <span>Market</span>
            <ChevronRight className="w-3 h-3" />
            <span>{product.category}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-store-300">{product.name}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          {/* Visual Showcase */}
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden glass-panel border-store-700/50 p-2 group"
            >
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-cover rounded-[2rem] transition-transform duration-700 group-hover:scale-105" 
              />
              <button className="absolute top-6 right-6 w-12 h-12 bg-store-900/80 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-store-700 text-store-400 hover:text-accent hover:border-accent transition-all">
                <Maximize2 className="w-5 h-5" />
              </button>

              {product.arModelUrl && (
                <div className="absolute bottom-6 left-6 right-6">
                  <button className="w-full py-4 bg-accent/90 backdrop-blur-xl text-store-950 rounded-2xl flex items-center justify-center gap-3 font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-accent transition-all hover:scale-[1.02]">
                    <Box className="w-4 h-4" />
                    Launch AR Visualization
                  </button>
                </div>
              )}
            </motion.div>

            {/* Thumbnail Placeholder Strip */}
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={`aspect-square rounded-2xl border-2 transition-all cursor-pointer overflow-hidden ${i === 1 ? 'border-accent p-1' : 'border-store-800 opacity-50 hover:opacity-100 hover:border-store-700'}`}>
                   <img src={product.imageUrl} alt="preview" className="w-full h-full object-cover rounded-xl" />
                </div>
              ))}
            </div>
          </div>

          {/* Asset Info */}
          <div className="flex flex-col">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full mb-6 w-fit">
              <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-accent uppercase tracking-widest">{product.category} Collection</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-display font-medium text-store-50 mb-4 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-6 mb-8">
              <span className="text-5xl font-black text-accent tracking-tighter">${product.price}</span>
              <div className="h-10 w-px bg-store-700" />
              <div className="flex flex-col">
                <span className={`text-xs font-black uppercase tracking-widest ${product.countInStock > 0 ? 'text-[#C1FF00]' : 'text-red-400'}`}>
                  {product.countInStock > 0 ? 'Asset Online' : 'Out of Stock'}
                </span>
                <span className="text-[10px] text-store-500 uppercase font-bold">{product.countInStock} units remaining</span>
              </div>
            </div>

            <div className="p-8 rounded-[2rem] bg-store-800/50 border border-store-700/50 mb-10">
              <div className="flex flex-col gap-6">
                {/* Quantity Selector */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-store-300 uppercase tracking-widest">Quantity</span>
                  <div className="flex items-center bg-store-900 rounded-xl p-1 border border-store-700">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 flex items-center justify-center text-store-400 hover:text-white transition-colors"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-sm font-bold text-store-50">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(Math.min(product.countInStock, quantity + 1))}
                      className="w-8 h-8 flex items-center justify-center text-store-400 hover:text-white transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => addToCart(product, quantity)}
                    disabled={product.countInStock <= 0}
                    className="flex-[2] py-5 bg-accent text-store-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.95] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Deploy to Cart
                  </button>
                  <button 
                    onClick={() => toggleWishlist(product)}
                    className={`flex-1 py-5 border rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center ${isInWishlist(product._id) ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-store-800 text-store-300 border-store-700 hover:bg-store-700 hover:text-white'}`}
                  >
                    <Heart className={`w-4 h-4 ${isInWishlist(product._id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Related Assets */}
            <div className="mt-20">
               <h3 className="text-xl font-display font-bold text-store-50 mb-8 flex items-center justify-between">
                  Synchronized Entities
                  <Link to="/shop" className="text-[10px] text-accent hover:underline uppercase tracking-widest font-black flex items-center gap-2">View All Grid <ChevronRight className="w-4 h-4" /></Link>
               </h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="glass-panel p-4 rounded-3xl border-store-800 hover:border-accent/30 transition-all group cursor-pointer">
                       <div className="aspect-square rounded-2xl overflow-hidden mb-4 relative">
                          <img src={product.imageUrl} alt="related" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-50" />
                          <div className="absolute inset-0 bg-store-900/20" />
                       </div>
                       <h4 className="text-xs font-bold text-store-100 mb-1 truncate">Nexus Entity #{829 + i}</h4>
                       <p className="text-[10px] text-accent font-black">${(product.price * 0.9).toFixed(2)}</p>
                    </div>
                  ))}
               </div>
            </div>

            {/* Customer Review Protocol */}
            <div className="mt-20 pt-20 border-t border-store-800">
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                  <div className="space-y-6">
                     <h3 className="text-2xl font-display font-medium text-store-50">Signal Feedback</h3>
                     <div className="flex items-center gap-4">
                        <span className="text-6xl font-black text-accent tracking-tighter">4.9</span>
                        <div className="flex flex-col">
                           <div className="flex text-accent">
                              {[1, 2, 3, 4, 5].map((s) => <Zap key={s} className="w-4 h-4 fill-current" />)}
                           </div>
                           <span className="text-[10px] text-store-500 uppercase font-bold mt-1">Global Sentiment</span>
                        </div>
                     </div>
                     <p className="text-sm text-store-400 leading-relaxed">Verification of asset quality based on 128 successful deployments.</p>
                     <button className="w-full py-4 bg-store-800 border border-store-700 text-store-100 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:border-accent transition-all">Submit Feedback Signal</button>
                  </div>
                  
                  <div className="lg:col-span-2 space-y-8">
                     {[
                       { user: 'S. Koda', rating: 5, date: '2 cycles ago', comment: 'The physical material exceeds digital expectations. Extremely high fidelity.' },
                       { user: 'R. Vance', rating: 4, date: '5 cycles ago', comment: 'Deployment was slightly delayed but asset integrity is 100% verified.' }
                     ].map((rev, i) => (
                       <div key={i} className="glass-panel p-8 rounded-[2.5rem] border-store-800 hover:border-store-700 transition-all">
                          <div className="flex justify-between items-start mb-4">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent text-xs font-black">{rev.user[0]}</div>
                                <div>
                                   <p className="text-sm font-bold text-store-50">{rev.user}</p>
                                   <p className="text-[10px] text-store-500 uppercase font-bold">{rev.date}</p>
                                </div>
                             </div>
                             <div className="flex text-accent">
                                {[...Array(rev.rating)].map((_, i) => <Zap key={i} className="w-3 h-3 fill-current" />)}
                             </div>
                          </div>
                          <p className="text-sm text-store-300 leading-relaxed italic">"{rev.comment}"</p>
                       </div>
                     ))}
                  </div>
               </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default ProductDetailsPage;
