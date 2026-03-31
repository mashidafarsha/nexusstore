import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, User as UserIcon, LogOut, Menu, X, LayoutDashboard, ShoppingBag, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const { cartCount, wishlist } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchUser = () => {
      try {
        const userData = localStorage.getItem('nexusUser');
        if (userData && userData !== 'undefined') {
          setUser(JSON.parse(userData));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Error parsing user data:', err);
        setUser(null);
      }
    };

    fetchUser();
    // Listen for storage changes to sync state across tabs/logins
    window.addEventListener('storage', fetchUser);
    return () => window.removeEventListener('storage', fetchUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('nexusToken');
    localStorage.removeItem('nexusUser');
    setUser(null);
    // Trigger storage event for Navbar sync
    window.dispatchEvent(new Event('storage'));
    navigate('/login');
  };

  // Hide Navbar on Admin and Vendor routes
  if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/vendor')) {
    return null;
  }

  const getDashboardLink = () => {
    if (!user) return '/';
    const role = user.role || 'User';
    switch (role) {
      case 'Admin': return '/admin/dashboard';
      case 'Vendor': return '/vendor/dashboard';
      default: return '/user/dashboard';
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-store-900/80 backdrop-blur-xl border-b border-store-800 shadow-lg h-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between h-full items-center">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
              <ShoppingBag className="w-6 h-6 text-store-900" />
            </div>
            <span className="text-2xl font-display font-bold text-store-50 tracking-tight">
              NexusStore<span className="text-accent">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-store-300 hover:text-accent font-medium transition-colors">Home</Link>
            <Link to="/shop" className="text-store-300 hover:text-accent font-medium transition-colors">Shop</Link>
            
            <div className="h-6 w-px bg-store-800" />

            {user ? (
              <div className="flex items-center gap-6">
                <Link to="/user/orders" className="text-store-300 hover:text-accent font-medium text-sm transition-colors">My Orders</Link>
                <Link to="/profile" className="text-store-300 hover:text-accent font-medium text-sm transition-colors">Profile</Link>
                
                <div className="h-6 w-px bg-store-800" />

                <Link 
                  to={getDashboardLink()} 
                  className="flex items-center gap-2 px-4 py-2 bg-store-800 hover:bg-store-700 text-store-100 rounded-xl border border-store-700 transition-all font-medium text-sm"
                >
                  <LayoutDashboard className="w-4 h-4 text-accent" />
                  Dashboard
                </Link>

                <div className="relative group">
                  <button className="w-10 h-10 rounded-full bg-store-800 border border-store-700 flex items-center justify-center hover:border-accent transition-colors">
                    <UserIcon className="w-5 h-5 text-store-300" />
                  </button>
                  <div className="absolute right-0 mt-2 w-48 py-2 bg-store-800 border border-store-700 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                    <div className="px-4 py-2 border-b border-store-700 mb-2">
                      <p className="text-sm font-medium text-store-50 truncate">{user.name || 'User'}</p>
                      <p className="text-[10px] text-accent font-bold uppercase tracking-wider">{user.role || 'Member'}</p>
                    </div>
                    <Link to="/profile" className="w-full text-left px-4 py-2 text-sm text-store-300 hover:bg-store-700/50 flex items-center gap-2">
                      <UserIcon className="w-4 h-4" />
                      View Profile
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-store-300 hover:text-accent font-medium px-4 py-2 transition-colors">Sign In</Link>
                <Link to="/register" className="btn-primary px-6 py-2.5 rounded-xl">Join Platform</Link>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Link to="/wishlist" className="relative p-2 text-store-300 hover:text-red-400 transition-colors">
                <Heart className={`w-6 h-6 ${wishlist.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg">{wishlist.length}</span>
                )}
              </Link>
              <Link to="/cart" className="relative p-2 text-store-300 hover:text-accent transition-colors">
                <ShoppingCart className="w-6 h-6" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-store-900 text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg">{cartCount}</span>
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-store-300 hover:text-accent transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            style={{ originY: 0 }}
            className="md:hidden bg-store-800 border-b border-store-700 overflow-hidden"
          >
            <div className="px-6 py-8 space-y-6">
              <Link to="/" className="block text-lg font-medium text-store-300" onClick={() => setIsOpen(false)}>Home</Link>
              <Link to="/shop" className="block text-lg font-medium text-store-300" onClick={() => setIsOpen(false)}>Shop</Link>
              
              <div className="h-px bg-store-700 w-full" />

              <div className="grid grid-cols-2 gap-4">
                <Link to="/cart" className="flex items-center justify-center gap-2 py-4 bg-store-900 rounded-2xl text-store-50" onClick={() => setIsOpen(false)}>
                  <ShoppingCart className="w-5 h-5 text-accent" />
                  Cart ({cartCount})
                </Link>
                <Link to="/wishlist" className="flex items-center justify-center gap-2 py-4 bg-store-900 rounded-2xl text-store-50" onClick={() => setIsOpen(false)}>
                  <Heart className="w-5 h-5 text-red-500" />
                  Wishlist
                </Link>
              </div>

              {user ? (
                <div className="space-y-6">
                   <Link to="/user/orders" className="flex items-center gap-3 text-lg font-medium text-store-300" onClick={() => setIsOpen(false)}>
                    <ShoppingBag className="w-5 h-5 text-accent" />
                    My Orders
                  </Link>
                  <Link to="/profile" className="flex items-center gap-3 text-lg font-medium text-store-300" onClick={() => setIsOpen(false)}>
                    <UserIcon className="w-5 h-5 text-accent" />
                    Profile Settings
                  </Link>
                  <Link to={getDashboardLink()} className="flex items-center gap-3 text-lg font-medium text-store-300" onClick={() => setIsOpen(false)}>
                    <LayoutDashboard className="w-5 h-5 text-accent" />
                    Dashboard
                  </Link>
                  <div className="h-px bg-store-700 w-full" />
                  <button 
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="flex items-center gap-3 text-lg font-bold text-red-400 w-full"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 pt-2">
                  <Link to="/login" className="text-center btn-secondary py-3 border-store-700" onClick={() => setIsOpen(false)}>Sign In</Link>
                  <Link to="/register" className="text-center btn-primary py-3" onClick={() => setIsOpen(false)}>Create Account</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
