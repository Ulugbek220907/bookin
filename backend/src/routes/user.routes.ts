import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Placeholder routes - implement controllers
router.get('/profile', (req, res) => {
  res.json({ success: true, message: 'Get user profile' });
});

router.patch('/profile', (req, res) => {
  res.json({ success: true, message: 'Update user profile' });
});

router.get('/favorites', (req, res) => {
  res.json({ success: true, message: 'Get user favorites' });
});

router.post('/favorites/:businessId', (req, res) => {
  res.json({ success: true, message: 'Add to favorites' });
});

router.delete('/favorites/:businessId', (req, res) => {
  res.json({ success: true, message: 'Remove from favorites' });
});

export default router;
