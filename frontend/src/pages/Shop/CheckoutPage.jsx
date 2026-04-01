import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, 
  MapPin, 
  CreditCard, 
  CheckCircle, 
  ArrowLeft, 
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Info
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from './CheckoutForm';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [clientSecret, setClientSecret] = useState("");

  useEffect(() => {
    if (cart.length === 0 && step !== 3) {
      navigate('/cart');
    }
  }, [cart, navigate, step]);

  const handleInputChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value,
    });
  };

  const validateCoupon = async () => {
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code: couponCode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      
      setDiscount(data.discountPercentage);
      setAppliedCoupon(data.code);
      setError(null);
    } catch (err) {
      setError(err.message);
      setDiscount(0);
    }
  };

  const discountedTotal = cartTotal * (1 - discount / 100);

  const initPayment = async () => {
    if (paymentMethod !== 'Credit Card') {
       placeOrder();
       return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ totalPrice: discountedTotal })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setClientSecret(data.clientSecret);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const placeOrder = async (paymentId = null) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('nexusToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderItems: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            imageUrl: item.imageUrl,
            price: item.price,
            product: item._id,
            vendor: item.vendor
          })),
          shippingAddress,
          paymentMethod,
          itemsPrice: cartTotal,
          shippingPrice: 0,
          taxPrice: 0,
          discountPrice: cartTotal - discountedTotal,
          totalPrice: discountedTotal,
          coupon: appliedCoupon,
          paymentResult: paymentId ? { id: paymentId, status: 'succeeded' } : undefined,
          isPaid: !!paymentId,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to execute order');
      
      clearCart();
      setStep(3); // Success step
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-store-900 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Progress Stepper */}
        <div className="max-w-2xl mx-auto mb-16">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-store-800 -translate-y-1/2 z-0" />
            {[1, 2, 3].map((i) => (
              <div key={i} className={`relative z-10 flex flex-col items-center gap-3`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${step >= i ? 'bg-accent text-store-900 shadow-xl shadow-accent/20' : 'bg-store-900 border-2 border-store-800 text-store-500'}`}>
                  {step > i ? <CheckCircle className="w-6 h-6" /> : <span className="font-display font-bold">{i}</span>}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest ${step >= i ? 'text-store-100' : 'text-store-500'}`}>
                  {i === 1 ? 'Logistics' : i === 2 ? 'Payment' : 'Review'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-8"
                >
                  <div className="p-10 rounded-[2.5rem] bg-store-800 border border-store-700 shadow-2xl">
                    <h2 className="text-2xl font-display font-bold text-store-50 mb-8 flex items-center gap-3">
                      <MapPin className="text-accent" />
                      Delivery Matrix
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2 input-group overflow-hidden">
                        <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Physical Address</label>
                        <input 
                          name="address"
                          value={shippingAddress.address}
                          onChange={handleInputChange}
                          className="w-full bg-store-900 border border-store-700/50 rounded-2xl p-4 text-store-100 focus:border-accent outline-none transition-all" 
                          placeholder="Cyber District 7, Neon St."
                        />
                      </div>
                      <div className="input-group">
                        <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Sector / City</label>
                        <input 
                          name="city"
                          value={shippingAddress.city}
                          onChange={handleInputChange}
                          className="w-full bg-store-900 border border-store-700/50 rounded-2xl p-4 text-store-100 focus:border-accent outline-none transition-all" 
                          placeholder="Neo-Tokyo"
                        />
                      </div>
                      <div className="input-group">
                        <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Postal Protocol</label>
                        <input 
                          name="postalCode"
                          value={shippingAddress.postalCode}
                          onChange={handleInputChange}
                          className="w-full bg-store-900 border border-store-700/50 rounded-2xl p-4 text-store-100 focus:border-accent outline-none transition-all" 
                          placeholder="100-0001"
                        />
                      </div>
                      <div className="md:col-span-2 input-group">
                        <label className="text-[10px] font-black text-store-500 uppercase tracking-widest pl-2 mb-2 block">Region / Country</label>
                        <input 
                          name="country"
                          value={shippingAddress.country}
                          onChange={handleInputChange}
                          className="w-full bg-store-900 border border-store-700/50 rounded-2xl p-4 text-store-100 focus:border-accent outline-none transition-all" 
                          placeholder="Unified Global Network"
                        />
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setStep(2)}
                    disabled={!shippingAddress.address || !shippingAddress.city}
                    className="w-full py-5 bg-store-800 border border-store-700 text-store-100 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-store-700 hover:border-accent transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Dimension
                    <ArrowRight className="w-4 h-4 text-accent" />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-8"
                >
                  <div className="p-10 rounded-[2.5rem] bg-store-800 border border-store-700 shadow-2xl">
                    <h2 className="text-2xl font-display font-bold text-store-50 mb-8 flex items-center gap-3">
                      <CreditCard className="text-accent" />
                      Payment Method
                    </h2>
                    
                    {!clientSecret ? (
                      <div className="space-y-4">
                        {['Credit Card', 'Nexus Prime Pay', 'Crypto Transfer'].map((method) => (
                          <div 
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${paymentMethod === method ? 'border-accent bg-accent/5 ring-1 ring-accent/20' : 'border-store-700 bg-store-900/50 hover:border-store-600'}`}
                          >
                            <div className="flex items-center gap-4">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === method ? 'border-accent' : 'border-store-600'}`}>
                                {paymentMethod === method && <div className="w-2.5 h-2.5 bg-accent rounded-full" />}
                              </div>
                              <span className={`text-sm font-bold ${paymentMethod === method ? 'text-store-50' : 'text-store-400'}`}>{method}</span>
                            </div>
                            <ShieldCheck className={`w-5 h-5 ${paymentMethod === method ? 'text-accent' : 'text-store-700'}`} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Elements stripe={stripePromise} options={{ clientSecret }}>
                        <CheckoutForm totalPrice={discountedTotal} onPaymentSuccess={placeOrder} />
                      </Elements>
                    )}

                    {error && !clientSecret && (
                      <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-xs">
                        <Info className="w-4 h-4" />
                        {error}
                      </div>
                    )}
                  </div>
                  
                  {!clientSecret && (
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setStep(1)}
                        className="flex-1 py-5 bg-store-900 border border-store-700 text-store-400 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-store-800 transition-all flex items-center justify-center gap-3"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </button>
                      <button 
                        onClick={initPayment}
                        disabled={loading}
                        className="flex-[2] py-5 bg-accent text-store-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.95] transition-all flex items-center justify-center gap-3"
                      >
                        {loading ? (
                          <div className="w-4 h-4 border-2 border-store-950 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>{paymentMethod === 'Credit Card' ? 'Continue to Payment' : 'Place Order'} <ArrowRight className="w-4 h-4" /></>
                        )}
                      </button>
                    </div>
                  )}
                  {clientSecret && (
                    <button 
                      onClick={() => setClientSecret("")}
                      className="text-xs font-bold text-store-500 hover:text-accent transition-colors flex items-center gap-2"
                    >
                      <ArrowLeft className="w-3 h-3" /> Change Payment Method
                    </button>
                  )}
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-16 rounded-[3rem] bg-store-800 border border-[#C1FF00]/20 shadow-2xl text-center relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-[#C1FF00]" />
                  <div className="w-24 h-24 bg-[#C1FF00]/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-[#C1FF00]/20">
                    <CheckCircle className="w-12 h-12 text-[#C1FF00]" />
                  </div>
                  <h2 className="text-4xl font-display font-bold text-store-50 mb-4">Transaction Confirmed</h2>
                  <p className="text-store-400 text-lg mb-10 max-w-sm mx-auto leading-relaxed">
                    Your request has been successfully broadasted to the Nexus network. Your assets are now in transit.
                  </p>
                  <div className="flex flex-col gap-4 max-w-xs mx-auto">
                    <Link to="/user/dashboard" className="w-full py-4 bg-accent text-store-950 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-accent/20 hover:scale-105 transition-all">
                      View Order Registry
                    </Link>
                    <Link to="/" className="w-full py-4 bg-store-900 text-store-400 border border-store-700 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-store-700 transition-all">
                      Return to Market
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Order Summary */}
          <div className="lg:col-span-1">
             <div className="p-10 rounded-[2.5rem] bg-store-800 border border-store-700 shadow-2xl sticky top-28">
              <h2 className="text-xl font-display font-bold text-store-50 mb-8 flex items-center gap-3">
                <ShoppingBag className="text-accent w-5 h-5" />
                Asset Summary
              </h2>
              
              <div className="max-h-[300px] overflow-y-auto mb-8 pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item._id} className="flex items-center gap-4 mb-4 pb-4 border-b border-store-700/50">
                    <div className="w-12 h-12 rounded-xl border border-store-700 overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-store-50 truncate">{item.name}</p>
                      <p className="text-[10px] text-store-500 uppercase font-black">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-bold text-accent">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-store-400">Subtotal</span>
                  <span className="text-store-50 font-black">${cartTotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                   <div className="flex justify-between items-center text-sm">
                    <span className="text-store-400">Coupon Discount ({appliedCoupon})</span>
                    <span className="text-[#C1FF00] font-black">-${(cartTotal * discount / 100).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <span className="text-store-400">Logistics</span>
                  <span className="text-[#C1FF00] font-black uppercase text-[10px]">Free</span>
                </div>
              </div>

              {step < 3 && (
                <div className="mb-8">
                  <div className="flex gap-2">
                    <input 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Protocol Code"
                      className="flex-1 bg-store-900 border border-store-700 rounded-xl px-4 py-2 text-xs text-store-100 outline-none focus:border-accent transition-all"
                    />
                    <button 
                      onClick={validateCoupon}
                      className="px-4 py-2 bg-store-900 border border-store-700 text-accent rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-store-700 transition-all"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-8 border-t border-store-700">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black text-store-400 uppercase tracking-widest">Total Valuation</span>
                  <span className="text-3xl font-black text-accent tracking-tighter">${discountedTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CheckoutPage;
