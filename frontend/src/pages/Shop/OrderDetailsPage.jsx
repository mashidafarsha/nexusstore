import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  MapPin, 
  CreditCard, 
  ArrowLeft, 
  ShieldCheck,
  Clock,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('nexusToken');
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setOrder(data);
      } catch (err) {
        console.error('Error fetching order details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-store-900 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!order) return (
    <div className="min-h-screen bg-store-900 flex items-center justify-center p-6">
       <div className="text-center p-12 glass-panel rounded-[3rem] border-store-800">
          <h2 className="text-2xl font-display font-medium text-store-50 mb-4">Transmission Lost</h2>
          <p className="text-store-400 mb-8">Order data signature could not be located in the Nexus grid.</p>
          <Link to="/user/dashboard" className="btn-primary px-8 py-3 rounded-2xl">Return to Dashboard</Link>
       </div>
    </div>
  );

  const getStatusStep = (status) => {
    switch (status) {
      case 'Delivered': return 4;
      case 'Shipped': return 3;
      case 'Processing': return 2;
      default: return 1;
    }
  };

  const currentStep = getStatusStep(order.status);

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        <Link to="/user/dashboard" className="flex items-center gap-2 text-store-400 hover:text-accent transition-colors mb-12 group w-fit">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest">Return to Dashboard</span>
        </Link>

        <div className="flex flex-col lg:flex-row justify-between items-start gap-12 mb-16">
          <div>
            <div className="flex items-center gap-4 mb-4">
               <h1 className="text-4xl md:text-5xl font-display font-medium text-store-50">Order <span className="text-accent italic">#{order._id.slice(-8).toUpperCase()}</span></h1>
               <div className={`px-4 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${order.isPaid ? 'text-[#C1FF00] border-[#C1FF00]/20 bg-[#C1FF00]/10' : 'text-red-400 border-red-400/20 bg-red-400/10'}`}>
                  {order.isPaid ? 'Authenticated' : 'Pending Payment'}
               </div>
            </div>
            <p className="text-store-400 max-w-lg">Advanced asset deployment tracking. Status signals are synchronized with global vendor nodes.</p>
          </div>
          
          <div className="text-right">
             <p className="text-[10px] font-black text-store-500 uppercase tracking-widest mb-1">Total Valuation</p>
             <h2 className="text-5xl font-black text-accent tracking-tighter">${order.totalPrice.toFixed(2)}</h2>
          </div>
        </div>

        {/* Status Tracker */}
        <div className="glass-panel p-12 rounded-[3.5rem] border-store-800 mb-12 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-12 opacity-5">
              <Package className="w-64 h-64 text-accent" />
           </div>
           
           <div className="flex justify-between relative mb-16">
              <div className="absolute top-6 left-0 right-0 h-0.5 bg-store-800 -translate-y-1/2" />
              {[
                { label: 'Initialization', status: 'Pending', icon: Clock },
                { label: 'Processing', status: 'Processing', icon: ActivityIcon },
                { label: 'Deployment', status: 'Shipped', icon: Truck },
                { label: 'Arrived', status: 'Delivered', icon: CheckCircle }
              ].map((step, i) => {
                const stepNum = i + 1;
                const isActive = currentStep >= stepNum;
                return (
                  <div key={i} className="relative z-10 flex flex-col items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-700 ${isActive ? 'bg-accent text-store-900 shadow-2xl shadow-accent/40 scale-110' : 'bg-store-900 border-2 border-store-800 text-store-600'}`}>
                      <step.icon className="w-5 h-5" />
                    </div>
                    <div className="text-center">
                       <p className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-store-50' : 'text-store-500'}`}>{step.label}</p>
                       <p className="text-[8px] text-store-600 mt-1 uppercase tracking-widest font-bold">{step.status}</p>
                    </div>
                  </div>
                );
              })}
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-12 border-t border-store-800/50">
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-store-500 uppercase tracking-widest flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-accent" />
                    Logistics Node
                 </h4>
                 <div className="text-sm text-store-200 space-y-1">
                    <p className="font-bold">{order.shippingAddress.address}</p>
                    <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                    <p className="text-store-500 uppercase font-black text-[10px] tracking-widest">{order.shippingAddress.country}</p>
                 </div>
              </div>
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-store-500 uppercase tracking-widest flex items-center gap-2">
                    <CreditCard className="w-3 h-3 text-accent" />
                    Financial Signature
                 </h4>
                 <div className="text-sm text-store-200">
                    <p className="font-bold">Protocol: {order.paymentMethod}</p>
                    <p className="text-store-500 mt-1 uppercase font-black text-[10px] tracking-widest">
                       {order.isPaid ? `Authenticated on ${new Date(order.paidAt).toLocaleDateString()}` : 'Awaiting Authentication'}
                    </p>
                 </div>
              </div>
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-store-500 uppercase tracking-widest flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3 text-accent" />
                    Nexus Security
                 </h4>
                 <p className="text-xs text-store-400 leading-relaxed">This transaction is secured with end-to-end encryption. Any disputes are prioritized via the Nexus Arbitration Network.</p>
              </div>
           </div>
        </div>

        {/* Asset Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
           <div className="lg:col-span-2 space-y-6">
              <h3 className="text-xl font-display font-bold text-store-50 mb-8">Asset Register</h3>
              {order.orderItems.map((item, i) => (
                <div key={i} className="glass-panel p-6 rounded-[2rem] border-store-800 flex items-center gap-8 group hover:border-store-700 transition-all">
                   <div className="w-24 h-24 rounded-2xl border border-store-700 overflow-hidden flex-shrink-0 relative">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-store-900/60 to-transparent" />
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                         <h4 className="text-lg font-bold text-store-50 truncate">{item.name}</h4>
                         <span className="text-sm font-black text-accent">${item.price.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-6">
                         <div className="text-[10px] font-black text-store-500 uppercase tracking-widest">Units: <span className="text-store-200">{item.quantity}</span></div>
                         <div className="w-1 h-1 rounded-full bg-store-700" />
                         <div className="text-[10px] font-black text-store-500 uppercase tracking-widest">Status: <span className="text-accent">{item.status}</span></div>
                      </div>
                   </div>
                   <button className="p-3 bg-store-800 rounded-xl text-store-500 hover:text-white transition-all">
                      <ExternalLink className="w-4 h-4" />
                   </button>
                </div>
              ))}
           </div>
           
           <div className="space-y-8">
              <div className="glass-panel p-10 rounded-[2.5rem] border-store-800 bg-store-800/20">
                 <h3 className="text-lg font-display font-medium text-store-50 mb-8 flex items-center gap-2">
                    <ActivityIcon className="w-4 h-4 text-accent" />
                    Valuation Details
                 </h3>
                 <div className="space-y-5">
                    <div className="flex justify-between text-xs">
                       <span className="text-store-400 uppercase font-black tracking-widest">Subtotal</span>
                       <span className="text-store-100 font-bold">${order.itemsPrice.toFixed(2)}</span>
                    </div>
                    {order.discountPrice > 0 && (
                      <div className="flex justify-between text-xs">
                         <span className="text-store-400 uppercase font-black tracking-widest">Protocol Discount</span>
                         <span className="text-[#C1FF00] font-bold">-${order.discountPrice.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs">
                       <span className="text-store-400 uppercase font-black tracking-widest">Logistics</span>
                       <span className="text-[#C1FF00] font-bold">FREE_PASS</span>
                    </div>
                    <div className="pt-5 border-t border-store-800 flex justify-between items-center text-xl">
                       <span className="font-display text-store-50 underline decoration-accent/30 underline-offset-8">Total</span>
                       <span className="font-black text-accent tracking-tighter">${order.totalPrice.toFixed(2)}</span>
                    </div>
                 </div>
              </div>

              <div className="glass-panel p-8 rounded-[2.5rem] border-[#C1FF00]/20 bg-[#C1FF00]/5 text-center">
                 <p className="text-[10px] font-black text-[#C1FF00] uppercase tracking-[0.2em] mb-4">Prime Guarantee</p>
                 <p className="text-xs text-store-400 leading-relaxed mb-6">Your acquisition is protected by Nexus Prime protocols for 30 cycles.</p>
                 <button className="flex items-center gap-2 text-[10px] font-black text-accent uppercase tracking-widest hover:underline mx-auto">
                    Initiate Insurance Claim <ChevronRight className="w-3 h-3" />
                 </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

const ActivityIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);

export default OrderDetailsPage;
