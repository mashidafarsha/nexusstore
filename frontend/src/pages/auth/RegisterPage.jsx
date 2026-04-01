import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Store, ArrowRight, ShieldCheck } from 'lucide-react';

const RegisterPage = () => {
  const [role, setRole] = useState('User'); // 'User' or 'Vendor'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    storeName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: role,
        ...(role === 'Vendor' && { storeName: formData.storeName })
      };

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('nexusToken', data.token);
        localStorage.setItem('nexusUser', JSON.stringify(data));
        
        // Dynamic redirection based on role
        if (data.role === 'Vendor') {
          navigate('/vendor/dashboard');
        } else {
          navigate('/');
        }
      } else {
        setError(data.message || 'Registration failed');
      }
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full pb-10">
      <div className="mb-8">
        <h2 className="text-3xl font-display font-semibold mb-3">Join NexusStore</h2>
        <p className="text-store-400">Create an account to unlock the future of shopping.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <button
            type="button"
            onClick={() => setRole('User')}
            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-300 ${
              role === 'User' 
                ? 'bg-store-800 border-accent/50 text-white shadow-[0_0_15px_rgba(193,255,0,0.05)]' 
                : 'bg-transparent border-store-800 text-store-400 hover:bg-store-800/50 hover:text-store-300'
            }`}
          >
            <User className={`w-6 h-6 ${role === 'User' ? 'text-accent' : ''}`} />
            <span className="font-medium">Customer</span>
          </button>
          
          <button
            type="button"
            onClick={() => setRole('Vendor')}
            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-300 relative overflow-hidden ${
              role === 'Vendor' 
                ? 'bg-store-800 border-accent/50 text-white shadow-[0_0_15px_rgba(193,255,0,0.05)]' 
                : 'bg-transparent border-store-800 text-store-400 hover:bg-store-800/50 hover:text-store-300'
            }`}
          >
            {role === 'Vendor' && (
              <div className="absolute top-0 right-0 w-16 h-16 bg-accent/10 blur-xl rounded-full"></div>
            )}
            <Store className={`w-6 h-6 ${role === 'Vendor' ? 'text-accent' : ''}`} />
            <span className="font-medium">Vendor</span>
          </button>
        </div>

        {/* Dynamic Form Fields */}
        <motion.div
           key={role}
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.3 }}
           className="space-y-5"
        >
          <div className="space-y-2">
            <label className="text-sm font-medium text-store-300 block ml-1">Full Name</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-store-500 group-focus-within:text-accent transition-colors">
                <User className="w-5 h-5" />
              </div>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                type="text"
                required
                className="input-field pl-12"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-store-300 block ml-1">Email address</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-store-500 group-focus-within:text-accent transition-colors">
                <Mail className="w-5 h-5" />
              </div>
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                required
                className="input-field pl-12"
                placeholder="name@example.com"
              />
            </div>
          </div>

          {role === 'Vendor' && (
             <div className="space-y-2">
               <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-medium text-store-300 block">Store Name</label>
                  <span className="text-xs text-accent/70 flex items-center gap-1"><ShieldCheck className="w-3 h-3"/> Requires approval</span>
               </div>
               <div className="relative group">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-store-500 group-focus-within:text-accent transition-colors">
                   <Store className="w-5 h-5" />
                 </div>
                 <input
                   name="storeName"
                   value={formData.storeName}
                   onChange={handleChange}
                   type="text"
                   required={role === 'Vendor'}
                   className="input-field pl-12"
                   placeholder="Your Brand Name"
                 />
               </div>
             </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-store-300 block ml-1">Password</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-store-500 group-focus-within:text-accent transition-colors">
                <Lock className="w-5 h-5" />
              </div>
              <input
                name="password"
                value={formData.password}
                onChange={handleChange}
                type="password"
                required
                className="input-field pl-12"
                placeholder="Create a strong password"
              />
            </div>
          </div>
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 group mt-6 disabled:opacity-70"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
          {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
        </motion.button>
      </form>

      <div className="mt-8 text-center bg-store-800/30 rounded-xl p-4 border border-store-800">
        <p className="text-store-400 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-white font-medium hover:text-accent transition-colors">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
