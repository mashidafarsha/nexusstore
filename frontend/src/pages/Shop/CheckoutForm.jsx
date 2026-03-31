import { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import { ShieldCheck, Info, ArrowRight } from 'lucide-react';

const CheckoutForm = ({ totalPrice, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();

  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      if (error.type === "card_error" || error.type === "validation_error") {
        setMessage(error.message);
      } else {
        setMessage("An unexpected error occurred.");
      }
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onPaymentSuccess(paymentIntent.id);
    }

    setIsLoading(false);
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="space-y-8">
      <div className="p-8 rounded-[2rem] bg-store-900/50 border border-store-700">
        <h3 className="text-sm font-black text-store-500 uppercase tracking-widest mb-6 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-accent" />
          Encrypted Authentication
        </h3>
        
        <PaymentElement 
          id="payment-element" 
          options={{
            layout: "tabs",
            theme: 'night',
            variables: {
              colorPrimary: '#00F0FF',
              colorBackground: '#0A0A0B',
              colorText: '#F3F4F6',
              colorDanger: '#EF4444',
              fontFamily: 'Outfit, sans-serif',
              spacingUnit: '4px',
              borderRadius: '16px',
            },
          }} 
        />

        {message && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-xs"
          >
            <Info className="w-4 h-4" />
            {message}
          </motion.div>
        )}
      </div>

      <button
        disabled={isLoading || !stripe || !elements}
        id="submit"
        className="w-full py-5 bg-accent text-store-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.95] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-store-950 border-t-transparent rounded-full animate-spin" />
        ) : (
          <>Initialize Secure Payment <ArrowRight className="w-4 h-4" /></>
        )}
      </button>
    </form>
  );
};

export default CheckoutForm;
