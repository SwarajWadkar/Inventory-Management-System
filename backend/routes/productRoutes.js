import express from 'express';
import { body } from 'express-validator';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getCategories,
  exportCSV
} from '../controllers/productController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/low-stock', authenticate, getLowStockProducts);
router.get('/export/csv', authenticate, exportCSV);
router.get('/:id', getProduct);

// Protected routes
router.post(
  '/',
  authenticate,
  authorize('admin', 'manager'),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('sku').trim().toUpperCase().notEmpty().withMessage('SKU is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative number'),
    body('lowStockThreshold')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Low stock threshold must be a non-negative number'),
    body('location').trim().notEmpty().withMessage('Location is required')
  ],
  createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'manager'),
  [
    body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
    body('sku').optional().trim().toUpperCase().notEmpty().withMessage('SKU cannot be empty'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('quantity')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Quantity must be a non-negative number'),
    body('location').optional().trim().notEmpty().withMessage('Location cannot be empty')
  ],
  updateProduct
);

router.delete('/:id', authenticate, authorize('admin'), deleteProduct);

export default router;
