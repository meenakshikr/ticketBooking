import request from 'supertest';
import app from 'src/index';
import { eventService } from 'src/services/event.service';
import { signToken } from 'src/utils/jwt';

const DAY = 24 * 60 * 60 * 1000;

const event = (overrides: Record<string, unknown> = {}) => ({
  code: 'EVT-S',
  name: 'Event',
  venue: 'Venue',
  category: 'concert',
  dateTime: new Date(Date.now() + DAY),
  price: 1000,
  seatsAvailable: 50,
  ...overrides,
});

const bearer = () => `Bearer ${signToken('user-1', 'user')}`;

describe('Events API - Search', () => {
  it('allows unauthenticated access', async () => {
    await eventService.createEvent(
      event({ code: 'S-PUB', name: 'Public Event', venue: 'Open Venue' }),
    );

    const res = await request(app).get('/api/events/search?name=Public');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.map((e: { code: string }) => e.code)).toEqual(['S-PUB']);
  });

  it('filters by name, venue, category, price and date', async () => {
    await eventService.createEvent(
      event({
        code: 'S-ROCK',
        name: 'Rock Night',
        venue: 'Grand Hall',
        category: 'concert',
        price: 5000,
        dateTime: new Date(Date.now() + DAY),
      }),
    );
    await eventService.createEvent(
      event({
        code: 'S-TECH',
        name: 'Tech Conference',
        venue: 'Convention Center',
        category: 'conference',
        price: 2000,
        dateTime: new Date(Date.now() + 2 * DAY),
      }),
    );
    await eventService.createEvent(
      event({
        code: 'S-JAZZ',
        name: 'Jazz Evening',
        venue: 'Blue Note',
        category: 'concert',
        price: 8000,
        dateTime: new Date(Date.now() + 3 * DAY),
      }),
    );

    const codes = async (query: string) => {
      const res = await request(app)
        .get(`/api/events/search?${query}`)
        .set('Authorization', bearer());
      expect(res.status).toBe(200);
      return res.body.data.map((e: { code: string }) => e.code);
    };

    expect(await codes('name=rock')).toEqual(['S-ROCK']);
    expect(await codes('venue=convention')).toEqual(['S-TECH']);
    expect(await codes('category=concert')).toEqual(['S-ROCK', 'S-JAZZ']);
    expect(await codes('minPrice=3000&maxPrice=9000')).toEqual([
      'S-ROCK',
      'S-JAZZ',
    ]);

    const from = new Date(Date.now() + 1.5 * DAY).toISOString();
    const to = new Date(Date.now() + 2.5 * DAY).toISOString();
    expect(await codes(`dateFrom=${from}&dateTo=${to}`)).toEqual(['S-TECH']);
  });

  it('rejects an invalid search category', async () => {
    const res = await request(app)
      .get('/api/events/search?category=bogus')
      .set('Authorization', bearer());

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Category must be concert, conference, sports or theatre',
      },
    });
  });
});
