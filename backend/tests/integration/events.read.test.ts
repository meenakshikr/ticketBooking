import request from 'supertest';
import app from 'src/index';
import { eventService } from 'src/services/event.service';
import { signToken } from 'src/utils/jwt';

const HOUR = 60 * 60 * 1000;

const event = (overrides: Record<string, unknown> = {}) => ({
  code: 'EVT-A',
  name: 'Event A',
  venue: 'Grand Hall',
  category: 'concert',
  dateTime: new Date(Date.now() + HOUR),
  price: 1000,
  seatsAvailable: 50,
  ...overrides,
});

const bearer = () => `Bearer ${signToken('user-1', 'user')}`;

describe('Events API - Listing', () => {
  it('allows unauthenticated access to the upcoming list', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('returns only upcoming events, soonest first', async () => {
    await eventService.createEvent(
      event({ code: 'PAST', dateTime: new Date(Date.now() - HOUR) }),
    );
    await eventService.createEvent(
      event({ code: 'SOON', dateTime: new Date(Date.now() + HOUR) }),
    );
    await eventService.createEvent(
      event({ code: 'LATER', dateTime: new Date(Date.now() + 2 * HOUR) }),
    );

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', bearer());

    expect(res.status).toBe(200);
    expect(res.body.data.map((e: { code: string }) => e.code)).toEqual([
      'SOON',
      'LATER',
    ]);
  });

  it('paginates the upcoming list', async () => {
    await eventService.createEvent(
      event({ code: 'ONE', dateTime: new Date(Date.now() + HOUR) }),
    );
    await eventService.createEvent(
      event({ code: 'TWO', dateTime: new Date(Date.now() + 2 * HOUR) }),
    );
    await eventService.createEvent(
      event({ code: 'THREE', dateTime: new Date(Date.now() + 3 * HOUR) }),
    );

    const first = await request(app)
      .get('/api/events?page=1&limit=2')
      .set('Authorization', bearer());
    expect(first.status).toBe(200);
    expect(first.body.data.map((e: { code: string }) => e.code)).toEqual([
      'ONE',
      'TWO',
    ]);
    expect(first.body.meta).toEqual({ page: 1, limit: 2 });

    const second = await request(app)
      .get('/api/events?page=2&limit=2')
      .set('Authorization', bearer());
    expect(second.body.data.map((e: { code: string }) => e.code)).toEqual([
      'THREE',
    ]);
  });
});

describe('Events API - Fetch by id', () => {
  it('returns the requested event', async () => {
    const created = await eventService.createEvent(event({ code: 'BY-ID' }));

    const res = await request(app)
      .get(`/api/events/${created.id}`)
      .set('Authorization', bearer());

    expect(res.status).toBe(200);
    expect(res.body.data.code).toBe('BY-ID');
  });

  it('returns the requested event without authentication', async () => {
    const created = await eventService.createEvent(event({ code: 'BY-ID-PUBLIC' }));

    const res = await request(app).get(`/api/events/${created.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.code).toBe('BY-ID-PUBLIC');
  });

  it('returns 404 for an unknown event id', async () => {
    const res = await request(app)
      .get('/api/events/000000000000000000000000')
      .set('Authorization', bearer());

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Event not found',
      },
    });
  });
});
