import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Search, 
  Filter, 
  Flag, 
  Trash2, 
  ExternalLink, 
  TrendingUp, 
  ShieldAlert,
  ArrowUpRight,
  BarChart3,
  Star,
  Eye,
  AlertCircle,
  MoreVertical,
  MinusCircle,
  X,
  Download
} from 'lucide-react';

const AdminProducts = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [showReportedOnly, setShowReportedOnly] = useState(false);
  const [revenue, setRevenue] = useState(0);

  const filteredProducts = products.filter(p => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(searchLower) || 
                         (p.vendor?.name || '').toLowerCase().includes(searchLower);
    const matchesReported = !showReportedOnly || p.status === 'Reported';
    return matchesSearch && matchesReported;
  });

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products`);
      const data = await response.json();
      if (response.ok) {
        setProducts(data);
      } else {
        setError(data.message || 'Failed to fetch products');
      }
    } catch (err) {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('nexusToken');
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          const total = data.reduce((acc, order) => acc + order.totalPrice, 0);
          setRevenue(total);
        }
      } catch (err) {
        console.error('Error fetching orders for revenue stats:', err);
      }
    };
    fetchOrders();
  }, [fetchProducts]);

  const toggleFeatured = async (id) => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products/${id}/featured`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchProducts();
      }
    } catch (err) {
      console.error('Error toggling featured status:', err);
    }
  };

  const removeProduct = async () => {
    if (!deleteConfirmId) return;
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products/${deleteConfirmId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchProducts();
        if (selectedProduct?._id === deleteConfirmId) {
          setSelectedProduct(null);
        }
        setDeleteConfirmId(null);
      }
    } catch (err) {
      console.error('Error removing product:', err);
    }
  };

  const handleExport = () => {
    const headers = ['Name', 'Category', 'Price', 'Stock', 'Vendor', 'Featured', 'Status'];
    const csvRows = products.map(p => [
      `"${p.name}"`,
      `"${p.category}"`,
      p.price,
      p.countInStock,
      `"${p.vendor?.name || 'Nexus Core'}"`,
      p.isFeatured,
      `"${p.status}"`
    ].join(','));
    
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `nexus_catalog_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-10 relative">
      
      {/* Platform Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-store-50">Global Catalog Moderation</h1>
          <p className="text-store-400 text-sm">Oversee all platform listings, manage featured showcases, and enforce catalog integrity.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowReportedOnly(!showReportedOnly)}
            className={`glass-panel border-store-800 px-6 py-3 rounded-2xl text-sm font-black flex items-center gap-2 transition-all ${showReportedOnly ? 'bg-red-500 text-white border-red-500' : 'text-store-300 hover:bg-store-800'}`}
          >
            <ShieldAlert className={`w-4 h-4 ${showReportedOnly ? 'text-white' : 'text-red-500'}`} /> 
            {showReportedOnly ? 'All Items' : 'Pending Reports'}
          </button>
          <button 
            onClick={handleExport}
            className="btn-primary px-8 py-3.5 rounded-2xl text-sm font-black flex items-center gap-2 shadow-xl shadow-accent/10"
          >
            <Download className="w-5 h-5" /> Export Global Feed
          </button>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Platform Listings', val: products.length, icon: Package, color: 'text-blue-400' },
           { label: 'Global Revenue', val: `$${revenue.toLocaleString()}`, icon: TrendingUp, color: 'text-accent' },
           { label: 'Compliance Issues', val: products.filter(p => p.status === 'Reported').length, icon: Flag, color: 'text-red-400' },
           { label: 'Featured Items', val: products.filter(p => p.isFeatured).length, icon: Star, color: 'text-orange-400' },
         ].map((s, i) => (
           <motion.div 
             key={i}
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: i * 0.1 }}
             className="glass-panel p-6 rounded-3xl border-store-800 flex items-center gap-4 hover:border-store-700 transition-all"
           >
              <div className={`p-3.5 rounded-2xl bg-store-900 ${s.color}`}>
                 <s.icon className="w-5 h-5" />
              </div>
              <div>
                 <p className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 mb-1">{s.label}</p>
                 <p className="text-2xl font-display font-bold text-white">{s.val}</p>
              </div>
           </motion.div>
         ))}
      </div>

      {/* Catalog Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-store-950/40 p-4 rounded-[2rem] border border-store-800/50 backdrop-blur-md">
        <div className="relative w-full sm:w-1/2">
           <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500" />
           <input 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full bg-store-900/50 border border-store-800 rounded-2xl py-3.5 pl-14 pr-6 text-sm focus:border-accent/40 focus:outline-none transition-all placeholder:text-store-600 font-medium"
             placeholder="Explore global registry by Name, Vendor, or Batch ID..."
           />
        </div>
        <div className="flex gap-3">
           <button className="flex items-center justify-center gap-2 px-6 py-3.5 bg-store-800 rounded-2xl text-xs font-black text-store-400 border border-store-700 hover:text-white transition-all uppercase tracking-widest">
              <Filter className="w-4 h-4" /> Global Filters
           </button>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="glass-panel rounded-[2.5rem] border-store-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto text-left">
          <table className="w-full">
            <thead>
              <tr className="bg-store-950/70 text-store-500 text-[10px] uppercase font-black tracking-[0.3em] border-b border-store-800">
                <th className="px-10 py-6">Listing Portfolio</th>
                <th className="px-10 py-6">Vendor Entity</th>
                <th className="px-10 py-6">Performance</th>
                <th className="px-10 py-6">Aesthetic Status</th>
                <th className="px-10 py-6 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-store-800/40">
               {products.map((p) => (
                <tr key={p._id} className="hover:bg-accent/5 transition-all group">
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-5">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-store-800 bg-store-950 group-hover:border-accent/30 transition-all duration-500 shadow-inner p-1">
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-110" />
                      </div>
                      <div>
                        <p className="font-display font-bold text-store-50 text-xl tracking-tight group-hover:text-accent transition-colors">{p.name}</p>
                        <p className="text-[10px] text-store-600 font-mono mt-1 font-bold">BATCH_REF: NS-V2-{p._id.slice(-4)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex flex-col">
                       <span className="font-display font-black text-white text-sm uppercase tracking-widest">{p.vendor?.name || 'Nexus Core'}</span>
                       <span className="text-[10px] text-accent font-black hover:underline cursor-pointer flex items-center gap-1 mt-1 uppercase tracking-[0.1em]">
                          View Entity Profile <ArrowUpRight className="w-2 h-2" />
                       </span>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="space-y-1.5">
                       <p className="font-display font-bold text-white text-lg">${(p.price).toLocaleString()}</p>
                       <p className="text-[10px] text-store-500 font-black uppercase tracking-widest">Pricing Target</p>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-3">
                       {p.isFeatured ? (
                         <span className="px-4 py-2 bg-orange-400/10 text-orange-400 border border-orange-400/20 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-[0_0_15px_rgba(251,146,60,0.1)]">
                           <Star className="w-3.5 h-3.5 fill-current" /> Featured Showcase
                         </span>
                       ) : (
                         <span className="text-[9px] text-store-600 font-black uppercase tracking-widest opacity-50 px-4 py-2 border border-store-800 rounded-xl">Standard Grid</span>
                       )}
                       {p.status === 'Reported' && (
                         <span className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-[9px] font-black uppercase animate-pulse shadow-lg shadow-red-500/20">
                           <Flag className="w-3 h-3 fill-current" /> Reported
                         </span>
                       )}
                    </div>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                       <button 
                         onClick={() => toggleFeatured(p._id)}
                         className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all border ${p.isFeatured ? 'bg-orange-400 text-white border-orange-400 shadow-lg shadow-orange-400/20' : 'bg-store-800 text-store-400 border-store-700 hover:text-orange-400'}`} 
                         title={p.isFeatured ? "Revoke Showcase" : "Promote to Featured"}
                       >
                          <Star className={`w-5 h-5 ${p.isFeatured && 'fill-current'}`} />
                       </button>
                       <button 
                         onClick={() => setSelectedProduct(p)}
                         className="w-11 h-11 bg-store-800 text-store-400 border border-store-700 rounded-2xl hover:text-accent hover:bg-accent/10 transition-all flex items-center justify-center"
                       >
                          <Eye className="w-5 h-5" />
                       </button>
                       <button 
                         onClick={() => setDeleteConfirmId(p._id)}
                         className="w-11 h-11 bg-store-800 text-store-400 border border-store-700 rounded-2xl hover:text-red-500 hover:bg-red-500/10 transition-all flex items-center justify-center"
                       >
                          <MinusCircle className="w-5 h-5" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-8 bg-store-950/50 border-t border-store-800 flex justify-between items-center">
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-accent rounded-full animate-ping" />
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-store-500">Global Nexus Catalog Pulse: Active</p>
           </div>
           <div className="flex gap-6">
              <button className="text-[10px] font-black uppercase text-store-600 hover:text-accent transition-colors">Catalog Protocol v4.0</button>
              <button className="text-[10px] font-black uppercase text-store-600 hover:text-accent transition-colors tracking-widest">Audit Audit Queue (0)</button>
           </div>
        </div>
      </div>
       {/* Product Detail Slide-over */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[110] flex justify-end">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setSelectedProduct(null)}
               className="absolute inset-0 bg-store-950/60 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ x: '100%' }}
               animate={{ x: 0 }}
               exit={{ x: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="relative w-full max-w-2xl bg-store-900 border-l border-store-800 shadow-2xl h-full flex flex-col"
             >
                <div className="p-8 border-b border-store-800 flex justify-between items-center bg-store-950/20">
                   <h2 className="text-xl font-display font-bold text-white uppercase tracking-wider">Product Intelligence</h2>
                   <button onClick={() => setSelectedProduct(null)} className="p-2 hover:bg-store-800 rounded-xl transition-colors">
                      <X className="w-6 h-6 text-store-400" />
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10">
                   {/* Visual Showcase */}
                   <div className="relative group">
                      <div className="w-full h-80 rounded-[2.5rem] overflow-hidden border-4 border-store-800 bg-store-950 shadow-2xl">
                         <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="absolute top-6 right-6 flex gap-2">
                         {selectedProduct.isFeatured && (
                           <span className="bg-orange-400 text-store-950 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">Featured</span>
                         )}
                         <span className="bg-store-950/80 backdrop-blur-md text-accent border border-accent/30 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                           {selectedProduct.category}
                         </span>
                      </div>
                   </div>

                   {/* core Info */}
                   <div>
                      <div className="flex justify-between items-start mb-4">
                         <div>
                            <h3 className="text-3xl font-display font-bold text-white mb-2">{selectedProduct.name}</h3>
                            <p className="text-store-500 font-mono text-xs uppercase tracking-widest">ID: {selectedProduct._id}</p>
                         </div>
                         <p className="text-4xl font-display font-bold text-accent">${selectedProduct.price.toLocaleString()}</p>
                      </div>
                      <p className="text-store-300 leading-relaxed text-lg">
                        {selectedProduct.description}
                      </p>
                   </div>

                   {/* Technical Specs */}
                   <div className="grid grid-cols-2 gap-4">
                      <div className="glass-panel p-6 rounded-3xl border-store-800">
                         <p className="text-[10px] font-black uppercase tracking-widest text-store-500 mb-2">Inventory Surplus</p>
                         <p className="text-2xl font-display font-bold text-white">{selectedProduct.countInStock} Units Available</p>
                      </div>
                      <div className="glass-panel p-6 rounded-3xl border-store-800">
                         <p className="text-[10px] font-black uppercase tracking-widest text-store-500 mb-2">Vendor Authority</p>
                         <p className="text-xl font-display font-bold text-accent uppercase tracking-wider">{selectedProduct.vendor?.name || 'Nexus Core'}</p>
                      </div>
                   </div>

                   {/* Extended Actions */}
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-store-600 px-1">Moderation Overrides</label>
                      <div className="grid grid-cols-2 gap-4">
                         <button 
                           onClick={() => toggleFeatured(selectedProduct._id)}
                           className={`p-5 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${
                             selectedProduct.isFeatured 
                             ? 'bg-orange-400 border-orange-400 text-store-900' 
                             : 'bg-store-950 border-store-800 text-store-400 hover:border-orange-400/50'
                           }`}
                         >
                            <Star className={`w-5 h-5 ${selectedProduct.isFeatured && 'fill-current'}`} />
                            {selectedProduct.isFeatured ? 'Revoke Highlight' : 'Promote Grid'}
                         </button>
                          <button 
                            onClick={() => setDeleteConfirmId(selectedProduct._id)}
                            className="p-5 bg-red-500/10 border-2 border-red-500/20 text-red-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-3"
                          >
                            <Trash2 className="w-5 h-5" /> Purge Catalog Item
                         </button>
                      </div>
                      {selectedProduct.arModelUrl && (
                        <button className="w-full p-5 bg-store-800 border-2 border-store-700 text-store-200 rounded-2xl font-black text-xs uppercase tracking-widest hover:border-accent/40 hover:text-accent transition-all flex items-center justify-center gap-3">
                           <ExternalLink className="w-5 h-5" /> Inspect Augmented Asset (AR)
                        </button>
                      )}
                   </div>
                </div>

                <div className="p-8 border-t border-store-800 bg-store-950/40 flex gap-4">
                   <button onClick={() => setSelectedProduct(null)} className="flex-1 p-5 bg-accent text-store-900 font-black text-sm rounded-2xl shadow-xl shadow-accent/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                      Close Intelligence Feed
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
 
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="absolute inset-0 bg-store-950/90 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md bg-store-900 border border-red-500/20 rounded-[2.5rem] shadow-2xl p-10 text-center"
            >
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-2xl font-display font-bold text-store-50 mb-4">Confirm Decommission</h2>
              <p className="text-store-400 text-sm mb-10">
                Are you certain you want to soft-delete this asset from the Nexus catalog? This action can be reversed by platform architects but will hidden from users immediately.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-4 bg-store-800 rounded-2xl text-xs font-black text-store-300 hover:bg-store-700 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={removeProduct}
                  className="flex-1 py-4 bg-red-500 rounded-2xl text-xs font-black text-white shadow-xl shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminProducts;
