import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ChevronRight,
  Bell,
  Search,
  ShoppingBag
} from 'lucide-react';

const DashboardLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const userData = localStorage.getItem('nexusUser');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('nexusToken');
    localStorage.removeItem('nexusUser');
    // Trigger storage event for Navbar sync
    window.dispatchEvent(new Event('storage'));
    navigate('/login');
  };

  const menuItems = {
    Admin: [
      { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
      { name: 'User Management', path: '/admin/users', icon: Users },
      { name: 'Product Oversight', path: '/admin/products', icon: Package },
      { name: 'Settings', path: '/admin/settings', icon: Settings },
    ],
    Vendor: [
      { name: 'Dashboard', path: '/vendor/dashboard', icon: LayoutDashboard },
      { name: 'My Products', path: '/vendor/products', icon: Package },
      { name: 'Orders', path: '/vendor/orders', icon: ShoppingBag },
      { name: 'Shop Settings', path: '/vendor/settings', icon: Settings },
    ]
  };

  const currentRole = user?.role || 'User';
  const links = menuItems[currentRole] || [];
  const showSidebar = links.length > 0;

  return (
    <div className="min-h-screen bg-store-900 flex text-store-50">
      
      {/* Sidebar */}
      {showSidebar && (
        <motion.aside 
          initial={false}
          animate={{ width: isSidebarOpen ? 280 : 80 }}
          className="fixed left-0 top-0 bottom-0 z-40 bg-store-950 border-r border-store-800 flex flex-col transition-all duration-300 ease-in-out"
        >
          {/* Toggle Button Inside Sidebar */}
          <div className="h-20 flex items-center px-6 border-b border-store-800 justify-between">
            <Link to="/" className={`flex items-center gap-3 transition-opacity ${!isSidebarOpen && 'opacity-0 invisible w-0'}`}>
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-store-900" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight">Nexus<span className="text-accent text-sm">.Dash</span></span>
            </Link>
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-store-800 rounded-lg transition-colors text-store-400 hover:text-white"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex-1 py-8 px-4 space-y-2">
            {links.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all group relative ${
                    isActive 
                      ? 'bg-accent/10 text-accent font-bold' 
                      : 'text-store-400 hover:bg-store-800/50 hover:text-store-100'
                  }`}
                >
                  <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-accent' : 'group-hover:text-accent'} transition-colors`} />
                  {isSidebarOpen && (
                    <motion.span 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm truncate"
                    >
                      {item.name}
                    </motion.span>
                  )}
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div 
                      layoutId="sidebar-active"
                      className="absolute left-0 top-2 bottom-2 w-1 bg-accent rounded-r-full"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="p-4 border-t border-store-800">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/5 transition-all group"
            >
              <LogOut className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
              {isSidebarOpen && <span className="text-sm font-medium">Log out</span>}
            </button>
          </div>
        </motion.aside>
      )}

      {/* Main Content Areas */}
      <main 
        className={`flex-1 flex flex-col transition-all duration-300 ${showSidebar ? (isSidebarOpen ? 'ml-[280px]' : 'ml-[80px]') : 'ml-0'}`}
      >
        {/* Topbar */}
        <header className="h-20 bg-store-900/50 backdrop-blur-xl border-b border-store-800 sticky top-0 z-30 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4 max-w-md w-full">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-store-500" />
              <input 
                type="text" 
                placeholder="Search analytics, users, orders..."
                className="w-full bg-store-800/50 border border-store-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:border-accent/50 focus:outline-none transition-all placeholder:text-store-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-store-400 hover:text-white transition-colors group">
              <Bell className="w-5 h-5 group-hover:animate-bounce" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-store-900"></span>
            </button>
            <div className="h-6 w-px bg-store-800" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-store-100">{user?.name}</p>
                <p className="text-[10px] text-accent uppercase tracking-wider font-bold">{user?.role} Portal</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-store-800 border border-store-700 flex items-center justify-center font-bold text-accent">
                {user?.name?.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="p-8">
           <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
