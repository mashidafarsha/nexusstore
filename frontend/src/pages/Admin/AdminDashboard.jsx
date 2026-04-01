import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Users, 
  ShieldCheck, 
  Globe, 
  CreditCard, 
  Activity, 
  MoreHorizontal, 
  UserCheck, 
  UserX, 
  ExternalLink, 
  TrendingUp, 
  ChevronRight,
  Loader2,
  CheckCircle2,
  X,
  AlertCircle,
  Download
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    revenue: 0,
    totalUsers: 0,
    verifiedVendors: 0,
    orderCount: 0
  });
  const [pendingVendors, setPendingVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem('nexusToken');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [usersRes, ordersRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/users`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders`, { headers })
      ]);

      const [users, orders] = await Promise.all([
        usersRes.json(),
        ordersRes.json()
      ]);

      if (usersRes.ok && ordersRes.ok) {
        const approvedVendors = users.filter(u => u.role === 'Vendor' && u.vendorDetails?.status === 'Approved');
        const pending = users.filter(u => u.role === 'Vendor' && u.vendorDetails?.status === 'Pending');
        const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

        setStats({
          revenue: totalRevenue,
          totalUsers: users.length,
          verifiedVendors: approvedVendors.length,
          orderCount: orders.length
        });
        setPendingVendors(pending);
      } else {
        setError('Failed to sync coordinates with Nexus Core.');
      }
    } catch (err) {
      setError('Connection to Nexus Registry lost.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleVendorStatus = async (userId, status) => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ vendorDetails: { status } })
      });
      if (response.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Error updating vendor status:', err);
    }
  };

  const handleExportReport = () => {
    const reportData = [
      ['Nexus Platform Status Report'],
      ['Generated On', new Date().toLocaleString()],
      [''],
      ['Platform Analytics'],
      ['Metric', 'Value', 'Status'],
      ['Platform Revenue', `$${stats.revenue.toLocaleString()}`, 'LIVE'],
      ['Global Citizens', stats.totalUsers.toLocaleString(), 'SYNCED'],
      ['Verified Partners', stats.verifiedVendors, 'MODERATED'],
      ['Neural Traffic', (stats.orderCount * 12).toLocaleString(), 'CALCULATED'],
      [''],
      ['Pending Verifications'],
      ['Entity Name', 'Email', 'Submission Date'],
      ...pendingVendors.map(v => [
        v.vendorDetails?.storeName || 'N/A',
        v.email,
        new Date(v.createdAt).toLocaleDateString()
      ])
    ];

    const csvContent = reportData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `nexus_system_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const platformStats = [
    { label: 'Platform Revenue', value: `$${stats.revenue.toLocaleString()}`, change: 'Real-time', icon: CreditCard, color: 'text-[#C1FF00]' },
    { label: 'Global Citizens', value: stats.totalUsers.toLocaleString(), change: 'Live Registry', icon: Users, color: 'text-blue-400' },
    { label: 'Verified Partners', value: stats.verifiedVendors.toString(), change: 'Vetted', icon: ShieldCheck, color: 'text-purple-400' },
    { label: 'Neural Traffic', value: `${(stats.orderCount * 12).toLocaleString()}`, change: 'Calculated', icon: Globe, color: 'text-orange-400' },
  ];

  return (
    <div className="space-y-8 pb-10">
      
      {/* Platform Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-store-50">System Overview</h1>
          <p className="text-store-400 text-sm">Real-time health monitoring and global platform oversight.</p>
        </div>
        <div className="flex gap-3">
          <button className="glass-panel border-store-800 text-store-300 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
            <Activity className="w-4 h-4" /> System Logs
          </button>
          <button 
            onClick={handleExportReport}
            className="btn-primary px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {platformStats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 rounded-2xl border-store-800 hover:border-store-700 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-store-800 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-store-400 text-[10px] font-bold uppercase tracking-widest">{stat.label}</h3>
                <p className="text-2xl font-display font-bold text-store-50">{stat.value}</p>
                <div className="flex items-center gap-1 mt-1">
                   <TrendingUp className="w-3 h-3 text-accent" />
                   <span className="text-[10px] font-bold text-accent">{stat.change}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Control Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Vendor Requests Table preview */}
        <div className="lg:col-span-2 glass-panel rounded-3xl border-store-800 overflow-hidden flex flex-col">
           <div className="p-8 border-b border-store-800 flex justify-between items-center">
              <div>
                 <h3 className="text-xl font-display font-bold text-store-50">Verification Queue</h3>
                 <p className="text-xs text-store-500 mt-1">Found {pendingVendors.length} items requiring administrator review.</p>
              </div>
              <Link to="/admin/orders" className="text-xs font-bold text-accent hover:underline flex items-center gap-1">
                 Order Registry <ChevronRight className="w-4 h-4" />
              </Link>
           </div>
           <div className="overflow-x-auto flex-1">
              <table className="w-full">
                 <thead>
                    <tr className="bg-store-950/30 text-store-500 text-left text-[10px] uppercase tracking-[0.2em]">
                       <th className="px-8 py-4 font-black">Vendor Entity</th>
                       <th className="px-8 py-4 font-black">Lifecycle</th>
                       <th className="px-8 py-4 font-black">Submission</th>
                       <th className="px-8 py-4 font-black text-right">Approval</th>
                    </tr>
                 </thead>
                  <tbody className="divide-y divide-store-800/30 text-sm">
                    {loading ? (
                      <tr>
                        <td colSpan="4" className="px-8 py-20 text-center">
                          <Loader2 className="w-8 h-8 text-accent animate-spin mx-auto mb-4" />
                          <p className="text-store-500 font-display font-medium">Synchronizing Verification Queue...</p>
                        </td>
                      </tr>
                    ) : pendingVendors.length > 0 ? (
                      pendingVendors.map((vendor) => (
                        <tr key={vendor._id} className="hover:bg-store-800/20 transition-colors group">
                           <td className="px-8 py-6">
                              <p className="font-bold text-store-50 group-hover:text-accent transition-colors">{vendor.vendorDetails.storeName}</p>
                              <p className="text-xs text-store-500 font-mono">{vendor.email}</p>
                           </td>
                           <td className="px-8 py-6">
                              <span className="px-2.5 py-1 bg-orange-400/5 text-orange-400 border border-orange-400/10 rounded-lg text-[9px] font-black uppercase tracking-wider">KYC_PENDING</span>
                           </td>
                           <td className="px-8 py-6 text-store-400 text-xs">{new Date(vendor.createdAt).toLocaleDateString()}</td>
                           <td className="px-8 py-6">
                              <div className="flex justify-end gap-2">
                                 <button 
                                   onClick={() => handleVendorStatus(vendor._id, 'Approved')}
                                   className="p-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500 hover:text-white transition-all"
                                   title="Approve"
                                 >
                                    <UserCheck className="w-4 h-4" />
                                 </button>
                                 <button 
                                   onClick={() => handleVendorStatus(vendor._id, 'Rejected')}
                                   className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                   title="Reject"
                                 >
                                    <UserX className="w-4 h-4" />
                                 </button>
                              </div>
                           </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-8 py-20 text-center">
                          <CheckCircle2 className="w-10 h-10 text-store-700 mx-auto mb-4" />
                          <p className="text-store-500 font-display font-medium">All identity protocols clear. Queue empty.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
              </table>
           </div>
        </div>

        {/* System Monitoring */}
        <div className="space-y-8">
           <div className="glass-panel p-8 rounded-3xl border-store-800">
              <h3 className="text-xl font-display font-bold text-store-50 mb-8 flex items-center gap-3">
                 <div className="p-2 rounded-lg bg-accent/20">
                    <Activity className="w-5 h-5 text-accent" />
                 </div>
                 Platform Health
              </h3>
              <div className="space-y-8">
                 {[
                   { label: 'API Gateway', val: '99.8%', color: 'bg-green-500', w: '99%' },
                   { label: 'Auth Load', val: 'Low (4%)', color: 'bg-accent', w: '4%' },
                   { label: 'DB Latency', val: '24ms', color: 'bg-blue-400', w: '12%' },
                 ].map((s, i) => (
                   <div key={i} className="space-y-3">
                      <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-store-400">
                         <span>{s.label}</span>
                         <span className="text-store-100">{s.val}</span>
                      </div>
                      <div className="w-full h-1.5 bg-store-800 rounded-full overflow-hidden">
                         <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: s.w }}
                           transition={{ duration: 1, delay: i * 0.2 }}
                           className={`h-full ${s.color}`} 
                         />
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="glass-panel p-8 rounded-3xl border-store-800 bg-store-950/50">
              <h3 className="text-lg font-display font-bold text-store-50 mb-3">Emergency Actions</h3>
              <p className="text-xs text-store-400 mb-6 leading-relaxed">System-wide triggers for cache clearing and database maintenance mode.</p>
              <div className="grid grid-cols-2 gap-4">
                 <button className="bg-store-900 border border-store-800 p-4 rounded-2xl text-[10px] font-black text-store-500 hover:text-white hover:border-store-600 transition-all flex flex-col items-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Purge Cache
                 </button>
                 <button className="bg-store-900 border border-store-800 p-4 rounded-2xl text-[10px] font-black text-store-500 hover:text-white hover:border-store-600 transition-all flex flex-col items-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Force Audit
                 </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
