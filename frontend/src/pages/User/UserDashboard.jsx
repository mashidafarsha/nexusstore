import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Settings, 
  LogOut, 
  ChevronRight, 
  ExternalLink, 
  Clock, 
  CheckCircle,
  Truck,
  Zap,
  User as UserIcon
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const UserDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = () => {
      const userData = localStorage.getItem('nexusUser');
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        navigate('/login');
      }
    };

    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('nexusToken');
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

    fetchUserData();
    fetchOrders();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('nexusToken');
    localStorage.removeItem('nexusUser');
    navigate('/login');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-[#C1FF00] bg-[#C1FF00]/10 border-[#C1FF00]/20';
      case 'Processing': return 'text-accent bg-accent/10 border-accent/20';
      case 'Shipped': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-store-400 bg-store-800 border-store-700';
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Profile Header */}
        <div className="relative mb-12 p-10 rounded-[3rem] bg-store-800 border border-store-700 overflow-hidden group shadow-2xl">
          <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative z-10 flex flex-wrap items-center gap-10">
            <div className="w-24 h-24 rounded-3xl bg-accent flex items-center justify-center shadow-xl shadow-accent/20 relative">
              <UserIcon className="w-12 h-12 text-store-950" />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#C1FF00] rounded-xl flex items-center justify-center border-2 border-store-800">
                <Zap className="w-4 h-4 text-store-950" />
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-display font-medium text-store-50 mb-2">Welcome back, <span className="text-accent italic">{user.name}</span></h1>
              <div className="flex flex-wrap gap-4 items-center">
                <span className="text-store-400 text-sm">{user.email}</span>
                <div className="w-1 h-1 rounded-full bg-store-600" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#C1FF00]">Prime Member</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="p-4 bg-store-900 border border-store-700 rounded-2xl text-store-400 hover:text-accent hover:border-accent transition-all">
                <Settings className="w-5 h-5" />
              </button>
              <button 
                onClick={handleLogout}
                className="p-4 bg-store-900 border border-store-700 rounded-2xl text-store-400 hover:text-red-400 hover:border-red-400 transition-all"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Activity: Order History */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-bold text-store-50 flex items-center gap-3">
                <Package className="text-accent" />
                Resource Registry
              </h2>
              <span className="text-[10px] font-black text-store-500 uppercase tracking-widest">{orders.length} Total Transactions</span>
            </div>

            <div className="space-y-4">
              {loading ? (
                [1, 2, 3].map(n => <div key={n} className="h-40 rounded-3xl bg-store-800/50 animate-pulse border border-store-700" />)
              ) : orders.length > 0 ? (
                orders.map((order) => (
                  <motion.div 
                    key={order._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 rounded-[2.5rem] bg-store-800/30 border border-store-700/50 hover:bg-store-800/50 transition-all group"
                  >
                    <div className="flex flex-wrap justify-between gap-6 items-start mb-8">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-xs font-black text-store-500 uppercase tracking-widest">Transaction ID</span>
                          <span className="text-xs font-bold text-store-100">#NXS-{order._id.slice(-8).toUpperCase()}</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <Clock className="w-4 h-4 text-store-500" />
                           <span className="text-sm text-store-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest ${getStatusColor(order.status)}`}>
                        {order.status}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 mb-8">
                      <div className="flex -space-x-4">
                        {order.orderItems.slice(0, 3).map((item, i) => (
                          <div key={i} className="w-14 h-14 rounded-xl border-4 border-store-900 overflow-hidden bg-store-800 shadow-xl">
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ))}
                        {order.orderItems.length > 3 && (
                          <div className="w-14 h-14 rounded-xl border-4 border-store-900 bg-store-700 flex items-center justify-center text-xs font-bold text-white shadow-xl">
                            +{order.orderItems.length - 3}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                         <p className="text-sm font-bold text-store-50">
                            {order.orderItems[0].name} {order.orderItems.length > 1 ? `& ${order.orderItems.length - 1} more items` : ''}
                         </p>
                         <p className="text-xs text-store-500">Valuation: ${order.totalPrice.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-6 border-t border-store-700/50 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex items-center gap-2 text-[10px] font-black text-[#C1FF00] uppercase tracking-widest">
                        <CheckCircle className="w-3 h-3" />
                        Authenticated Transaction
                      </div>
                      <Link to={`/order/${order._id}`} className="flex items-center gap-2 text-store-400 hover:text-accent text-xs font-bold transition-colors">
                        Inspect Details <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="p-20 text-center rounded-3xl bg-store-800/20 border border-dashed border-store-700">
                  <p className="text-store-500 font-display">No transactions found in this era.</p>
                  <Link to="/" className="text-accent text-sm font-bold mt-4 inline-block hover:underline">Launch Exploration</Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats / Sidebar */}
          <div className="space-y-8">
            <div className="p-10 rounded-[2.5rem] bg-store-800 border border-store-700 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -translate-y-12 translate-x-12 blur-3xl" />
               <h3 className="text-lg font-display font-bold text-store-50 mb-8">Performance Metrics</h3>
               <div className="space-y-6">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                        <Truck className="w-5 h-5 text-accent" />
                     </div>
                     <span className="text-sm text-store-300">Transit Success</span>
                   </div>
                   <span className="text-sm font-bold text-store-50">100%</span>
                 </div>
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-[#C1FF00]/10 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-[#C1FF00]" />
                     </div>
                     <span className="text-sm text-store-300">Avg Connectivity</span>
                   </div>
                   <span className="text-sm font-bold text-store-50">21ms</span>
                 </div>
               </div>
            </div>

            <div className="p-2 bg-gradient-to-br from-accent to-[#C1FF00] rounded-[2.5rem] shadow-2xl">
              <div className="bg-store-900 rounded-[2.2rem] p-10">
                <Zap className="text-accent w-10 h-10 mb-6" />
                <h3 className="text-xl font-display font-bold text-store-50 mb-4 tracking-tight">Prime Status: Active</h3>
                <p className="text-xs text-store-400 mb-8 leading-relaxed">Your account is enhanced with Hyper-Logistics and Blockchain Authentication by default.</p>
                <button className="w-full py-4 bg-store-800 border border-store-700 text-accent rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-store-700 transition-all">
                  Manage Tier
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default UserDashboard;
