import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

// All admin routes require admin authentication
router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

router.get('/businesses', (req, res) => {
  res.json({ success: true, message: 'Get all businesses' });
});

router.patch('/businesses/:id/verify', (req, res) => {
  res.json({ success: true, message: 'Verify business' });
});

router.get('/analytics', (req, res) => {
  res.json({ success: true, message: 'Get platform analytics' });
});

router.get('/payments', (req, res) => {
  res.json({ success: true, message: 'Get all payments' });
});

router.get('/users', (req, res) => {
  res.json({ success: true, message: 'Get all users' });
});

export default router;
