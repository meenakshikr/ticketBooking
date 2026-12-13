import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../errors/AppError';
import { BookingStatus } from '../constants/bookingStatus';
import { eventRepository } from '../repositories/event.repository';
import { bookingRepository } from '../repositories/booking.repository';

export interface PublicBooking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: string;
}

interface BookingDocumentLike {
  _id: unknown;
  userId: unknown;
  eventId: unknown;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: string;
}

const toPublicBooking = (booking: BookingDocumentLike): PublicBooking => ({
  id: String(booking._id),
  userId: String(booking.userId),
  eventId: String(booking.eventId),
  tickets: booking.tickets,
  totalPrice: booking.totalPrice,
  bookedAt: booking.bookedAt,
  status: booking.status,
});

export { toPublicBooking };

const explainUnavailable = async (eventId: string): Promise<never> => {
  const event = await eventRepository.findById(eventId);

  if (!event) {
    throw new NotFoundError('Event not found');
  }
  if (event.dateTime <= new Date()) {
    throw new BadRequestError('Event has already started', 'EVENT_STARTED');
  }
  throw new ConflictError('Not enough seats available');
};

export const bookingService = {
  async book(
    userId: string,
    eventId: string,
    tickets: number,
  ): Promise<PublicBooking> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new BadRequestError('Tickets must be a positive whole number');
    }

    const event = await eventRepository.decrementSeats(eventId, tickets);
    if (!event) {
      return explainUnavailable(eventId);
    }

    let booking;
    try {
      booking = await bookingRepository.create({
        userId,
        eventId,
        tickets,
        totalPrice: event.price * tickets,
        bookedAt: new Date(),
        status: BookingStatus.Confirmed,
      });
    } catch (error) {
      // The seats were reserved but the booking failed: give them back.
      await eventRepository.incrementSeats(eventId, tickets);
      throw error;
    }

    return toPublicBooking(booking);
  },

  async cancelBooking(
    userId: string,
    bookingId: string,
  ): Promise<PublicBooking> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    if (String(booking.userId) !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }
    if (booking.status === BookingStatus.Cancelled) {
      throw new ConflictError('Booking already cancelled');
    }

    const event = await eventRepository.findById(String(booking.eventId));
    if (!event || event.dateTime <= new Date()) {
      throw new BadRequestError(
        'Cannot cancel a booking for an event that has already started',
        'EVENT_STARTED',
      );
    }

    // Flip status first so a concurrent double-cancel cannot return seats twice.
    const updated = await bookingRepository.update(bookingId, {
      status: BookingStatus.Cancelled,
    });
    if (!updated) {
      throw new ConflictError('Booking already cancelled');
    }

    await eventRepository.incrementSeats(String(booking.eventId), booking.tickets);
    return toPublicBooking(updated);
  },

  async getMyBookings(userId: string): Promise<PublicBooking[]> {
    const bookings = await bookingRepository.findByUser(userId);
    return bookings.map(toPublicBooking);
  },
};
