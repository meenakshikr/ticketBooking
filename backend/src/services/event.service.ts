import { ConflictError, NotFoundError } from '../errors/AppError';
import { eventRepository } from '../repositories/event.repository';

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
}

export interface PublicEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
}

interface EventDocumentLike {
  _id: unknown;
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
}

const toPublicEvent = (event: EventDocumentLike): PublicEvent => ({
  id: String(event._id),
  code: event.code,
  name: event.name,
  venue: event.venue,
  category: event.category,
  dateTime: event.dateTime,
  price: event.price,
  seatsAvailable: event.seatsAvailable,
});

export const eventService = {
  async createEvent(data: EventInput): Promise<PublicEvent> {
    const existing = await eventRepository.findByCode(data.code);
    if (existing) {
      throw new ConflictError('Event code already exists');
    }

    const event = await eventRepository.create(data);
    return toPublicEvent(event);
  },

  async getUpcoming(skip = 0, limit = 20): Promise<PublicEvent[]> {
    const events = await eventRepository.findUpcoming(skip, limit);
    return events.map(toPublicEvent);
  },

  async search(
    _filters: unknown,
    _skip = 0,
    _limit = 20,
  ): Promise<unknown[]> {
    throw new Error('Not implemented');
  },

  async getById(id: string): Promise<PublicEvent> {
    const event = await eventRepository.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return toPublicEvent(event);
  },

  async updateEvent(
    id: string,
    data: Partial<EventInput>,
  ): Promise<PublicEvent> {
    if (data.code) {
      const existing = await eventRepository.findByCode(data.code);
      if (existing && String(existing._id) !== id) {
        throw new ConflictError('Event code already exists');
      }
    }

    const event = await eventRepository.update(id, data);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return toPublicEvent(event);
  },

  async deleteEvent(id: string): Promise<void> {
    const deleted = await eventRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError('Event not found');
    }
  },
};
