import { BadRequestError, ConflictError, NotFoundError } from '../errors/AppError';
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
};
