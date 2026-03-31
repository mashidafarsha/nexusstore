import React from 'react';
import { motion } from 'framer-motion';
import { Outlet, Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-store-900 flex text-store-50 overflow-hidden font-sans">
      
      {/* Dynamic Visual Side (Left) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden">
        {/* Abstract Background Effects */}
        <div className="absolute inset-0 bg-store-900 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[120px] rounded-full mix-blend-screen animate-pulse-slow"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-store-600/30 blur-[150px] rounded-full mix-blend-screen"></div>
          {/* subtle grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>

        {/* Brand */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-store-900 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-white">NexusStore<span className="text-accent">.</span></span>
          </Link>
        </motion.div>

        {/* Hero Copy */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 max-w-lg"
        >
          <div className="inline-block px-3 py-1 mb-6 border border-store-700/50 rounded-full bg-store-800/50 backdrop-blur-md">
            <span className="text-sm font-medium text-store-300 uppercase tracking-wider">Next Gen E-Commerce</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-bold leading-[1.1] mb-6 lowercase">
            shop the <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-store-400">impossible.</span>
          </h1>
          <p className="text-store-300 text-lg md:text-xl font-light leading-relaxed">
            Experience AI-driven curation and AR visualization in a seamless, premium shopping environment.
          </p>
        </motion.div>
        
        {/* Footer info */}
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 1, delay: 0.6 }}
           className="relative z-10 flex gap-6 text-sm text-store-500 font-medium"
        >
          <span>© 2026 NexusStore</span>
          <Link to="#" className="hover:text-store-300 transition-colors">Privacy</Link>
          <Link to="#" className="hover:text-store-300 transition-colors">Terms</Link>
        </motion.div>
      </div>

      {/* Form Side (Right) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 xl:p-24 relative z-10 bg-store-900/50 backdrop-blur-sm lg:backdrop-blur-none lg:bg-transparent lg:border-l border-store-800">
        
        {/* Mobile Header (Shows only on mobile) */}
        <div className="absolute top-6 left-6 lg:hidden">
           <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-store-900">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">NexusStore</span>
          </Link>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <Outlet />
        </motion.div>
      </div>
      
    </div>
  );
};

export default AuthLayout;
