import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Shield, 
  Calendar, 
  Edit3, 
  Camera, 
  Check, 
  X,
  ArrowRight
} from 'lucide-react';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  useEffect(() => {
    const userData = localStorage.getItem('nexusUser');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setFormData({
        name: parsedUser.name || '',
        email: parsedUser.email || '',
      });
    }
  }, []);

  const handleUpdate = (e) => {
    e.preventDefault();
    // In a real app, this would be an API call
    const updatedUser = { ...user, ...formData };
    localStorage.setItem('nexusUser', JSON.stringify(updatedUser));
    setUser(updatedUser);
    setIsEditing(false);
    // Trigger storage event for Navbar sync
    window.dispatchEvent(new Event('storage'));
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Profile header */}
        <div className="relative mb-12">
          <div className="h-48 rounded-[3rem] bg-gradient-to-r from-accent/20 to-store-800 border border-store-700/50 overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
          </div>
          
          <div className="absolute -bottom-10 left-12 flex items-end gap-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-[2.5rem] bg-store-900 border-4 border-store-800 p-1">
                <div className="w-full h-full rounded-[2rem] bg-store-800 flex items-center justify-center overflow-hidden">
                  <User className="w-16 h-16 text-store-600" />
                </div>
              </div>
              <button className="absolute bottom-2 right-2 p-2 bg-accent text-store-900 rounded-xl shadow-lg hover:scale-110 transition-transform">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            
            <div className="pb-4">
              <h1 className="text-3xl font-display font-bold text-store-50 mb-1">{user.name}</h1>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-widest rounded-full">
                  {user.role} Status
                </span>
                <span className="text-store-500 text-xs flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Access granted since 2024
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-20">
          
          {/* Sidebar Stats */}
          <div className="space-y-6">
            <div className="p-8 rounded-[2rem] bg-store-800 border border-store-700 shadow-xl">
              <h3 className="text-sm font-black text-store-500 uppercase tracking-widest mb-6">Account Metrics</h3>
              <div className="space-y-6">
                <div>
                  <p className="text-2xl font-black text-store-50">12</p>
                  <p className="text-[10px] text-store-400 font-bold uppercase tracking-wider">Acquired Assets</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-store-50">4</p>
                  <p className="text-[10px] text-store-400 font-bold uppercase tracking-wider">Active Credits</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-store-50">0</p>
                  <p className="text-[10px] text-store-400 font-bold uppercase tracking-wider">System Violations</p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-[2rem] bg-store-800 border border-store-700 shadow-xl">
               <h3 className="text-sm font-black text-store-500 uppercase tracking-widest mb-4">Quick Protocols</h3>
               <div className="space-y-3">
                 <button className="w-full p-4 bg-store-900/50 rounded-xl text-xs font-bold text-store-300 hover:text-accent border border-store-700/50 flex items-center justify-between group transition-all">
                    Reset Security Phrase <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                 </button>
                 <button className="w-full p-4 bg-store-900/50 rounded-xl text-xs font-bold text-store-300 hover:text-accent border border-store-700/50 flex items-center justify-between group transition-all">
                    Two-Factor Auth <span className="text-[8px] bg-store-700 px-2 py-1 rounded text-store-500">OFF</span>
                 </button>
               </div>
            </div>
          </div>

          {/* Main Info Area */}
          <div className="lg:col-span-2">
            <div className="p-10 rounded-[3rem] bg-store-800 border border-store-700 shadow-2xl">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-xl font-display font-bold text-store-50 flex items-center gap-3">
                  <Shield className="text-accent" />
                  Core Identity Data
                </h2>
                {!isEditing ? (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-store-900 border border-store-700 text-store-300 rounded-xl text-xs font-bold hover:border-accent transition-all"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="p-2 bg-store-900 border border-store-700 text-red-400 rounded-xl hover:bg-red-400/10 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={handleUpdate}
                      className="p-2 bg-accent text-store-900 rounded-xl hover:scale-105 transition-all"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <div className="input-group">
                  <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Display Designation</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500" />
                    <input 
                      disabled={!isEditing}
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className={`w-full bg-store-900/50 border border-store-700/50 rounded-2xl py-4 pl-12 pr-6 text-store-50 outline-none transition-all ${isEditing ? 'focus:border-accent ring-1 ring-accent/0 focus:ring-accent/10' : 'opacity-75 cursor-not-allowed'}`}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Digital Communication Node</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500" />
                    <input 
                      disabled={!isEditing}
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className={`w-full bg-store-900/50 border border-store-700/50 rounded-2xl py-4 pl-12 pr-6 text-store-50 outline-none transition-all ${isEditing ? 'focus:border-accent ring-1 ring-accent/0 focus:ring-accent/10' : 'opacity-75 cursor-not-allowed'}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div className="input-group">
                    <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Access Level</label>
                    <div className="p-4 bg-store-900/30 border border-store-700/30 rounded-2xl text-store-400 text-sm font-bold flex items-center gap-3">
                      <Shield className="w-4 h-4 text-accent/50" />
                      {user.role}
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">System Integrity</label>
                    <div className="p-4 bg-store-900/30 border border-store-700/30 rounded-2xl text-store-400 text-sm font-bold flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#C1FF00] shadow-[0_0_10px_#C1FF00]" />
                      Nominal / Verified
                    </div>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="mt-12 p-6 bg-accent/5 border border-accent/20 rounded-2xl">
                   <p className="text-[10px] text-accent font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                     <Edit3 className="w-3 h-3" /> Protocol Update Active
                   </p>
                   <p className="text-xs text-store-400 leading-relaxed">
                     Changes to your identity data will be broadcasted across the Nexus network immediately. Ensure all fields reflect your current offline coordinates.
                   </p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
