import request from 'supertest';
import app from 'src/index';
import { signToken } from 'src/utils/jwt';

describe('Events API - Admin-only creation', () => {
  const eventPayload = {
    code: 'EVT-100',
    name: 'Rock Night',
    venue: 'Madison Square Garden',
    category: 'concert',
    dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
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
});
