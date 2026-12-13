import { Types } from 'mongoose';
import request from 'supertest';
import app from 'src/index';
import { Event } from 'src/models/event.model';
import { eventService } from 'src/services/event.service';
import { signToken } from 'src/utils/jwt';

const HOUR = 60 * 60 * 1000;

const createEvent = (overrides: Record<string, unknown> = {}) =>
  eventService.createEvent({
    code: 'API-BOOK-1',
    name: 'Rock Night',
    venue: 'Grand Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + 24 * HOUR),
    price: 2500,
    seatsAvailable: 10,
    ...overrides,
  });

const userId = new Types.ObjectId().toString();
const bearer = () => `Bearer ${signToken(userId, 'user')}`;

describe('Bookings API - Book tickets', () => {
  it('requires authentication', async () => {
    const event = await createEvent();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects an invalid ticket count with a validation error', async () => {
    const event = await createEvent();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', bearer())
      .send({ tickets: 0 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Tickets must be a positive whole number',
      },
    });
  });

  it('creates a booking and decrements the available seats', async () => {
    const event = await createEvent();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', bearer())
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      userId,
      eventId: event.id,
      tickets: 3,
      totalPrice: 7500,
      status: 'confirmed',
    });

    const stored = await Event.findById(event.id).lean();
    expect(stored!.seatsAvailable).toBe(7);
  });
});
