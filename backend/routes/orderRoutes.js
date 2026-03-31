import express from 'express';
const router = express.Router();
import {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  updateOrderToDelivered,
  getMyOrders,
  getOrders,
  createPaymentIntent,
  getVendorOrders,
  updateOrderItemStatus,
} from '../controllers/orderController.js';
import { protect, admin, vendor } from '../middleware/authMiddleware.js';

router.route('/')
  .post(protect, addOrderItems)
  .get(protect, admin, getOrders);

router.route('/mine').get(protect, getMyOrders);
router.route('/vendor').get(protect, vendor, getVendorOrders);
router.route('/create-payment-intent').post(protect, createPaymentIntent);
router.route('/:id').get(protect, getOrderById);
router.route('/:id/pay').put(protect, updateOrderToPaid);
router.route('/:id/deliver').put(protect, admin, updateOrderToDelivered);
router.route('/:id/item/:itemId').put(protect, vendor, updateOrderItemStatus);

export default router;
