import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public routes with optional authentication
router.get('/map', optionalAuth, (req, res) => {
  res.json({ success: true, message: 'Get restaurants on map' });
});

router.get('/search', optionalAuth, (req, res) => {
  res.json({ success: true, message: 'Search restaurants' });
});

router.get('/:id', optionalAuth, (req, res) => {
  res.json({ success: true, message: 'Get restaurant details' });
});

router.get('/slug/:slug', optionalAuth, (req, res) => {
  res.json({ success: true, message: 'Get restaurant by slug' });
});

router.get('/:id/time-slots', (req, res) => {
  res.json({ success: true, message: 'Get available time slots' });
});

router.get('/:id/reviews', (req, res) => {
  res.json({ success: true, message: 'Get restaurant reviews' });
});

export default router;
