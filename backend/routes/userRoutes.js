import express from 'express';
import { body } from 'express-validator';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUserStats
} from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All user routes require authentication and admin role
router.use(authenticate, authorize('admin'));

router.get('/', getUsers);
router.get('/stats', getUserStats);
router.get('/:id', getUser);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role')
      .isIn(['admin', 'manager', 'staff'])
      .withMessage('Role must be admin, manager, or staff')
  ],
  createUser
);

router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('role')
      .optional()
      .isIn(['admin', 'manager', 'staff'])
      .withMessage('Role must be admin, manager, or staff'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
  ],
  updateUser
);

router.delete('/:id', deleteUser);

export default router;
