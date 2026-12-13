import { Event } from 'src/models/event.model';

describe('Event indexes', () => {
  it('has the spec-mandated indexes', async () => {
    await Event.init();

    const indexes = await Event.collection.indexes();
    const keys = indexes.map((index) => index.key);

    expect(keys).toContainEqual({ dateTime: 1, category: 1 });
    expect(keys).toContainEqual({ price: 1 });
    expect(keys).toContainEqual({ name: 'text', venue: 'text' });
  });
});
