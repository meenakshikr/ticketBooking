import request from 'supertest';
import app from 'src/index';
import { Event } from 'src/models/event.model';
import { eventService } from 'src/services/event.service';
import { signToken } from 'src/utils/jwt';

describe('Events API - Admin-only creation', () => {
  const baseEvent = (overrides: Record<string, unknown> = {}) => ({
    code: 'EVT-A',
    name: 'Event A',
    venue: 'Grand Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    price: 1000,
    seatsAvailable: 50,
    ...overrides,
  });

  const eventPayload = {
    code: 'EVT-100',
    name: 'Rock Night',
    venue: 'Madison Square Garden',
    category: 'concert',
    dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    price: 5000,
    seatsAvailable: 100,
  };

  it('rejects an unauthenticated request', async () => {
    const res = await request(app).post('/api/events').send(eventPayload);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
    });
  });

  it('forbids an authenticated non-admin', async () => {
    const token = signToken('user-1', 'user');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(eventPayload);

    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      error: {
        code: 'FORBIDDEN',
        message: 'You do not have permission to perform this action',
      },
    });
  });

  it('allows an admin to create an event', async () => {
    const token = signToken('admin-1', 'admin');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(eventPayload);

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      code: eventPayload.code,
      name: eventPayload.name,
      venue: eventPayload.venue,
      category: eventPayload.category,
      price: eventPayload.price,
      seatsAvailable: eventPayload.seatsAvailable,
    });
  });

  it('rejects invalid event data with a validation error', async () => {
    const token = signToken('admin-1', 'admin');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...eventPayload, name: '' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Event name is required',
      },
    });
  });

  describe('Add seats', () => {
    const admin = () => `Bearer ${signToken('admin-1', 'admin')}`;
    const user = () => `Bearer ${signToken('user-1', 'user')}`;

    it('requires authentication', async () => {
      const res = await request(app)
        .post('/api/events/000000000000000000000000/add-seats')
        .send({ seats: 5 });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('forbids a non-admin', async () => {
      const res = await request(app)
        .post('/api/events/000000000000000000000000/add-seats')
        .set('Authorization', user())
        .send({ seats: 5 });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('adds seats for an admin', async () => {
      const created = await eventService.createEvent(
        baseEvent({ code: 'SEATS-1', seatsAvailable: 3 }),
      );

      const res = await request(app)
        .post(`/api/events/${created.id}/add-seats`)
        .set('Authorization', admin())
        .send({ seats: 7 });

      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({
        id: created.id,
        seatsAvailable: 10,
      });

      const stored = await Event.findById(created.id).lean();
      expect(stored!.seatsAvailable).toBe(10);
    });

    it('rejects a non-positive seat count', async () => {
      const created = await eventService.createEvent(baseEvent({ code: 'SEATS-2' }));

      const res = await request(app)
        .post(`/api/events/${created.id}/add-seats`)
        .set('Authorization', admin())
        .send({ seats: 0 });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 404 for an unknown event', async () => {
      const res = await request(app)
        .post('/api/events/000000000000000000000000/add-seats')
        .set('Authorization', admin())
        .send({ seats: 5 });

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });
});
