import { Types } from 'mongoose';
import { Booking } from 'src/models/booking.model';
import { Event } from 'src/models/event.model';
import { bookingRepository } from 'src/repositories/booking.repository';
import { eventService } from 'src/services/event.service';
import { bookingService } from 'src/services/booking.service';
import { BookingStatus } from 'src/constants/bookingStatus';

const HOUR = 60 * 60 * 1000;

const createEvent = (overrides: Record<string, unknown> = {}) =>
  eventService.createEvent({
    code: 'BOOK-1',
    name: 'Rock Night',
    venue: 'Grand Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + 24 * HOUR),
    price: 2500,
    seatsAvailable: 10,
    ...overrides,
  });

const seatsOf = async (eventId: string) => {
  const event = await Event.findById(eventId).lean();
  return event!.seatsAvailable;
};

describe('Booking Service', () => {
  const userId = new Types.ObjectId().toString();

  it('books tickets, decrements seats and stores the total price', async () => {
    const event = await createEvent();

    const booking = await bookingService.book(userId, event.id, 2);

    expect(booking).toMatchObject({
      userId,
      eventId: event.id,
      tickets: 2,
      totalPrice: 5000,
      status: 'confirmed',
    });
    expect(await seatsOf(event.id)).toBe(8);
  });

  it.each([0, -1, 1.5])(
    'rejects an invalid ticket count (%s) without changing seats',
    async (tickets) => {
      const event = await createEvent();

      const error = await bookingService
        .book(userId, event.id, tickets)
        .catch((e: unknown) => e);

      expect(error).toMatchObject({
        statusCode: 400,
        code: 'BAD_REQUEST',
        message: 'Tickets must be a positive whole number',
      });
      expect(await seatsOf(event.id)).toBe(10);
      expect(await Booking.countDocuments({ eventId: event.id })).toBe(0);
    },
  );

  it('rejects booking more tickets than remain, leaving seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 3 });

    const error = await bookingService
      .book(userId, event.id, 4)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 409,
      code: 'CONFLICT',
      message: 'Not enough seats available',
    });
    expect(await seatsOf(event.id)).toBe(3);
  });

  it('rejects booking an event that already started', async () => {
    const event = await createEvent({
      dateTime: new Date(Date.now() - HOUR),
    });

    const error = await bookingService
      .book(userId, event.id, 1)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 400,
      code: 'EVENT_STARTED',
      message: 'Event has already started',
    });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects booking an unknown event', async () => {
    const eventId = new Types.ObjectId().toString();

    const error = await bookingService
      .book(userId, eventId, 1)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Event not found',
    });
  });

  it('never oversells the last seats under concurrent bookings', async () => {
    const event = await createEvent({ seatsAvailable: 1 });

    const results = await Promise.allSettled([
      bookingService.book(userId, event.id, 1),
      bookingService.book(userId, event.id, 1),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter(
      (r): r is PromiseRejectedResult => r.status === 'rejected',
    );

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0].reason).toMatchObject({
      statusCode: 409,
      code: 'CONFLICT',
    });
    expect(await seatsOf(event.id)).toBe(0);
    expect(await Booking.countDocuments({ eventId: event.id })).toBe(1);
  });

  const otherUser = new Types.ObjectId().toString();

  describe('Cancel', () => {
    it('cancels a confirmed booking and returns the seats', async () => {
      const event = await createEvent({ seatsAvailable: 10 });
      const booking = await bookingService.book(userId, event.id, 3);

      const cancelled = await bookingService.cancelBooking(userId, booking.id);

      expect(cancelled).toMatchObject({
        id: booking.id,
        status: 'cancelled',
      });
      expect(await seatsOf(event.id)).toBe(10);
    });

    it('lets only the owner cancel (403 otherwise)', async () => {
      const event = await createEvent();
      const booking = await bookingService.book(userId, event.id, 1);

      const error = await bookingService
        .cancelBooking(otherUser, booking.id)
        .catch((e: unknown) => e);

      expect(error).toMatchObject({
        statusCode: 403,
        code: 'FORBIDDEN',
      });
      const stored = await Booking.findById(booking.id).lean();
      expect(stored!.status).toBe('confirmed');
      expect(await seatsOf(event.id)).toBe(9);
    });

    it('never cancels twice (second cancel returns 409)', async () => {
      const event = await createEvent();
      const booking = await bookingService.book(userId, event.id, 1);

      await bookingService.cancelBooking(userId, booking.id);

      const error = await bookingService
        .cancelBooking(userId, booking.id)
        .catch((e: unknown) => e);

      expect(error).toMatchObject({
        statusCode: 409,
        code: 'CONFLICT',
        message: 'Booking already cancelled',
      });
      expect(await seatsOf(event.id)).toBe(10);
    });

    it('rejects cancelling a booking for an event that already started', async () => {
      const event = await createEvent({
        dateTime: new Date(Date.now() - HOUR),
      });
      // Book() rejects past events, so create the booking directly.
      const booking = await bookingRepository.create({
        userId,
        eventId: event.id,
        tickets: 1,
        totalPrice: 2500,
        bookedAt: new Date(),
        status: BookingStatus.Confirmed,
      });

      const error = await bookingService
        .cancelBooking(userId, String(booking._id))
        .catch((e: unknown) => e);

      expect(error).toMatchObject({
        statusCode: 400,
        code: 'EVENT_STARTED',
      });
      expect(await seatsOf(event.id)).toBe(10);
    });

    it('returns 404 for an unknown booking', async () => {
      const error = await bookingService
        .cancelBooking(userId, new Types.ObjectId().toString())
        .catch((e: unknown) => e);

      expect(error).toMatchObject({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Booking not found',
      });
    });
  });
});
