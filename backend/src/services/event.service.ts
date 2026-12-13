import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../errors/AppError';
import { eventRepository } from '../repositories/event.repository';

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
  imageUrl?: string;
}

export interface EventSearchFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  dateFrom?: string;
  dateTo?: string;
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
  imageUrl?: string;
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
  imageUrl?: string;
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
  imageUrl: event.imageUrl,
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
    filters: EventSearchFilters,
    skip = 0,
    limit = 20,
  ): Promise<PublicEvent[]> {
    const events = await eventRepository.search(filters, skip, limit);
    return events.map(toPublicEvent);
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

  async addSeats(eventId: string, seats: number): Promise<PublicEvent> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new BadRequestError('Seats must be a positive whole number');
    }

    const event = await eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const updated = await eventRepository.incrementSeats(eventId, seats);
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return toPublicEvent(updated);
  },
};
