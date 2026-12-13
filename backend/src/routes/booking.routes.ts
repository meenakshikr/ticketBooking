import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// Every booking endpoint requires a valid token.
router.use(authenticate);

router.post('/:id/cancel', (req, res, next) =>
  bookingController.cancelBooking(req, res, next),
);
router.get('/me', (req, res, next) =>
  bookingController.getMyBookings(req, res, next),
);

export default router;
