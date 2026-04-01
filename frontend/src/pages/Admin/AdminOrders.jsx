import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Search, 
  Filter, 
  BarChart3, 
  CheckCircle, 
  AlertCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Globe
} from 'lucide-react';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('nexusToken');
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        console.error('Error fetching admin orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-[#C1FF00] bg-[#C1FF00]/10 border-[#C1FF00]/20';
      case 'Processing': return 'text-accent bg-accent/10 border-accent/20';
      case 'Shipped': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'Cancelled': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-store-400 bg-store-800 border-store-700';
    }
  };

  const filteredOrders = orders.filter(order => {
    const searchMatch = order._id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       order.user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = filterStatus === 'All' || order.status === filterStatus;
    return searchMatch && statusMatch;
  });

  const stats = {
    totalRevenue: orders.reduce((acc, o) => acc + o.totalPrice, 0),
    totalOrders: orders.length,
    pendingFulfillment: orders.filter(o => o.status === 'Pending').length,
    deliveredRatio: ((orders.filter(o => o.status === 'Delivered').length / orders.length) * 100 || 0).toFixed(1)
  };

  return (
    <div className="p-8">
      {/* Platform Analytics Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="p-8 rounded-[2rem] bg-store-800/50 border border-store-700 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 font-display text-8xl group-hover:scale-110 transition-transform">$</div>
          <p className="text-[10px] font-black text-store-500 uppercase tracking-widest mb-2">Gross Valuation</p>
          <h3 className="text-3xl font-black text-white tracking-tighter">${stats.totalRevenue.toFixed(2)}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-[#C1FF00] font-bold">
            <TrendingUp className="w-3 h-3" /> +12.5% vs Prev era
          </div>
        </div>
        <div className="p-8 rounded-[2rem] bg-store-800/50 border border-store-700 shadow-xl relative overflow-hidden group">
          <BarChart3 className="absolute top-6 right-6 text-accent opacity-20 w-8 h-8" />
          <p className="text-[10px] font-black text-store-500 uppercase tracking-widest mb-2">Total Deployments</p>
          <h3 className="text-3xl font-black text-white tracking-tighter">{stats.totalOrders}</h3>
          <p className="mt-4 text-[10px] text-store-400">Platform-wide orders</p>
        </div>
        <div className="p-8 rounded-[2rem] bg-store-800/50 border border-store-700 shadow-xl relative overflow-hidden group">
          <Clock className="absolute top-6 right-6 text-blue-400 opacity-20 w-8 h-8" />
          <p className="text-[10px] font-black text-store-500 uppercase tracking-widest mb-2">Queue Status</p>
          <h3 className="text-3xl font-black text-white tracking-tighter">{stats.pendingFulfillment}</h3>
          <p className="mt-4 text-[10px] text-accent font-bold">Awaiting Initialization</p>
        </div>
        <div className="p-8 rounded-[2rem] bg-store-800/50 border border-store-700 shadow-xl relative overflow-hidden group">
          <Globe className="absolute top-6 right-6 text-[#C1FF00] opacity-20 w-8 h-8" />
          <p className="text-[10px] font-black text-store-500 uppercase tracking-widest mb-2">Fulfillment Rate</p>
          <h3 className="text-3xl font-black text-white tracking-tighter">{stats.deliveredRatio}%</h3>
          <div className="mt-4 w-full h-1 bg-store-700 rounded-full overflow-hidden">
             <div className="h-full bg-[#C1FF00]" style={{ width: `${stats.deliveredRatio}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
        <div>
          <h1 className="text-4xl font-display font-medium text-store-50 mb-2">Global <span className="text-accent italic">Transaction</span> Ledger</h1>
          <p className="text-store-400 text-sm">Real-time platform oversight and order authentication.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500 group-focus-within:text-accent transition-colors" />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID or Customer..."
              className="bg-store-800 border border-store-700 rounded-xl py-2.5 pl-11 pr-4 text-sm text-store-100 outline-none focus:border-accent transition-all min-w-[250px]"
            />
          </div>
          <div className="flex items-center bg-store-800 border border-store-700 rounded-xl p-1">
            {['All', 'Pending', 'Processing', 'Delivered'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterStatus === s ? 'bg-accent text-store-900 shadow-lg' : 'text-store-400 hover:text-store-200'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-[2.5rem] bg-store-800/20 border border-store-700/50 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-store-800/40 border-b border-store-700/50">
                <th className="px-8 py-6 text-[10px] font-black text-store-500 uppercase tracking-widest">Order Reference</th>
                <th className="px-8 py-6 text-[10px] font-black text-store-500 uppercase tracking-widest">Customer Entity</th>
                <th className="px-8 py-6 text-[10px] font-black text-store-500 uppercase tracking-widest">Valuation</th>
                <th className="px-8 py-6 text-[10px] font-black text-store-500 uppercase tracking-widest">Fulfillment</th>
                <th className="px-8 py-6 text-[10px] font-black text-store-500 uppercase tracking-widest">Timeline</th>
                <th className="px-8 py-6 text-[10px] font-black text-store-500 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-store-800">
              {loading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="6" className="px-8 py-6"><div className="h-8 bg-store-800 rounded-xl w-full" /></td>
                  </tr>
                ))
              ) : filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-store-800/30 transition-colors group">
                    <td className="px-8 py-6 tracking-tighter">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-store-800 flex items-center justify-center border border-store-700">
                           <ShieldCheck className="w-4 h-4 text-accent" />
                        </div>
                        <span className="text-sm font-black text-store-100">#NXS-{order._id.slice(-6).toUpperCase()}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex flex-col">
                         <span className="text-sm font-bold text-store-50">{order.user.name}</span>
                         <span className="text-[10px] text-store-500 font-medium">{order.user.email}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className="text-sm font-black text-accent">${order.totalPrice.toFixed(2)}</span>
                    </td>
                    <td className="px-8 py-6">
                       <div className={`inline-flex px-3 py-1 rounded-full border text-[8px] font-black uppercase tracking-widest ${getStatusColor(order.status)}`}>
                         {order.status}
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-2 text-xs text-store-400">
                         <Clock className="w-3 h-3" />
                         {new Date(order.createdAt).toLocaleDateString()}
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <button className="p-3 bg-store-800 border border-store-700 rounded-xl text-store-400 hover:text-accent hover:border-accent transition-all">
                         <ExternalLink className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                   <td colSpan="6" className="px-8 py-20 text-center">
                      <AlertCircle className="w-12 h-12 text-store-700 mx-auto mb-4" />
                      <p className="text-store-500 font-display">No transactions found matching your signature.</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
