import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

router.post('/', (req, res) => {
  res.json({ success: true, message: 'Create booking' });
});

router.get('/', (req, res) => {
  res.json({ success: true, message: 'Get my bookings' });
});

router.get('/:id', (req, res) => {
  res.json({ success: true, message: 'Get booking details' });
});

router.patch('/:id', (req, res) => {
  res.json({ success: true, message: 'Update booking' });
});

router.delete('/:id', (req, res) => {
  res.json({ success: true, message: 'Cancel booking' });
});

export default router;
