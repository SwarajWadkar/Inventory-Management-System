import express from 'express';
import { body } from 'express-validator';
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getOrderStats
} from '../controllers/orderController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.get('/', authenticate, getOrders);
router.get('/stats', authenticate, authorize('admin', 'manager'), getOrderStats);
router.get('/:id', authenticate, getOrder);

router.post(
  '/',
  authenticate,
  [
    body('products').isArray({ min: 1 }).withMessage('Products array is required'),
    body('products.*.productId').notEmpty().withMessage('Product ID is required'),
    body('products.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1')
  ],
  createOrder
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('admin', 'manager'),
  [
    body('status')
      .isIn(['CREATED', 'PROCESSED', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
      .withMessage('Invalid status')
  ],
  updateOrderStatus
);

router.patch('/:id/cancel', authenticate, cancelOrder);

export default router;
