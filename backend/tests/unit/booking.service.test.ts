import { Types } from 'mongoose';
import { Booking } from 'src/models/booking.model';
import { Event } from 'src/models/event.model';
import { eventService } from 'src/services/event.service';
import { bookingService } from 'src/services/booking.service';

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
});
