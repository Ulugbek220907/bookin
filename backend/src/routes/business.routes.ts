import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

// All business routes require business owner authentication
router.use(authenticate);
router.use(authorize(UserRole.BUSINESS_OWNER, UserRole.ADMIN));

router.get('/profile', (req, res) => {
  res.json({ success: true, message: 'Get business profile' });
});

router.patch('/profile', (req, res) => {
  res.json({ success: true, message: 'Update business profile' });
});

router.post('/photos', (req, res) => {
  res.json({ success: true, message: 'Upload business photos' });
});

router.get('/bookings', (req, res) => {
  res.json({ success: true, message: 'Get business bookings' });
});

router.patch('/bookings/:id', (req, res) => {
  res.json({ success: true, message: 'Update booking status' });
});

router.post('/time-slots', (req, res) => {
  res.json({ success: true, message: 'Create time slot' });
});

router.patch('/time-slots/:id', (req, res) => {
  res.json({ success: true, message: 'Update time slot' });
});

router.delete('/time-slots/:id', (req, res) => {
  res.json({ success: true, message: 'Delete time slot' });
});

router.get('/analytics', (req, res) => {
  res.json({ success: true, message: 'Get business analytics' });
});

router.get('/reviews', (req, res) => {
  res.json({ success: true, message: 'Get business reviews' });
});

router.post('/reviews/:id/response', (req, res) => {
  res.json({ success: true, message: 'Respond to review' });
});

export default router;
