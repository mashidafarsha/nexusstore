import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CornerDownLeft } from 'lucide-react';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
       const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/users/forgot-password`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email })
       });

       const data = await res.json();
       
       if (!res.ok) {
         throw new Error(data.message || 'Error sending reset link');
       }

       setSubmitted(true);
    } catch(err) {
       setError(err.message);
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <Link to="/login" className="inline-flex items-center gap-2 text-sm text-store-400 hover:text-white transition-colors mb-8 group">
         <CornerDownLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
         Back to login
      </Link>

      <div className="mb-10">
        <h2 className="text-3xl font-display font-semibold mb-3">Reset Password</h2>
        <p className="text-store-400">
          Enter the email address associated with your account and we'll send you a link to reset your password.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      )}

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-store-300 block ml-1">Email address</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-store-500 group-focus-within:text-accent transition-colors">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-12"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 group mt-8 disabled:opacity-70"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
            {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </motion.button>
        </form>
      ) : (
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           className="bg-store-800/50 border border-accent/30 rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(193,255,0,0.05)]"
        >
          <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
             <Mail className="w-8 h-8 text-accent" />
          </div>
          <h3 className="text-xl font-display font-medium text-white mb-2">Check your email</h3>
          <p className="text-store-300 text-sm mb-6">
            We've sent password reset instructions to <span className="text-white font-medium">{email}</span>
          </p>
          <button 
            onClick={() => setSubmitted(false)}
            className="text-sm font-medium text-accent hover:text-white transition-colors"
          >
            Didn't receive the email? Try again
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default ForgotPasswordPage;
