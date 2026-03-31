import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import Joi from 'joi';

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Validation Schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(), // Add password complexity regex if needed
  role: Joi.string().valid('User', 'Vendor', 'Admin'),
  storeName: Joi.string().when('role', { is: 'Vendor', then: Joi.required(), otherwise: Joi.optional() })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    
    if (error) {
       return res.status(400).json({ message: error.details[0].message });
    }

    const { name, email, password, role, storeName } = value;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const userData = {
      name,
      email,
      password,
      role: role || 'User'
    };

    if (userData.role === 'Vendor') {
      userData.vendorDetails = { storeName };
    }

    const user = await User.create(userData);

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
     res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);

    if (error) {
       return res.status(400).json({ message: error.details[0].message });
    }

    const { email, password } = value;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
     res.status(500).json({ message: error.message });
  }
};

// @desc    Forgot Password (Mock Email Send)
// @route   POST /api/users/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
      const { email } = req.body;
      const user = await User.findOne({ email });

      // Always return 200 to prevent email enumeration attacks
      res.status(200).json({ message: 'If that email is in our system, we sent a reset link to it.' });
      
      if (user) {
         // Mock sending logic
         console.log(`[Email Service Mock]: Sent password reset link to ${email}`);
      }
  } catch(error) {
      res.status(500).json({ message: error.message });
  }
};
