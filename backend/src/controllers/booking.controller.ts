import { NextFunction, Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { AuthRequest } from '../middleware/authenticate';

export const bookingController = {
  async bookTickets(req: Request, res: Response, next: NextFunction) {
    try {
      const user = (req as AuthRequest).user;
      if (!user) {
        throw new Error('Authentication required');
      }

      const booking = await bookingService.book(
        user.id,
        String(req.params.eventId),
        req.body.tickets,
      );

      res.status(201).json({ success: true, data: booking });
    } catch (error) {
      next(error);
    }
  },
};
