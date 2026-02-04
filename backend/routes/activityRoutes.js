import express from 'express';
import {
  getActivityLogs,
  getProductActivityLogs,
  getRecentActivity
} from '../controllers/activityController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, getActivityLogs);
router.get('/product/:productId', authenticate, getProductActivityLogs);
router.get('/recent', authenticate, getRecentActivity);

export default router;
