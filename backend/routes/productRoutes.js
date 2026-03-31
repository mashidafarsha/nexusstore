import express from 'express';
const router = express.Router();
import {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleFeatured
} from '../controllers/productController.js';
import { protect, vendor, admin } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

router.route('/')
  .get(getProducts)
  .post(protect, vendor, upload.single('image'), createProduct);

router.get('/vendor/me', protect, vendor, getMyProducts);

router.route('/:id')
  .get(getProductById)
  .put(protect, vendor, upload.single('image'), updateProduct)
  .delete(protect, vendor, deleteProduct);

router.patch('/:id/featured', protect, admin, toggleFeatured);

export default router;
