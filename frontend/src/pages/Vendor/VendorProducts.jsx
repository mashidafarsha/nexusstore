import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye, 
  Package, 
  Tag, 
  TrendingUp,
  AlertCircle,
  X,
  Upload,
  DollarSign,
  Box,
  CheckCircle2
} from 'lucide-react';

const VendorProducts = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    countInStock: '',
    imageUrl: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products/vendor/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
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
  }, [fetchProducts]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      const token = localStorage.getItem('nexusToken');
      const data = new FormData();
      
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      
      if (selectedFile) {
        data.append('image', selectedFile);
      }

      const url = isEditMode 
        ? `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products/${editingId}`
        : `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products`;
      
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: data
      });

      if (response.ok) {
        setIsAddModalOpen(false);
        fetchProducts();
        resetForm();
      }
    } catch (err) {
      console.error('Error saving product:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProduct = async () => {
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
        setDeleteConfirmId(null);
        fetchProducts();
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const openDeleteConfirm = (id) => {
    setDeleteConfirmId(id);
  };

  const openEditModal = (product) => {
    setIsEditMode(true);
    setEditingId(product._id);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category,
      countInStock: product.countInStock,
      imageUrl: product.imageUrl,
    });
    setIsAddModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      description: '',
      category: '',
      countInStock: '',
      imageUrl: '',
    });
    setSelectedFile(null);
    setIsEditMode(false);
    setEditingId(null);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Published': return 'bg-accent/10 text-accent border-accent/20';
      case 'Low Stock': return 'bg-orange-400/10 text-orange-400 border-orange-400/20';
      case 'Out of Stock': return 'bg-red-400/10 text-red-400 border-red-400/20';
      default: return 'bg-store-800 text-store-400 border-store-700';
    }
  };

  return (
    <div className="space-y-8 pb-10 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-store-50">Product Inventory</h1>
          <p className="text-store-400 text-sm">Create, manage, and scale your product catalog across the NexusStore.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsAddModalOpen(true); }}
          className="btn-primary px-8 py-3.5 rounded-2xl text-sm font-black flex items-center gap-2 shadow-[0_10px_30px_-10px_rgba(193,255,0,0.3)] hover:scale-105 transition-all"
        >
          <Plus className="w-5 h-5" /> Add New Product
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Active Listings', val: products.filter(p => p.status === 'Published').length, icon: Package, color: 'text-blue-400' },
           { label: 'Restock Required', val: products.filter(p => p.countInStock < 10).length, icon: AlertCircle, color: 'text-red-400' },
           { label: 'Platform Sales', val: '$0', icon: TrendingUp, color: 'text-accent' },
         ].map((s, i) => (
           <motion.div 
             key={i} 
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: i * 0.1 }}
             className="glass-panel p-6 rounded-3xl border-store-800 flex items-center gap-5 hover:border-store-700 transition-all group"
           >
              <div className={`p-4 rounded-2xl bg-store-900 group-hover:scale-110 transition-transform ${s.color}`}>
                 <s.icon className="w-6 h-6" />
              </div>
              <div>
                 <p className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 mb-1">{s.label}</p>
                 <p className="text-3xl font-display font-bold text-store-50">{s.val}</p>
              </div>
           </motion.div>
         ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-store-950/40 p-4 rounded-[2rem] border border-store-800/50 backdrop-blur-md">
        <div className="relative w-full sm:w-1/2">
           <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500" />
           <input 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full bg-store-900/50 border border-store-800 rounded-2xl py-3.5 pl-14 pr-6 text-sm focus:border-accent/40 focus:outline-none transition-all placeholder:text-store-600"
             placeholder="Search by product name, SKU, or category..."
           />
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
           <select 
             value={selectedCategory}
             onChange={(e) => setSelectedCategory(e.target.value)}
             className="flex-1 sm:flex-none px-6 py-3.5 bg-store-800 rounded-2xl text-xs font-black text-store-300 hover:text-white transition-all border border-store-700 focus:outline-none focus:border-accent/40 appearance-none cursor-pointer"
           >
              <option value="All">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Apparel">Apparel</option>
              <option value="Home">Home</option>
              <option value="Accessories">Accessories</option>
           </select>
        </div>
      </div>

      {/* Product Table */}
      <div className="glass-panel rounded-[2.5rem] border-store-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-store-950/70 text-store-500 text-[10px] uppercase font-black tracking-[0.3em] border-b border-store-800">
                <th className="px-10 py-6">Identity & Portfolio</th>
                <th className="px-10 py-6 text-center">In-Stock</th>
                <th className="px-10 py-6">Value</th>
                <th className="px-10 py-6">Visibility</th>
                <th className="px-10 py-6 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-store-800/40">
               {filteredProducts.map((p) => (
                <tr key={p._id} className="hover:bg-accent/5 transition-all group">
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-store-800 bg-store-950 shadow-inner group-hover:border-accent/30 transition-colors">
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-110" />
                      </div>
                      <div>
                        <p className="font-display font-bold text-store-50 text-lg tracking-tight group-hover:text-accent transition-colors">{p.name}</p>
                        <p className="text-[10px] text-store-500 font-mono mt-1 opacity-70">NS-SKU-{p._id.slice(-6)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex flex-col items-center">
                       <div className={`text-lg font-black ${p.countInStock > 10 ? 'text-store-100' : p.countInStock > 0 ? 'text-orange-400' : 'text-red-500'}`}>
                          {p.countInStock}
                       </div>
                       <div className="w-16 h-1.5 bg-store-800 rounded-full mt-2 overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(p.countInStock, 100)}%` }}
                            className={`h-full ${p.countInStock > 10 ? 'bg-accent' : p.countInStock > 0 ? 'bg-orange-400' : 'bg-red-500'}`}
                          />
                       </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex flex-col">
                       <span className="text-xl font-display font-black text-white">${p.price}</span>
                       <span className="text-[10px] text-store-500 uppercase font-black tracking-widest mt-1">SRP Premium</span>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-1.5 rounded-xl border text-[9px] font-black uppercase tracking-widest ${getStatusStyle(p.status)} shadow-lg`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex justify-end gap-3">
                      <button 
                        onClick={() => openEditModal(p)}
                        className="w-10 h-10 flex items-center justify-center bg-store-800 text-store-400 hover:text-accent hover:bg-accent/10 rounded-xl transition-all border border-store-700"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => openDeleteConfirm(p._id)}
                        className="w-10 h-10 flex items-center justify-center bg-store-800 text-store-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all border border-store-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-store-950/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-store-900 border border-store-800 rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-store-50">
                      {isEditMode ? 'Modify Nexus Asset' : 'Add Nexus Product'}
                    </h2>
                    <p className="text-store-400 text-sm mt-1">
                      {isEditMode ? 'Update technical specs and inventory metrics.' : 'Fill in the technical specs and marketing details.'}
                    </p>
                  </div>
                  <button onClick={() => setIsAddModalOpen(false)} className="p-3 bg-store-800 rounded-2xl hover:bg-store-700 transition-colors">
                    <X className="w-6 h-6 text-store-400" />
                  </button>
                </div>

                <form className="space-y-6" onSubmit={handleAddProduct}>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2 col-span-2">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 ml-1">Product Designation</label>
                       <input 
                         required
                         value={formData.name}
                         onChange={(e) => setFormData({...formData, name: e.target.value})}
                         className="w-full bg-store-950 border border-store-800 rounded-2xl p-4 text-store-50 focus:border-accent/50 focus:outline-none" 
                         placeholder="e.g. Aero Sneakers V3" 
                       />
                    </div>
                    <div className="space-y-2 col-span-2">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 ml-1">Narrative Description</label>
                       <textarea 
                         required
                         value={formData.description}
                         onChange={(e) => setFormData({...formData, description: e.target.value})}
                         className="w-full bg-store-950 border border-store-800 rounded-2xl p-4 text-store-50 focus:border-accent/50 focus:outline-none min-h-[100px]" 
                         placeholder="Technical description of the asset..." 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 ml-1">Unit Valuation ($)</label>
                       <div className="relative">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
                          <input 
                            required
                            type="number" 
                            value={formData.price}
                            onChange={(e) => setFormData({...formData, price: e.target.value})}
                            className="w-full bg-store-950 border border-store-800 rounded-2xl py-4 pl-12 pr-4 text-store-50 focus:border-accent/50 focus:outline-none" 
                            placeholder="0.00" 
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 ml-1">Allocated Inventory</label>
                       <div className="relative">
                          <Box className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                          <input 
                            required
                            type="number" 
                            value={formData.countInStock}
                            onChange={(e) => setFormData({...formData, countInStock: e.target.value})}
                            className="w-full bg-store-950 border border-store-800 rounded-2xl py-4 pl-12 pr-4 text-store-50 focus:border-accent/50 focus:outline-none" 
                            placeholder="Quantity" 
                          />
                       </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 ml-1">Category Classification</label>
                    <select 
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full bg-store-950 border border-store-800 rounded-2xl p-4 text-store-50 focus:border-accent/50 focus:outline-none"
                    >
                       <option value="">Select Category</option>
                       <option value="Electronics">Electronics</option>
                       <option value="Apparel">Apparel</option>
                       <option value="Home">Home</option>
                       <option value="Accessories">Accessories</option>
                    </select>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500 ml-1">Asset Visualization</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* File Upload */}
                      <div className="relative">
                        <input 
                          type="file" 
                          id="product-image"
                          className="hidden" 
                          onChange={(e) => setSelectedFile(e.target.files[0])}
                          accept="image/*"
                        />
                        <label 
                          htmlFor="product-image"
                          className="flex flex-col items-center justify-center gap-3 p-6 bg-store-950 border-2 border-dashed border-store-800 rounded-2xl hover:border-accent/40 cursor-pointer transition-all group"
                        >
                           <Upload className={`w-8 h-8 ${selectedFile ? 'text-accent' : 'text-store-500'} group-hover:scale-110 transition-transform`} />
                           <span className="text-[10px] font-bold text-store-400">
                             {selectedFile ? selectedFile.name : 'Upload Direct Image'}
                           </span>
                        </label>
                      </div>
                      
                      {/* URL Fallback */}
                      <div className="flex flex-col justify-end">
                        <input 
                          value={formData.imageUrl}
                          onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                          className="w-full bg-store-950 border border-store-800 rounded-2xl p-4 text-store-50 focus:border-accent/50 focus:outline-none text-xs" 
                          placeholder="Or paste image URL..." 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 flex gap-4">
                     <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 px-8 py-4 bg-store-800 rounded-2xl text-sm font-black text-store-300 hover:bg-store-700 transition-all">
                        Cancel Build
                     </button>
                      <button 
                        type="submit" 
                        disabled={isUploading}
                        className={`flex-1 px-8 py-4 bg-accent text-store-900 rounded-2xl text-sm font-black shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {isUploading ? (
                          <div className="w-5 h-5 border-2 border-store-900/30 border-t-store-900 rounded-full animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5" />
                        )}
                        {isUploading ? 'Processing...' : 'Deploy Listing'}
                      </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
 
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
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
                Are you certain you want to permanently remove this asset from the Nexus network? This action cannot be undone.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-4 bg-store-800 rounded-2xl text-xs font-black text-store-300 hover:bg-store-700 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteProduct}
                  className="flex-1 py-4 bg-red-500 rounded-2xl text-xs font-black text-white shadow-xl shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Decommission
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default VendorProducts;
