import { Event } from 'src/models/event.model';
import { eventService } from 'src/services/event.service';

describe('Event Service - Create', () => {
  const eventData = {
    code: 'EVT-001',
    name: 'Rock Night',
    venue: 'Madison Square Garden',
    category: 'concert',
    dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    price: 5000,
    seatsAvailable: 100,
  };

  it('creates and stores an event', async () => {
    const result = await eventService.createEvent(eventData);

    expect(result).toMatchObject({
      code: eventData.code,
      name: eventData.name,
      venue: eventData.venue,
      category: eventData.category,
      price: eventData.price,
      seatsAvailable: eventData.seatsAvailable,
    });

    const stored = await Event.findOne({ code: eventData.code }).lean();
    expect(stored).not.toBeNull();
    expect(stored!.name).toBe(eventData.name);
  });
});
