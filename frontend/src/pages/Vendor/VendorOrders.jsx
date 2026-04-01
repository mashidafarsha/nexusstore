import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Search, 
  Filter, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  Truck, 
  AlertCircle,
  Eye,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('nexusToken');
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders/vendor`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        console.error('Error fetching vendor orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, itemId, newStatus) => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders/${orderId}/item/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        // Update local state
        setOrders(prevOrders => 
          prevOrders.map(order => {
            if (order._id === orderId) {
              return {
                ...order,
                orderItems: order.orderItems.map(item => 
                  item._id === itemId ? { ...item, status: newStatus } : item
                )
              };
            }
            return order;
          })
        );
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-[#C1FF00] bg-[#C1FF00]/10 border-[#C1FF00]/20';
      case 'Shipped': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'Processing': return 'text-accent bg-accent/10 border-accent/20';
      case 'Cancelled': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-store-400 bg-store-800 border-store-700';
    }
  };

  const filteredOrders = orders.filter(order => {
    const orderIdMatch = order._id.toLowerCase().includes(searchTerm.toLowerCase());
    const customerMatch = order.user.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Check if any item in the order matches the status filter (simplified for vendor view)
    const statusMatch = filterStatus === 'All' || order.orderItems.some(item => item.status === filterStatus);
    
    return (orderIdMatch || customerMatch) && statusMatch;
  });

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-display font-medium text-store-50 mb-2">Fulfillment <span className="text-accent italic">Registry</span></h1>
          <p className="text-store-400 text-sm">Manage logistics and status updates for your deployed assets.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500 group-focus-within:text-accent transition-colors" />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by ID or Customer..."
              className="bg-store-800 border border-store-700 rounded-xl py-2.5 pl-11 pr-4 text-sm text-store-100 outline-none focus:border-accent transition-all min-w-[280px]"
            />
          </div>
          <div className="flex items-center bg-store-800 border border-store-700 rounded-xl p-1">
            {['All', 'Pending', 'Processing', 'Shipped'].map((s) => (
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

      <div className="space-y-6">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="h-64 rounded-3xl bg-store-800/50 animate-pulse border border-store-700" />)
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <motion.div 
              key={order._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[2.5rem] bg-store-800/20 border border-store-700/50 overflow-hidden hover:border-store-600 transition-all group"
            >
              <div className="p-8 border-b border-store-700/50 bg-store-800/40">
                <div className="flex flex-wrap justify-between items-start gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-store-900 border border-store-700 flex items-center justify-center text-accent">
                      <Package className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-bold text-store-50 mb-1 flex items-center gap-3">
                        Order #NXS-{order._id.slice(-8).toUpperCase()}
                        <span className="text-[10px] font-black text-store-500 uppercase tracking-[0.2em] bg-store-900 px-3 py-1 rounded-full border border-store-700">Prime Transit</span>
                      </h3>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-store-400">Customer: <span className="text-store-100 font-bold">{order.user.name}</span></span>
                        <div className="w-1 h-1 rounded-full bg-store-600" />
                        <span className="text-store-400">Date: <span className="text-store-100 font-bold">{new Date(order.createdAt).toLocaleDateString()}</span></span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-black text-store-500 uppercase tracking-widest">Global Status</span>
                    <div className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusColor(order.status)}`}>
                      {order.status}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <h4 className="text-[10px] font-black text-store-500 uppercase tracking-[0.2em] mb-4">Component Breakdown</h4>
                {order.orderItems.map((item) => (
                  <div key={item._id} className="flex flex-wrap md:flex-nowrap items-center gap-8 p-6 rounded-2xl bg-store-900/50 border border-store-800 group/item hover:border-store-700 transition-all">
                    <div className="w-16 h-16 rounded-xl border border-store-700 overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <h5 className="text-store-50 font-bold mb-1">{item.name}</h5>
                      <p className="text-xs text-store-500 uppercase font-black">Quantity: {item.quantity} | Valuation: ${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                       <span className={`text-center px-3 py-1 rounded-lg border text-[8px] font-black uppercase tracking-widest h-fit ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="h-10 w-px bg-store-800 hidden md:block" />

                    <div className="flex items-center gap-3">
                      <select 
                        value={item.status}
                        onChange={(e) => handleUpdateStatus(order._id, item._id, e.target.value)}
                        className="bg-store-800 border border-store-700 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest text-store-200 outline-none focus:border-accent transition-all cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button className="p-2 border border-store-700 rounded-xl text-store-500 hover:text-accent hover:border-accent transition-all">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-8 py-6 bg-store-950/50 border-t border-store-800 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-all">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-[10px] font-black text-store-400 uppercase tracking-widest">
                    <MapPin className="w-3 h-3 text-accent" />
                    {order.shippingAddress.city}, {order.shippingAddress.country}
                  </div>
                </div>
                <button className="flex items-center gap-2 text-[10px] font-black text-accent uppercase tracking-widest hover:underline">
                  View Full Credentials <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="p-20 text-center rounded-[3rem] border border-dashed border-store-700 bg-store-800/10">
             <Package className="w-16 h-16 text-store-700 mx-auto mb-6" />
             <h3 className="text-2xl font-display font-medium text-store-50 mb-2">Registry Empty</h3>
             <p className="text-store-500 max-w-sm mx-auto">No orders match your current transmission filters. Stay tuned for new deployment requests.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const MapPin = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
);

export default VendorOrders;
