import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Package, 
  ExternalLink, 
  Clock, 
  CheckCircle,
  ArrowRight,
  Search,
  Filter
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('nexusToken');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders/mine`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const filteredOrders = orders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    const orderIdMatch = order._id.toLowerCase().includes(searchLower);
    const itemNameMatch = order.orderItems.some(item => 
      item.name.toLowerCase().includes(searchLower)
    );
    return orderIdMatch || itemNameMatch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-[#C1FF00] bg-[#C1FF00]/10 border-[#C1FF00]/20';
      case 'Processing': return 'text-accent bg-accent/10 border-accent/20';
      case 'Shipped': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-store-400 bg-store-800 border-store-700';
    }
  };

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center border border-accent/20">
                <Package className="w-6 h-6 text-accent" />
              </div>
              <h1 className="text-4xl font-display font-bold text-store-50">Resource Registry</h1>
            </div>
            <p className="text-store-400 text-sm max-w-md">
              A comprehensive archive of your digital assets and physical acquisitions across the Nexus network.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-6 py-3 bg-store-800 rounded-2xl border border-store-700 flex items-center gap-4">
              <div className="text-right">
                <p className="text-[10px] font-black text-store-500 uppercase tracking-widest leading-none mb-1">Total Valuation</p>
                <p className="text-xl font-black text-accent leading-none">
                  ${orders.reduce((acc, order) => acc + order.totalPrice, 0).toFixed(2)}
                </p>
              </div>
              <div className="w-px h-8 bg-store-700" />
              <div className="text-right">
                <p className="text-[10px] font-black text-store-500 uppercase tracking-widest leading-none mb-1">Node Count</p>
                <p className="text-xl font-black text-store-50 leading-none">{orders.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center gap-4 mb-10">
          <div className="flex-1 min-w-[300px] relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500 group-focus-within:text-accent transition-colors" />
            <input 
              placeholder="Search by Transaction ID or Asset Name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-store-800 border border-store-700 rounded-2xl py-4 pl-14 pr-6 text-sm text-store-100 outline-none focus:border-accent transition-all"
            />
          </div>
          <button className="px-6 py-4 bg-store-800 border border-store-700 rounded-2xl text-store-300 font-bold text-xs uppercase tracking-widest flex items-center gap-3 hover:border-store-600 transition-all">
            <Filter className="w-4 h-4" /> Filter Protocols
          </button>
        </div>

        {/* Orders list */}
        <div className="grid grid-cols-1 gap-6">
          {loading ? (
             [1, 2, 3].map(n => (
              <div key={n} className="h-64 rounded-[2.5rem] bg-store-800/50 animate-pulse border border-store-700" />
            ))
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order, index) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-10 rounded-[2.5rem] bg-store-800/40 border border-store-700/50 hover:bg-store-800/60 transition-all group relative overflow-hidden shadow-2xl"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full -translate-y-32 translate-x-32 blur-[100px] pointer-events-none" />
                
                <div className="flex flex-wrap justify-between gap-8 mb-10 items-start relative z-10">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-store-900 rounded-lg text-[10px] font-black text-store-500 uppercase tracking-widest border border-store-700/50">ID</span>
                      <span className="text-xl font-display font-bold text-store-50">#NXS-{order._id.slice(-8).toUpperCase()}</span>
                    </div>
                    <div className="flex items-center gap-4 text-store-400 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-accent" />
                        {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div className="w-1.5 h-1.5 rounded-full bg-store-700" />
                      <div>Valuation: <span className="text-store-50 font-black">${order.totalPrice.toFixed(2)}</span></div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className={`px-5 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-lg ${getStatusColor(order.status)}`}>
                      {order.status}
                    </div>
                    <Link to={`/order/${order._id}`} className="p-3 bg-store-900 border border-store-700 rounded-xl text-store-400 hover:text-accent hover:border-accent transition-all">
                      <ExternalLink className="w-5 h-5" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                  {order.orderItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-5 p-4 bg-store-900/40 rounded-2xl border border-store-700/30 group/item hover:border-store-600 transition-colors">
                      <div className="w-20 h-20 rounded-xl border border-store-700 overflow-hidden flex-shrink-0 relative">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                         <div className="absolute top-1 right-1 px-2 py-0.5 bg-store-900/80 backdrop-blur rounded text-[10px] font-black text-accent">x{item.quantity}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                         <h4 className="text-sm font-bold text-store-50 truncate mb-1">{item.name}</h4>
                         <p className="text-xs text-store-500 mb-2">Ref: {item.product.slice(-6).toUpperCase()}</p>
                         <p className="text-sm font-black text-accent">${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 pt-8 border-t border-store-700/50 flex justify-between items-center relative z-10 opacity-60 group-hover:opacity-100 transition-opacity">
                   <div className="flex items-center gap-3">
                      <div className="flex -space-x-3">
                         {[1, 2, 3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-store-800 bg-store-700 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-[#C1FF00]" /></div>)}
                      </div>
                      <span className="text-[10px] font-black text-store-400 uppercase tracking-widest">Multi-Node Authentication Success</span>
                   </div>
                   <Link to={`/order/${order._id}`} className="text-xs font-bold text-store-300 hover:text-accent flex items-center gap-2 group/link transition-colors">
                      Enter Details <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                   </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-32 rounded-[3rem] bg-store-800/20 border border-dashed border-store-700"
            >
              <Package className="w-20 h-20 text-store-700 mx-auto mb-6" />
              <h3 className="text-2xl font-display font-bold text-store-100 mb-2">
                {searchTerm ? 'No Matching Protocols' : 'Registry is Clear'}
              </h3>
              <p className="text-store-500 mb-10">
                {searchTerm 
                  ? `No transactions found matching "${searchTerm}". Refine your search parameters.`
                  : "You haven't initialized any transactions in the Nexus current cycle."}
              </p>
              {!searchTerm && (
                <Link to="/shop" className="px-10 py-5 bg-accent text-store-950 font-black text-xs uppercase tracking-widest rounded-2xl shadow-2xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all inline-block">
                  Initialize Market Exploration
                </Link>
              )}
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
};

export default MyOrdersPage;
