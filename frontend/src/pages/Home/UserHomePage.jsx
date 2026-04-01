import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Zap, Shield, Rocket, Sparkles, TrendingUp,
  ShoppingCart, Star, ChevronRight, Package, Heart
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api");

const CATEGORIES = [
  { name: 'All',          icon: Sparkles,  color: 'text-[#C1FF00]',  bg: 'bg-[#C1FF00]/10',  border: 'border-[#C1FF00]/20' },
  { name: 'Electronics', icon: Zap,        color: 'text-blue-400',   bg: 'bg-blue-400/10',   border: 'border-blue-400/20' },
  { name: 'Fashion',     icon: Heart,      color: 'text-pink-400',   bg: 'bg-pink-400/10',   border: 'border-pink-400/20' },
  { name: 'Home & Living', icon: Shield,   color: 'text-emerald-400',bg: 'bg-emerald-400/10',border: 'border-emerald-400/20' },
  { name: 'Gaming',      icon: Rocket,     color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/20' },
  { name: 'Beauty',      icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
];

// ─── Ticker ────────────────────────────────────────────────────────────────────
const TICKER_ITEMS = [
  'FREE SHIPPING ON ORDERS $50+',
  'NEW ARRIVALS EVERY FRIDAY',
  'SECURE PAYMENT · TRUSTED VENDORS',
  'PREMIUM PRODUCTS · VERIFIED QUALITY',
  '24/7 CUSTOMER SUPPORT',
];

function Ticker() {
  return (
    <div className="overflow-hidden bg-accent/5 border-y border-accent/10 py-3">
      <motion.div
        className="flex gap-16 whitespace-nowrap"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
      >
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
          <span key={i} className="text-[11px] font-black tracking-[0.2em] text-accent uppercase shrink-0">
            ✦ {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Product Card ───────────────────────────────────────────────────────────────
function ProductCard({ p, index }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (p.countInStock <= 0) return;
    addToCart(p, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.1 }}
      className="group relative"
    >
      <Link to={`/product/${p._id}`}>
        {/* Image Container */}
        <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-store-800 mb-5">
          <img
            src={p.imageUrl || 'https://via.placeholder.com/400x500/1a1a2e/C1FF00?text=Product'}
            alt={p.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={(e) => { e.target.src = 'https://via.placeholder.com/400x500/1a1a2e/C1FF00?text=No+Image'; }}
          />

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-store-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {p.isFeatured && (
              <span className="text-[10px] font-black px-2.5 py-1 bg-accent text-store-950 rounded-full uppercase tracking-widest">
                Featured
              </span>
            )}
            {p.countInStock <= 5 && p.countInStock > 0 && (
              <span className="text-[10px] font-black px-2.5 py-1 bg-red-500 text-white rounded-full uppercase tracking-widest">
                Low Stock
              </span>
            )}
            {p.countInStock === 0 && (
              <span className="text-[10px] font-black px-2.5 py-1 bg-store-700 text-store-300 rounded-full uppercase tracking-widest">
                Sold Out
              </span>
            )}
          </div>

          {/* Add to cart button */}
          <button
            onClick={handleAddToCart}
            disabled={p.countInStock <= 0}
            className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center border backdrop-blur-md transition-all duration-300 
              ${added
                ? 'bg-accent border-accent scale-110'
                : 'bg-store-900/70 border-store-700 hover:bg-accent hover:border-accent hover:scale-110 group/btn'}
              disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            {added
              ? <Star className="w-4 h-4 text-store-950 fill-current" />
              : <ShoppingCart className="w-4 h-4 text-store-50 group-hover/btn:text-store-950" />
            }
          </button>

          {/* Rating pill */}
          {p.rating > 0 && (
            <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-store-900/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-store-700">
              <Star className="w-3 h-3 text-amber-400 fill-current" />
              <span className="text-[11px] font-bold text-store-50">{p.rating.toFixed(1)}</span>
              <span className="text-[10px] text-store-500">({p.numReviews})</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="px-1">
          <p className="text-[10px] font-black text-store-500 uppercase tracking-[0.18em] mb-1">{p.category}</p>
          <h3 className="font-display font-bold text-store-50 text-lg leading-tight mb-2 group-hover:text-accent transition-colors line-clamp-1">
            {p.name}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-xl font-black text-accent">${p.price?.toFixed(2)}</span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full
              ${p.countInStock > 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-store-500 bg-store-800'}`}>
              {p.countInStock > 0 ? `In Stock` : 'Out of Stock'}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ─── Skeleton Card ──────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] rounded-3xl bg-store-800 mb-5" />
      <div className="h-3 bg-store-800 rounded w-20 mb-2" />
      <div className="h-5 bg-store-800 rounded w-4/5 mb-3" />
      <div className="h-6 bg-store-800 rounded w-24" />
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────────
const UserHomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY      = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/products`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : data.products || []);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const featuredProducts = products.filter(p => p.isFeatured);
  const heroProduct = featuredProducts[0] || products[0];

  const filteredProducts = (selectedCategory === 'All'
    ? featuredProducts.length > 0 ? featuredProducts : products
    : products.filter(p => p.category === selectedCategory)
  ).slice(0, 8);

  return (
    <div className="min-h-screen bg-store-950 text-store-50" style={{ paddingTop: '64px' }}>

      {/* ── Ticker ─────────────────────────────────────────────────────────── */}
      <Ticker />

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative h-[92vh] overflow-hidden flex items-center">

        {/* Animated BG grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'linear-gradient(rgba(193,255,0,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(193,255,0,0.07) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        {/* Radial glow */}
        <motion.div
          className="absolute top-1/4 right-1/4 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(193,255,0,0.08) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        />

        <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">

          {/* Left Copy */}
          <motion.div style={{ y: heroY, opacity: heroOpacity }}>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/10 border border-accent/20 rounded-full mb-8"
            >
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              <span className="text-xs font-black text-accent uppercase tracking-[0.2em]">Next-Gen Commerce</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-6xl md:text-[5.5rem] font-display font-bold leading-[1.05] mb-7"
            >
              Elevate Your<br />
              <span className="text-accent italic">Digital</span><br />
              Lifestyle.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-store-400 text-lg leading-relaxed mb-10 max-w-md"
            >
              Curated premium products from verified vendors — delivered fast, priced right, trusted globally.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-wrap gap-4"
            >
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-store-950 font-black text-sm uppercase tracking-wider rounded-2xl hover:scale-105 hover:shadow-2xl hover:shadow-accent/25 active:scale-95 transition-all"
              >
                Shop Now <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-8 py-4 border border-store-700 text-store-200 font-bold text-sm rounded-2xl hover:border-store-500 hover:bg-store-800/50 transition-all"
              >
                Browse All
              </Link>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex gap-10 mt-14 pt-10 border-t border-store-800"
            >
              {[
                { label: 'Products', value: products.length || '—' },
                { label: 'Vendors',  value: '50+' },
                { label: 'Delivered', value: '10k+' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-2xl font-black text-store-50">{value}</p>
                  <p className="text-[11px] font-bold text-store-500 uppercase tracking-widest mt-0.5">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right – hero product image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 40 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            {/* Main image */}
            <div className="relative rounded-[3rem] overflow-hidden aspect-[4/5] border border-store-800 shadow-2xl">
              {heroProduct?.imageUrl ? (
                <img
                  src={heroProduct.imageUrl}
                  alt={heroProduct?.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/600x700/0a0a0f/C1FF00?text=NexusStore'; }}
                />
              ) : (
                <div className="w-full h-full bg-store-800 flex items-center justify-center">
                  <Package className="w-24 h-24 text-store-700" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-store-950/70 via-transparent to-transparent" />
              {heroProduct && (
                <div className="absolute bottom-8 left-8 right-8">
                  <p className="text-[10px] text-store-400 uppercase font-black tracking-widest mb-1">{heroProduct.category}</p>
                  <h3 className="font-display font-bold text-store-50 text-2xl mb-2 line-clamp-1">{heroProduct.name}</h3>
                  <p className="text-accent text-xl font-black">${heroProduct.price?.toFixed(2)}</p>
                </div>
              )}
            </div>

            {/* Floating badge – trending */}
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute -top-6 -right-6 glass-panel p-5 rounded-2xl border border-accent/30 shadow-2xl shadow-accent/10"
            >
              <TrendingUp className="w-7 h-7 text-accent mb-1" />
              <p className="text-[10px] text-store-400 uppercase font-black tracking-widest">Trending</p>
              <p className="text-xl font-display font-bold text-store-50">#1 Pick</p>
            </motion.div>

            {/* Floating badge – rating */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-4 -left-6 glass-panel p-4 rounded-2xl border border-store-700 shadow-xl"
            >
              <div className="flex items-center gap-1 mb-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 text-amber-400 fill-current" />)}
              </div>
              <p className="text-[10px] text-store-400 font-bold">Top Rated</p>
              <p className="text-lg font-black text-store-50">{featuredProducts.length} Items</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Category Chips ─────────────────────────────────────────────────── */}
      <section className="py-16 bg-store-900/60 border-y border-store-800">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap gap-3 justify-center"
          >
            {CATEGORIES.map((cat, i) => (
              <motion.button
                key={cat.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-bold transition-all duration-200
                  ${selectedCategory === cat.name
                    ? `${cat.bg} ${cat.border} ${cat.color} shadow-lg`
                    : 'border-store-700 text-store-400 hover:border-store-600 hover:text-store-200 bg-transparent'
                  }`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.name}
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Products Grid ───────────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-14">
            <div>
              <motion.p
                key={selectedCategory}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[11px] font-black uppercase tracking-[0.2em] text-accent mb-2"
              >
                {selectedCategory === 'All' ? 'Hand-Picked Selection' : selectedCategory}
              </motion.p>
              <motion.h2
                key={selectedCategory + 'h'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl font-display font-bold text-store-50 leading-tight"
              >
                {selectedCategory === 'All' ? 'Featured Hits' : `${selectedCategory} Collection`}
              </motion.h2>
            </div>
            <Link
              to="/shop"
              className="hidden md:flex items-center gap-2 text-sm font-bold text-store-400 hover:text-accent transition-colors group"
            >
              View All
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <AnimatePresence mode="wait">
              {loading ? (
                [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((p, i) => (
                  <ProductCard key={p._id} p={p} index={i} />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="col-span-full py-24 flex flex-col items-center gap-4"
                >
                  <Package className="w-16 h-16 text-store-700" />
                  <p className="text-store-500 text-xl font-display">No products in this category yet.</p>
                  <button
                    onClick={() => setSelectedCategory('All')}
                    className="text-accent text-sm font-bold hover:underline"
                  >
                    Show Featured →
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex justify-center mt-16">
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 px-10 py-4 border border-store-700 text-store-300 font-bold rounded-2xl hover:border-accent hover:text-accent transition-all group"
            >
              See Full Catalog
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────────── */}
      <section className="py-24 bg-store-900/50 border-t border-store-800">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block text-[11px] font-black text-accent uppercase tracking-[0.25em] mb-6 px-4 py-1.5 bg-accent/10 border border-accent/20 rounded-full">
              Join NexusStore Today
            </span>
            <h2 className="text-5xl md:text-6xl font-display font-bold text-store-50 mb-6 leading-tight">
              The Future of<br />
              <span className="text-accent">Premium Shopping</span>
            </h2>
            <p className="text-store-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Discover thousands of products from verified vendors. Fast shipping, secure payments, world-class quality.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 px-10 py-5 bg-accent text-store-950 font-black text-sm uppercase tracking-wider rounded-2xl hover:scale-105 hover:shadow-2xl hover:shadow-accent/30 active:scale-95 transition-all"
            >
              Start Shopping <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default UserHomePage;
