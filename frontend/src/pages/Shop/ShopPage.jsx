import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  ArrowRight,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const ShopPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState(2000);
  const { addToCart } = useCart();

  const categories = ['All', 'Electronics', 'Fashion', 'Home', 'Beauty', 'Sports'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products`);
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    window.scrollTo(0, 0);
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesPrice = p.price <= priceRange;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="mb-16">
          <h1 className="text-6xl font-display font-bold text-store-50 mb-6">Explore the <span className="text-accent italic">Catalog</span></h1>
          <p className="text-store-400 max-w-2xl text-lg">Browse our full range of high-fidelity assets for the digital age.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Filters Sidebar */}
          <aside className="lg:w-64 space-y-10">
            {/* Search */}
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500 group-focus-within:text-accent transition-colors" />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search assets..."
                className="w-full bg-store-800 border border-store-700 rounded-2xl py-4 pl-12 pr-4 text-sm text-store-100 outline-none focus:border-accent transition-all shadow-xl shadow-black/20"
              />
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 mb-6 flex items-center gap-2">
                <Filter className="w-3 h-3" />
                Categories
              </h3>
              <div className="space-y-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${selectedCategory === cat ? 'bg-accent text-store-950 shadow-lg shadow-accent/20' : 'text-store-400 hover:bg-store-800 hover:text-store-100'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 mb-6">Price Range</h3>
              <input 
                type="range" 
                min="0" 
                max="2000" 
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-accent bg-store-800 rounded-lg appearance-none cursor-pointer h-1"
              />
              <div className="flex justify-between mt-4">
                <span className="text-xs font-bold text-store-400">$0</span>
                <span className="text-sm font-black text-accent">${priceRange}</span>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <span className="text-sm text-store-500 font-medium">Showing {filteredProducts.length} assets</span>
              <div className="flex items-center gap-3 px-4 py-2 bg-store-800 rounded-xl border border-store-700 cursor-pointer hover:border-accent transition-all">
                <SlidersHorizontal className="w-4 h-4 text-store-400" />
                <span className="text-xs font-bold text-store-300">Sort: Default</span>
                <ChevronDown className="w-4 h-4 text-store-500" />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="aspect-[4/5] rounded-[2.5rem] bg-store-800/50 animate-pulse border border-store-700" />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((p) => (
                    <motion.div 
                      key={p._id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="group"
                    >
                      <Link to={`/product/${p._id}`}>
                        <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden glass-panel border-store-800 p-3 mb-6 relative">
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover rounded-[2rem] group-hover:scale-110 transition-transform duration-500" />
                          <div className="absolute top-6 right-6">
                            <button 
                              onClick={(e) => {
                                e.preventDefault();
                                if (p.countInStock > 0) addToCart(p, 1);
                              }}
                              disabled={p.countInStock <= 0}
                              className="w-12 h-12 bg-store-900/80 backdrop-blur-md rounded-full flex items-center justify-center border border-store-700 hover:bg-accent hover:border-accent group/btn transition-all disabled:opacity-40"
                            >
                              <ShoppingCart className="w-5 h-5 text-store-50 group-hover/btn:text-store-900" />
                            </button>
                          </div>
                          {p.countInStock <= 0 && (
                            <div className="absolute inset-0 bg-store-950/60 backdrop-blur-[2px] flex items-center justify-center rounded-[2rem]">
                              <span className="px-4 py-2 bg-red-500/10 border border-red-500/50 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-full">Decommissioned</span>
                            </div>
                          )}
                        </div>
                      </Link>
                      <div className="px-2">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-[10px] text-store-500 uppercase font-black tracking-widest mb-1">{p.category}</p>
                            <h3 className="text-xl font-display font-medium text-store-50 group-hover:text-accent transition-colors truncate w-full max-w-[150px]">{p.name}</h3>
                          </div>
                          <span className="text-xl font-black text-white tracking-tight">${p.price}</span>
                        </div>
                        <Link to={`/product/${p._id}`} className="flex items-center gap-2 text-[10px] font-black text-store-500 uppercase tracking-widest hover:text-accent transition-colors">
                          Inspect Asset <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="p-32 text-center rounded-[3rem] bg-store-800/20 border border-dashed border-store-700">
                 <p className="text-store-500 font-display font-medium mb-4">No assets match your current configuration.</p>
                 <button onClick={() => { setSearchTerm(''); setSelectedCategory('All'); setPriceRange(2000); }} className="text-accent font-bold text-sm hover:underline">Reset Networking Filters</button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default ShopPage;
