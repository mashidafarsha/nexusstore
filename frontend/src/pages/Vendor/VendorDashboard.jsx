import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  TrendingUp, Package, Clock, DollarSign, AlertCircle,
  ShoppingCart, ArrowUpRight, BarChart3, ChevronRight, Loader2, Star
} from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api");

const VendorDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem('nexusToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [ordersRes, productsRes] = await Promise.all([
        fetch(`${API_BASE}/orders/vendor`, { headers }),
        fetch(`${API_BASE}/products/vendor/me`, { headers }),
      ]);

      const ordersData = ordersRes.ok ? await ordersRes.json() : [];
      const productsData = productsRes.ok ? await productsRes.json() : [];

      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      console.error('Error fetching vendor dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --- Derived Metrics ---
  const totalRevenue = orders
    .filter(o => o.isPaid)
    .reduce((sum, o) => {
      const vendorTotal = o.orderItems.reduce((s, item) => s + item.price * item.qty, 0);
      return sum + vendorTotal;
    }, 0);

  const activeOrders = orders.filter(o =>
    o.isPaid && !['Delivered', 'Cancelled'].includes(o.status)
  ).length;

  const inStockProducts = products.filter(p => (p.countInStock ?? 0) > 0).length;

  const avgRating = products.length > 0
    ? (products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length).toFixed(1)
    : '—';

  // Low stock alerts (5 or fewer items)
  const lowStockAlerts = products
    .filter(p => (p.countInStock ?? 0) > 0 && (p.countInStock ?? 0) <= 5)
    .slice(0, 3);

  // Recent 5 orders as alerts
  const recentOrders = orders.slice(0, 3);

  // Build chart data from last 7 orders (revenue by date)
  const chartData = (() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const buckets = Array(7).fill(0);
    orders.filter(o => o.isPaid).forEach(o => {
      const day = new Date(o.paidAt || o.createdAt).getDay();
      const vendorTotal = o.orderItems.reduce((s, item) => s + item.price * item.qty, 0);
      buckets[day] += vendorTotal;
    });
    const max = Math.max(...buckets, 1);
    return buckets.map((val, i) => ({ day: days[i], val, pct: Math.round((val / max) * 100) }));
  })();

  const stats = [
    {
      label: 'Total Revenue',
      value: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-[#C1FF00]',
    },
    {
      label: 'Active Orders',
      value: activeOrders,
      icon: ShoppingCart,
      color: 'text-blue-400',
    },
    {
      label: 'In Stock',
      value: inStockProducts,
      icon: Package,
      color: 'text-purple-400',
    },
    {
      label: 'Avg Rating',
      value: avgRating,
      icon: Star,
      color: 'text-orange-400',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">

      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-store-50">Dashboard Overview</h1>
          <p className="text-store-400 text-sm">Welcome back! Here's what's happening in your shop today.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/vendor/products"
            className="btn-primary px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
          >
            Manage Products
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 rounded-2xl border-store-800 hover:border-store-700 transition-all"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2.5 rounded-xl bg-store-800 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className="flex items-center gap-1 text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full border border-accent/20">
                LIVE
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <h3 className="text-store-400 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</h3>
            <p className="text-2xl font-display font-bold text-store-50">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Sales Chart */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl border-store-800 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-display font-bold text-store-50">Revenue by Day</h3>
            <span className="text-[10px] font-bold text-store-500 uppercase tracking-widest">This Week</span>
          </div>

          <div className="h-64 flex items-end justify-between gap-4 px-2 relative group">
            {chartData.map(({ day, val, pct }, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(pct, 4)}%` }}
                  transition={{ delay: i * 0.07, duration: 0.8 }}
                  className="w-full bg-gradient-to-t from-accent/5 to-accent/40 border-t-2 border-accent rounded-t-lg relative group/bar"
                >
                  {val > 0 && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-opacity bg-store-50 text-store-900 px-2 py-1 rounded text-[10px] font-bold z-10 whitespace-nowrap">
                      ${val.toFixed(0)}
                    </div>
                  )}
                </motion.div>
              </div>
            ))}
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-0.5">
              <div className="w-full h-px bg-store-800/40" />
              <div className="w-full h-px bg-store-800/40" />
              <div className="w-full h-px bg-store-800/40" />
              <div className="w-full h-px bg-store-800/40" />
            </div>
          </div>

          <div className="mt-4 flex justify-between text-[10px] font-bold text-store-500 uppercase tracking-widest px-2">
            {chartData.map(({ day }) => <span key={day}>{day}</span>)}
          </div>
        </div>

        {/* Alerts Panel */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border-store-800">
            <h3 className="text-lg font-display font-bold text-store-50 mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-accent" />
              Quick Alerts
            </h3>

            <div className="space-y-4">
              {/* Low stock alerts */}
              {lowStockAlerts.map((p, i) => (
                <div key={i} className="flex gap-4 group cursor-pointer hover:translate-x-1 transition-transform">
                  <div className="p-2 rounded-xl shrink-0 bg-red-400/10 text-red-400">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div className="flex-1 border-b border-store-800/50 pb-4">
                    <h4 className="text-sm font-bold text-store-50 mb-0.5 group-hover:text-accent transition-colors">
                      Low Stock Warning
                    </h4>
                    <p className="text-xs text-store-400 leading-tight">
                      {p.name} — only {p.countInStock} left
                    </p>
                  </div>
                </div>
              ))}

              {/* Recent order alerts */}
              {recentOrders.map((o, i) => (
                <div key={i} className="flex gap-4 group cursor-pointer hover:translate-x-1 transition-transform">
                  <div className="p-2 rounded-xl shrink-0 bg-blue-400/10 text-blue-400">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div className="flex-1 border-b border-store-800/50 pb-4">
                    <h4 className="text-sm font-bold text-store-50 mb-0.5 group-hover:text-accent transition-colors">
                      Order {o.status}
                    </h4>
                    <p className="text-xs text-store-400 leading-tight">
                      {o.orderItems.length} item(s) — ${o.orderItems.reduce((s, item) => s + item.price * item.qty, 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Fallback if nothing */}
              {lowStockAlerts.length === 0 && recentOrders.length === 0 && (
                <div className="text-center py-6 text-store-500 text-sm">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2 text-accent" />
                  All systems nominal — no alerts
                </div>
              )}
            </div>

            <Link
              to="/vendor/orders"
              className="w-full mt-4 flex items-center justify-center gap-2 text-xs font-bold text-store-500 hover:text-white transition-colors py-2"
            >
              Manage Orders <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Promo Card */}
          <div className="glass-panel p-6 rounded-3xl border-[#C1FF00]/20 bg-accent/5 overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-lg font-display font-bold text-store-50 mb-2 leading-tight">
                Scale your business with Nexus Ads
              </h3>
              <p className="text-xs text-store-400 mb-4">Reach 40% more customers with targeted placement.</p>
              <button className="bg-store-50 text-store-900 px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-white/10 hover:shadow-accent/20 transition-all">
                Explore Campaigns
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent/10 blur-3xl rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;
