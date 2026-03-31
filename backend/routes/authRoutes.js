import express from 'express';
import { registerUser, loginUser, forgotPassword } from '../controllers/authController.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Stricter rate limiting for auth endpoints (Relaxed for dev/testing)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Increased from 10 to 100 for better dev experience
  skipSuccessfulRequests: true, 
  message: { message: 'Too many authentication attempts, please try again later.' }
});

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/forgot-password', authLimiter, forgotPassword);

export default router;
