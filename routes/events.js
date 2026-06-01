const express = require('express');
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  rsvpEvent,
  cancelRsvp,
  getNearbyEvents,
  getEventStats,
} = require('../controllers/eventController');
const { protect, adminOnly, organizerOrAdmin } = require('../middleware/auth');

// Public routes
router.get('/', getAllEvents);
router.get('/nearby', getNearbyEvents);

// Protected routes
router.use(protect);

router.get('/stats', adminOnly, getEventStats);
router.post('/', organizerOrAdmin, createEvent);

router.route('/:id')
  .get(getEventById)
  .put(updateEvent)
  .delete(deleteEvent);

router.route('/:id/rsvp')
  .post(rsvpEvent)
  .delete(cancelRsvp);

module.exports = router;
