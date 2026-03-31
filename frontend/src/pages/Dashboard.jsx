import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, User as UserIcon, Store, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('nexusUser');
    if (!userData) {
      navigate('/login');
    } else {
      setUser(JSON.parse(userData));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('nexusToken');
    localStorage.removeItem('nexusUser');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-store-900 text-store-50 flex items-center justify-center p-4">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-store-800/50 backdrop-blur-xl border border-store-700/50 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[#C1FF00]/5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-12">
            <div>
              <h1 className="text-4xl font-display font-medium mb-2">Welcome, {user.name}</h1>
              <p className="text-store-400">You are logged in to NexusStore.</p>
            </div>
            
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-colors border border-red-500/20 text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Account Details Panel */}
            <div className="glass-panel p-6 rounded-xl flex items-start gap-4">
               <div className="p-3 bg-store-800 rounded-lg">
                  <UserIcon className="w-6 h-6 text-[#C1FF00]" />
               </div>
               <div>
                  <h3 className="text-sm font-medium text-store-300 mb-1">Account Information</h3>
                  <p className="font-medium">{user.email}</p>
                  <p className="text-xs text-store-400 mt-1 uppercase tracking-wider">{user.role}</p>
               </div>
            </div>

            {/* Role Specific Panel */}
            <div className={`glass-panel p-6 rounded-xl border flex items-start gap-4 ${user.role === 'Admin' ? 'border-[#C1FF00]/30' : 'border-store-700'}`}>
               <div className="p-3 bg-store-800 rounded-lg">
                  {user.role === 'Vendor' && <Store className="w-6 h-6 text-blue-400" />}
                  {user.role === 'Admin' && <ShieldAlert className="w-6 h-6 text-[#C1FF00]" />}
                  {user.role === 'User' && <UserIcon className="w-6 h-6 text-purple-400" />}
               </div>
               <div>
                  <h3 className="text-sm font-medium text-store-300 mb-1">Current Role Status</h3>
                  <p className="font-medium">
                     {user.role === 'Admin' && 'Full System Access Granted'}
                     {user.role === 'Vendor' && 'Vendor Dashboard Pending'}
                     {user.role === 'User' && 'Customer Features Active'}
                  </p>
               </div>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
