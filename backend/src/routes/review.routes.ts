import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Create review' });
});

router.patch('/:id', authenticate, (req, res) => {
  res.json({ success: true, message: 'Update review' });
});

router.delete('/:id', authenticate, (req, res) => {
  res.json({ success: true, message: 'Delete review' });
});

router.post('/:id/helpful', authenticate, (req, res) => {
  res.json({ success: true, message: 'Mark review as helpful' });
});

export default router;
