import { Router } from 'express';
import { Roles } from '../constants/roles';
import { eventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import {
  createEventSchema,
  updateEventSchema,
} from '../validators/event.schema';
import { bookingController } from '../controllers/booking.controller';
import { bookTicketsSchema } from '../validators/booking.schema';
import { addSeatsSchema, searchSchema } from '../validators/event.schema';

const router = Router();

// Read endpoints (list, search, get by id) are public.
router.get('/', (req, res, next) =>
  eventController.getUpcomingEvents(req, res, next),
);
router.get(
  '/search',
  validate(searchSchema, 'query'),
  (req, res, next) => eventController.searchEvents(req, res, next),
);
router.get('/:id', (req, res, next) =>
  eventController.getEventById(req, res, next),
);

// Write endpoints require a valid token; writes require an admin.
router.post(
  '/',
  authenticate,
  requireRole(Roles.Admin),
  validate(createEventSchema),
  (req, res, next) => eventController.createEvent(req, res, next),
);
router.post(
  '/:eventId/book',
  authenticate,
  validate(bookTicketsSchema),
  (req, res, next) => bookingController.bookTickets(req, res, next),
);
router.put(
  '/:id',
  authenticate,
  requireRole(Roles.Admin),
  validate(updateEventSchema),
  (req, res, next) => eventController.updateEvent(req, res, next),
);
router.delete('/:id', authenticate, requireRole(Roles.Admin), (req, res, next) =>
  eventController.deleteEvent(req, res, next),
);
router.post(
  '/:id/add-seats',
  authenticate,
  requireRole(Roles.Admin),
  validate(addSeatsSchema),
  (req, res, next) => eventController.addSeats(req, res, next),
);

export default router;
