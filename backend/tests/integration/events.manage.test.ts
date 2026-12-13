import request from 'supertest';
import app from 'src/index';
import { Event } from 'src/models/event.model';
import { eventService } from 'src/services/event.service';
import { signToken } from 'src/utils/jwt';

const HOUR = 60 * 60 * 1000;

const event = (overrides: Record<string, unknown> = {}) => ({
  code: 'EVT-M',
  name: 'Original Name',
  venue: 'Grand Hall',
  category: 'concert',
  dateTime: new Date(Date.now() + HOUR),
  price: 1000,
  seatsAvailable: 50,
  ...overrides,
});

const admin = () => `Bearer ${signToken('admin-1', 'admin')}`;

describe('Events API - Update', () => {
  it('lets an admin update an event', async () => {
    const created = await eventService.createEvent(event({ code: 'UPD-1' }));

    const res = await request(app)
      .put(`/api/events/${created.id}`)
      .set('Authorization', admin())
      .send({ name: 'Renamed', price: 2500 });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: 'Renamed', price: 2500 });

    const stored = await Event.findById(created.id).lean();
    expect(stored!.name).toBe('Renamed');
  });

  it('rejects an update that duplicates another event code', async () => {
    await eventService.createEvent(event({ code: 'TAKEN' }));
    const created = await eventService.createEvent(event({ code: 'MINE' }));

    const res = await request(app)
      .put(`/api/events/${created.id}`)
      .set('Authorization', admin())
      .send({ code: 'TAKEN' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: {
        code: 'CONFLICT',
        message: 'Event code already exists',
      },
    });
  });

  it('returns 404 when updating an unknown event', async () => {
    const res = await request(app)
      .put('/api/events/000000000000000000000000')
      .set('Authorization', admin())
      .send({ name: 'Nope' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('Events API - Delete', () => {
  it('lets an admin delete an event', async () => {
    const created = await eventService.createEvent(event({ code: 'DEL-1' }));

    const res = await request(app)
      .delete(`/api/events/${created.id}`)
      .set('Authorization', admin());

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      message: 'Event deleted successfully',
    });
    expect(await Event.findById(created.id).lean()).toBeNull();
  });

  it('returns 404 when deleting an unknown event', async () => {
    const res = await request(app)
      .delete('/api/events/000000000000000000000000')
      .set('Authorization', admin());

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
