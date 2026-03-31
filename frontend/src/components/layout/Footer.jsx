import { Link } from 'react-router-dom';
import { 
  Twitter, 
  Github, 
  Instagram, 
  ArrowRight,
  ShieldCheck,
  Globe,
  Zap
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-store-950 border-t border-store-800 pt-24 pb-12 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-64 h-64 bg-accent/5 blur-[120px] rounded-full -translate-x-1/2 -translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          
          {/* Brand & Newsletter */}
          <div className="lg:col-span-1 space-y-8">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20 group-hover:rotate-12 transition-transform">
                <ShieldCheck className="text-store-950 w-6 h-6" />
              </div>
              <span className="text-2xl font-display font-medium text-store-50 tracking-tight">Nexus<span className="text-accent italic">Store</span></span>
            </Link>
            <p className="text-sm text-store-400 leading-relaxed">
              Elevating the digital commerce experience through high-fidelity assets and secure Prime protocols.
            </p>
            <div className="relative group/input">
              <input 
                type="email" 
                placeholder="Subscribe to Signals" 
                className="w-full bg-store-900 border border-store-800 rounded-2xl px-6 py-4 text-xs text-store-100 outline-none focus:border-accent transition-all"
              />
              <button className="absolute right-2 top-2 bottom-2 aspect-square bg-accent text-store-950 rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-accent/20">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-8">
             <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500">Market Grid</h4>
             <ul className="space-y-4 text-sm font-bold text-store-300">
               <li><Link to="/shop" className="hover:text-accent transition-colors">Digital Assets</Link></li>
               <li><Link to="/shop" className="hover:text-accent transition-colors">Physical Entities</Link></li>
               <li><Link to="/shop" className="hover:text-accent transition-colors">Nexus Prime</Link></li>
               <li><Link to="/shop" className="hover:text-accent transition-colors">Limited Access</Link></li>
             </ul>
          </div>

          {/* Service */}
          <div className="space-y-8">
             <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500">Protocols</h4>
             <ul className="space-y-4 text-sm font-bold text-store-300">
               <li><Link to="/support" className="hover:text-accent transition-colors">Arbitration Network</Link></li>
               <li><Link to="/support" className="hover:text-accent transition-colors">Asset Identity</Link></li>
               <li><Link to="/support" className="hover:text-accent transition-colors">Logistics Node</Link></li>
               <li><Link to="/support" className="hover:text-accent transition-colors">Developer API</Link></li>
             </ul>
          </div>

          {/* Network Stat */}
          <div className="space-y-8">
             <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-store-500">Global Status</h4>
             <div className="p-6 rounded-3xl bg-store-900 border border-store-800 space-y-4">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                      <span className="text-[10px] text-store-100 uppercase font-black">Grid Online</span>
                   </div>
                   <span className="text-[10px] text-store-500 font-mono">99.98%</span>
                </div>
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <Zap className="w-3 h-3 text-accent" />
                      <span className="text-[10px] text-store-100 uppercase font-black">Sync Speed</span>
                   </div>
                   <span className="text-[10px] text-store-500 font-mono">12ms</span>
                </div>
                <Globe className="w-full h-8 text-store-800 opacity-20" />
             </div>
          </div>
        </div>

        <div className="pt-12 border-t border-store-800/50 flex flex-col md:flex-row justify-between items-center gap-8">
           <p className="text-[10px] font-bold text-store-500 uppercase tracking-widest">© 2026 NexusStore Grid Enterprise. All rights reserved.</p>
           <div className="flex items-center gap-6">
              <Twitter className="w-5 h-5 text-store-500 hover:text-accent cursor-pointer transition-colors" />
              <Github className="w-5 h-5 text-store-500 hover:text-accent cursor-pointer transition-colors" />
              <Instagram className="w-5 h-5 text-store-500 hover:text-accent cursor-pointer transition-colors" />
           </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
