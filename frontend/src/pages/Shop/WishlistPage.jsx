import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  ShoppingBag, 
  ArrowRight, 
  Trash2,
  ArrowLeft,
  Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const WishlistPage = () => {
  const { wishlist, toggleWishlist, addToCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-store-900 pt-32 pb-20 flex flex-col items-center justify-center px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-store-800 rounded-full flex items-center justify-center mx-auto mb-8 border border-store-700">
            <Heart className="w-10 h-10 text-store-500" />
          </div>
          <h1 className="text-4xl font-display font-bold text-store-50 mb-4">Saved Assets is Empty</h1>
          <p className="text-store-400 mb-10 max-w-sm mx-auto">
            You haven't preserved any items in your collection yet. Start curating your future lifestyle.
          </p>
          <Link to="/" className="btn-primary px-10 py-4 inline-flex items-center gap-2">
            Browse Favorites <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="flex items-center justify-between mb-12">
          <h1 className="text-5xl font-display font-bold text-store-50">Private <span className="text-accent italic">Collection</span></h1>
          <Link to="/" className="group flex items-center gap-2 text-store-400 hover:text-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Back to Market</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          <AnimatePresence>
            {wishlist.map((item) => (
              <motion.div 
                key={item._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, rotate: -2 }}
                className="group relative"
              >
                <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden glass-panel border-store-800 p-3 mb-6 relative">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover rounded-[2rem] group-hover:scale-110 transition-transform duration-500" />
                  
                  {/* Remove Button */}
                  <div className="absolute top-6 right-6 flex flex-col gap-2">
                    <button 
                      onClick={() => toggleWishlist(item)}
                      className="w-10 h-10 bg-store-950/80 backdrop-blur-md rounded-xl flex items-center justify-center border border-store-800 text-red-500 hover:bg-red-500/10 transition-all shadow-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => addToCart(item, 1)}
                      className="w-10 h-10 bg-accent text-store-950 rounded-xl flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Rating Overlay */}
                  <div className="absolute bottom-6 left-6 inline-flex items-center gap-2 px-3 py-1 bg-store-950/80 backdrop-blur-md rounded-full border border-store-800">
                    <Star className="w-3 h-3 text-accent fill-current" />
                    <span className="text-[10px] font-black text-white">4.9 Rare</span>
                  </div>
                </div>

                <div className="px-2">
                  <p className="text-[10px] text-store-500 uppercase font-black tracking-widest mb-1">{item.category}</p>
                  <h3 className="text-xl font-display font-bold text-store-50 mb-2 truncate group-hover:text-accent transition-colors">
                    <Link to={`/product/${item._id}`}>{item.name}</Link>
                  </h3>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-black text-accent tracking-tight">${item.price}</span>
                    <Link to={`/product/${item._id}`} className="p-2 bg-store-800 hover:bg-store-700 rounded-xl transition-all">
                      <ArrowRight className="w-4 h-4 text-store-400" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default WishlistPage;
