import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  ShieldCheck, 
  UserPlus, 
  MoreVertical, 
  UserCheck, 
  UserX, 
  Mail, 
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldAlert,
  Save,
  Trash2,
  ExternalLink
} from 'lucide-react';

const AdminUsers = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterRole, setFilterRole] = useState('All');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [provisionData, setProvisionData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'User'
  });

  const fetchUsers = useCallback(async () => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setUsers(data);
      } else {
        setError(data.message || 'Failed to fetch users');
      }
    } catch (err) {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    const nameMatch = user.name.toLowerCase().includes(searchLower);
    const emailMatch = user.email.toLowerCase().includes(searchLower);
    const storeMatch = user.vendorDetails?.storeName?.toLowerCase().includes(searchLower);
    
    const roleMatch = filterRole === 'All' || user.role === filterRole;
    
    return (nameMatch || emailMatch || storeMatch) && roleMatch;
  });

  const handleUpdateUser = async (userId, updates) => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        fetchUsers();
        if (selectedUser?._id === userId) {
            const updatedData = await response.json();
            setSelectedUser(updatedData);
        }
      }
    } catch (err) {
      console.error('Error updating user:', err);
    }
  };

  const handleVendorStatus = (userId, status) => {
    handleUpdateUser(userId, { 
      vendorDetails: { status } 
    });
  };

  const handleDeleteUser = async () => {
    if (!deleteConfirmId) return;
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/users/${deleteConfirmId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchUsers();
        if (selectedUser?._id === deleteConfirmId) {
          setSelectedUser(null);
        }
        setDeleteConfirmId(null);
      }
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleProvisionStaff = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(provisionData)
      });
      if (response.ok) {
        fetchUsers();
        setIsProvisionModalOpen(false);
        setProvisionData({ name: '', email: '', password: '', role: 'User' });
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Provisioning failed');
      }
    } catch (err) {
      console.error('Error provisioning staff:', err);
    }
  };

  const handleRoleChange = (userId, newRole) => {
    handleUpdateUser(userId, { role: newRole });
  };

  return (
    <div className="space-y-8 pb-10 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-store-50">Global User Registry</h1>
          <p className="text-store-400 text-sm">Orchestrate user roles, verify vendor entities, and maintain platform security.</p>
        </div>
        <div className="flex gap-4">
          <button className="glass-panel border-store-800 text-store-300 px-6 py-3 rounded-2xl text-sm font-black flex items-center gap-2 hover:bg-store-800 transition-all">
            <Mail className="w-4 h-4 text-accent" /> System Broadcast
          </button>
          <button 
            onClick={() => setIsProvisionModalOpen(true)}
            className="btn-primary px-8 py-3.5 rounded-2xl text-sm font-black flex items-center gap-2 shadow-xl shadow-accent/10"
          >
            <UserPlus className="w-5 h-5" /> Provision Staff
          </button>
        </div>
      </div>

      {/* Directory Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Platform Users', val: users.length, trend: 'Verified', color: 'text-blue-400' },
           { label: 'Active Vendors', val: users.filter(u => u.role === 'Vendor' && u.vendorDetails?.status === 'Approved').length, trend: 'Vetted', color: 'text-purple-400' },
           { label: 'Awaiting Verification', val: users.filter(u => u.role === 'Vendor' && u.vendorDetails?.status === 'Pending').length, trend: 'Pending', color: 'text-orange-400' },
           { label: 'Platform Admins', val: users.filter(u => u.role === 'Admin').length, trend: 'Root', color: 'text-accent' },
         ].map((s, i) => (
           <div key={i} className="glass-panel p-5 rounded-3xl border-store-800 flex flex-col justify-between hover:border-store-700 transition-all">
              <div className="flex justify-between items-center mb-1">
                 <p className="text-[9px] font-black uppercase tracking-[0.2em] text-store-500">{s.label}</p>
                 <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded bg-store-900 border border-store-800 ${s.color}`}>
                   {s.trend}
                 </span>
              </div>
              <p className="text-2xl font-display font-bold text-white">{s.val}</p>
           </div>
         ))}
      </div>

      {/* Persistence Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-store-950/40 p-4 rounded-[2rem] border border-store-800/50 backdrop-blur-md">
        <div className="relative w-full sm:w-1/2">
           <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500" />
           <input 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full bg-store-900/50 border border-store-800 rounded-2xl py-3.5 pl-14 pr-6 text-sm focus:border-accent/40 focus:outline-none transition-all placeholder:text-store-600"
             placeholder="Query identity by name, email, or linked store..."
           />
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
           <select 
             value={filterRole}
             onChange={(e) => setFilterRole(e.target.value)}
             className="bg-store-900 border border-store-800 rounded-2xl py-3 px-6 text-xs font-black uppercase tracking-wider text-store-400 focus:border-accent/40 outline-none"
           >
              <option value="All">Filter: All Levels</option>
              <option value="Admin">Admin Access</option>
              <option value="Vendor">Vendor Partners</option>
              <option value="User">Standard Users</option>
           </select>
           <button className="flex items-center justify-center gap-2 px-5 py-3 bg-store-800 rounded-2xl text-sm font-bold text-store-400 border border-store-700 hover:text-white transition-all">
              <Filter className="w-5 h-5" />
           </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-panel rounded-[2.5rem] border-store-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto text-left">
          <table className="w-full">
            <thead>
              <tr className="bg-store-950/70 text-store-500 text-[10px] uppercase font-black tracking-[0.3em] border-b border-store-800">
                <th className="px-10 py-6">Unique Identity</th>
                <th className="px-10 py-6">Classification</th>
                <th className="px-10 py-6">Status Indicator</th>
                <th className="px-10 py-6">Registered</th>
                <th className="px-10 py-6 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-store-800/40">
              {filteredUsers.length > 0 ? filteredUsers.map((u) => {
                return (
                <tr key={u._id} className="hover:bg-accent/5 transition-all group cursor-pointer" onClick={() => setSelectedUser(u)}>
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-store-800 to-store-950 border border-store-700 flex items-center justify-center font-display font-bold text-accent shadow-lg group-hover:scale-110 transition-transform">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-store-50 group-hover:text-accent transition-colors text-lg tracking-tight">{u.name}</p>
                        <p className="text-[10px] text-store-500 font-mono lower-case opacity-70">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex flex-col">
                       <span className={`text-[10px] font-black uppercase tracking-wider ${u.role === 'Vendor' ? 'text-purple-400' : u.role === 'Admin' ? 'text-accent' : 'text-blue-400'}`}>
                          {u.role} Access
                       </span>
                       {u.vendorDetails?.storeName && <span className="text-[10px] text-store-600 font-bold uppercase mt-1">@ {u.vendorDetails.storeName}</span>}
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-1.5 rounded-xl border text-[9px] font-black uppercase tracking-[0.15em] flex items-center gap-2 w-fit ${
                      u.role !== 'Vendor' || (u.vendorDetails?.status === 'Approved')
                        ? 'bg-accent/10 text-accent border-accent/20' 
                        : u.vendorDetails?.status === 'Pending' 
                          ? 'bg-orange-400/10 text-orange-400 border-orange-400/20' 
                          : 'bg-red-400/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                    }`}>
                      {u.vendorDetails?.status === 'Approved' ? <CheckCircle2 className="w-3.5 h-3.5" /> : u.vendorDetails?.status === 'Rejected' ? <ShieldAlert className="w-3.5 h-3.5" /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                      {u.role === 'Vendor' ? u.vendorDetails?.status : 'Active'}
                    </span>
                  </td>
                  <td className="px-10 py-6 font-mono text-xs text-store-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                   <td className="px-10 py-6">
                    <div className="flex justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                      {u.role === 'Vendor' && u.vendorDetails?.status === 'Pending' && (
                        <>
                          <button 
                            onClick={() => handleVendorStatus(u._id, 'Approved')}
                            className="w-10 h-10 bg-accent/20 text-accent rounded-xl hover:bg-accent hover:text-store-950 transition-all flex items-center justify-center border border-accent/20" 
                            title="Accept Vendor"
                          >
                             <UserCheck className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleVendorStatus(u._id, 'Rejected')}
                            className="w-10 h-10 bg-red-400/20 text-red-400 rounded-xl hover:bg-red-400 hover:text-white transition-all flex items-center justify-center border border-red-400/20" 
                            title="Reject Vendor"
                          >
                             <UserX className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => setDeleteConfirmId(u._id)}
                        className="w-10 h-10 bg-store-800 text-red-400 rounded-xl hover:bg-red-400 hover:text-white transition-all flex items-center justify-center border border-store-700"
                        title="Delete User"
                      >
                         <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )}) : (
                <tr>
                  <td colSpan="5" className="px-10 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Users className="w-12 h-12 text-store-700" />
                      <p className="font-display font-medium text-store-400">No identities match the current query parameters.</p>
                      <button 
                        onClick={() => {setSearchTerm(''); setFilterRole('All');}}
                        className="text-accent text-xs font-black uppercase tracking-widest hover:underline"
                      >
                        Reset All Protocols
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Management Slide-over */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[110] flex justify-end">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setSelectedUser(null)}
               className="absolute inset-0 bg-store-950/60 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ x: '100%' }}
               animate={{ x: 0 }}
               exit={{ x: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="relative w-full max-w-md bg-store-900 border-l border-store-800 shadow-2xl h-full flex flex-col"
             >
                <div className="p-8 border-b border-store-800 flex justify-between items-center bg-store-950/20">
                   <h2 className="text-xl font-display font-bold text-white uppercase tracking-wider">Account Control</h2>
                   <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-store-800 rounded-xl transition-colors">
                      <X className="w-6 h-6 text-store-400" />
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-12">
                   {/* Profile Summary */}
                   <div className="flex flex-col items-center text-center">
                      <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-accent/20 to-store-800 border-2 border-accent/30 flex items-center justify-center text-4xl font-display font-bold text-accent mb-6 shadow-[0_20px_40px_-15px_rgba(193,255,0,0.2)]">
                         {selectedUser.name.charAt(0)}
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-1">{selectedUser.name}</h3>
                      <p className="text-sm text-store-500 font-mono mb-6">{selectedUser.email}</p>
                      
                      <div className="flex gap-2">
                         <span className="px-4 py-1.5 bg-store-800 border border-store-700 rounded-full text-[10px] font-black uppercase text-store-300">ID: {selectedUser.id}992X</span>
                         <span className="px-4 py-1.5 bg-store-800 border border-store-700 rounded-full text-[10px] font-black uppercase text-store-300">Global Rank: #1,204</span>
                      </div>
                   </div>

                    {/* Role Management */}
                    <div className="space-y-4">
                       <label className="text-[10px] font-black uppercase tracking-[0.3em] text-store-600 block px-1">Access Level Authorization</label>
                       <div className="grid grid-cols-1 gap-3">
                          {['User', 'Vendor', 'Admin'].map(role => (
                            <button 
                              key={role}
                              onClick={() => handleRoleChange(selectedUser._id, role)}
                              className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${
                                selectedUser.role === role 
                                ? 'bg-accent/10 border-accent/40 text-accent shadow-[0_0_20px_rgba(193,255,0,0.05)]' 
                                : 'bg-store-950/50 border-store-800 text-store-500 hover:border-store-700'
                              }`}
                            >
                               <div className="flex items-center gap-3">
                                  <ShieldCheck className={`w-5 h-5 ${selectedUser.role === role ? 'text-accent' : 'text-store-700'}`} />
                                  <span className="font-bold">{role} Access</span>
                               </div>
                               {selectedUser.role === role && <CheckCircle2 className="w-5 h-5" />}
                            </button>
                          ))}
                       </div>
                    </div>

                     {/* Quick Actions */}
                    <div className="space-y-4">
                       <label className="text-[10px] font-black uppercase tracking-[0.3em] text-store-600 block px-1">Platform Restrictions</label>
                       <div className="space-y-3">
                          {selectedUser.role === 'Vendor' && selectedUser.vendorDetails?.status === 'Pending' && (
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleVendorStatus(selectedUser._id, 'Approved')}
                                className="flex-1 p-4 bg-accent text-store-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                              >
                                 <UserCheck className="w-5 h-5" /> Accept Vendor
                              </button>
                              <button 
                                onClick={() => handleVendorStatus(selectedUser._id, 'Rejected')}
                                className="flex-1 p-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-3"
                              >
                                 <UserX className="w-5 h-5" /> Reject Vendor
                              </button>
                            </div>
                          )}
                         <button 
                           onClick={() => setDeleteConfirmId(selectedUser._id)}
                           className="w-full p-4 bg-store-800 text-store-100 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-3 border border-store-700 text-red-400"
                         >
                            <Trash2 className="w-5 h-5" /> Purge Account Data
                         </button>
                      </div>
                   </div>
                </div>

                <div className="p-8 border-t border-store-800 bg-store-950/40 flex gap-4">
                   <button className="flex-1 p-4 glass-panel border-store-800 text-store-400 font-bold text-sm rounded-xl hover:text-white transition-all flex items-center justify-center gap-2">
                      <ExternalLink className="w-4 h-4" /> Activity Logs
                   </button>
                   <button onClick={() => setSelectedUser(null)} className="flex-1 p-4 bg-accent text-store-900 font-black text-sm rounded-xl shadow-lg shadow-accent/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                      <Save className="w-4 h-4" /> Save Changes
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
                Are you certain you want to soft-delete this identity from the Nexus registry? This action will restrict their access immediately.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-4 bg-store-800 rounded-2xl text-xs font-black text-store-300 hover:bg-store-700 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteUser}
                  className="flex-1 py-4 bg-red-500 rounded-2xl text-xs font-black text-white shadow-xl shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Provision Staff Modal */}
      <AnimatePresence>
        {isProvisionModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProvisionModalOpen(false)}
              className="absolute inset-0 bg-store-950/90 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg bg-store-900 border border-store-800 rounded-[2.5rem] shadow-2xl p-10 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-accent" />
              
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h2 className="text-2xl font-display font-bold text-store-50">Provision Staff</h2>
                  <p className="text-store-500 text-xs mt-1 uppercase tracking-widest font-black">Identity Deployment Protocol</p>
                </div>
                <button 
                  onClick={() => setIsProvisionModalOpen(false)}
                  className="p-2 hover:bg-store-800 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6 text-store-500" />
                </button>
              </div>

              <form onSubmit={handleProvisionStaff} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-store-500 px-1">Full Identity</label>
                  <input 
                    type="text"
                    required
                    value={provisionData.name}
                    onChange={(e) => setProvisionData({...provisionData, name: e.target.value})}
                    placeholder="Enter full legal name..."
                    className="w-full bg-store-950 border border-store-800 rounded-2xl py-4 px-6 text-sm focus:border-accent focus:outline-none transition-all placeholder:text-store-700"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-store-500 px-1">Neural Address (Email)</label>
                  <input 
                    type="email"
                    required
                    value={provisionData.email}
                    onChange={(e) => setProvisionData({...provisionData, email: e.target.value})}
                    placeholder="name@nexus.core"
                    className="w-full bg-store-950 border border-store-800 rounded-2xl py-4 px-6 text-sm focus:border-accent focus:outline-none transition-all placeholder:text-store-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-store-500 px-1">Access Key</label>
                    <input 
                      type="password"
                      required
                      value={provisionData.password}
                      onChange={(e) => setProvisionData({...provisionData, password: e.target.value})}
                      placeholder="••••••••"
                      className="w-full bg-store-950 border border-store-800 rounded-2xl py-4 px-6 text-sm focus:border-accent focus:outline-none transition-all placeholder:text-store-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-store-500 px-1">Classification Role</label>
                    <select 
                      value={provisionData.role}
                      onChange={(e) => setProvisionData({...provisionData, role: e.target.value})}
                      className="w-full bg-store-950 border border-store-800 rounded-2xl py-4 px-6 text-sm focus:border-accent focus:outline-none transition-all text-store-200"
                    >
                      <option value="User">Standard User</option>
                      <option value="Vendor">Vendor Partner</option>
                      <option value="Admin">System Admin</option>
                    </select>
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    type="submit"
                    className="w-full py-5 bg-accent text-store-950 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-accent/10 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5" /> Initialize Account Provisioning
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminUsers;
