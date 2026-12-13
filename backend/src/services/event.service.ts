import { ConflictError } from '../errors/AppError';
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

export const eventService = {
  async createEvent(data: EventInput): Promise<PublicEvent> {
    const existing = await eventRepository.findByCode(data.code);
    if (existing) {
      throw new ConflictError('Event code already exists');
    }

    const event = await eventRepository.create(data);

    return {
      id: String(event._id),
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: event.dateTime,
      price: event.price,
      seatsAvailable: event.seatsAvailable,
    };
  },

  async getUpcoming(_skip = 0, _limit = 20): Promise<unknown[]> {
    throw new Error('Not implemented');
  },

  async search(
    _filters: unknown,
    _skip = 0,
    _limit = 20,
  ): Promise<unknown[]> {
    throw new Error('Not implemented');
  },

  async getById(_id: string): Promise<unknown> {
    throw new Error('Not implemented');
  },

  async updateEvent(_id: string, _data: unknown): Promise<unknown> {
    throw new Error('Not implemented');
  },

  async deleteEvent(_id: string): Promise<unknown> {
    throw new Error('Not implemented');
  },
};
