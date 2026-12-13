import { Types } from 'mongoose';
import { Event } from 'src/models/event.model';
import { eventService } from 'src/services/event.service';
import { bookingService } from 'src/services/booking.service';

const BOOKABLE_EVENT = {
  code: 'BOOK-1',
  name: 'Rock Night',
  venue: 'Grand Hall',
  category: 'concert',
  dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
  price: 2500,
  seatsAvailable: 10,
};

describe('Booking Service', () => {
  it('books tickets, decrements seats and stores the total price', async () => {
    const event = await eventService.createEvent(BOOKABLE_EVENT);
    const userId = new Types.ObjectId().toString();

    const booking = await bookingService.book(userId, event.id, 2);

    expect(booking).toMatchObject({
      userId,
      eventId: event.id,
      tickets: 2,
      totalPrice: 5000,
      status: 'confirmed',
    });

    const storedEvent = await Event.findById(event.id).lean();
    expect(storedEvent!.seatsAvailable).toBe(8);
  });
});
