import { api } from './client';
import type { Event, Paginated } from '../types';

export interface EventFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface ListEventsParams {
  page?: number;
  limit?: number;
  q?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CreateEventRequest {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
  imageUrl?: string;
}

export interface UpdateEventRequest {
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  price?: number;
  seatsAvailable?: number;
  imageUrl?: string;
}

export interface AddSeatsRequest {
  seats: number;
}

interface EventEnvelope {
  success: boolean;
  data: Event | Event[];
  meta?: { page: number; limit: number };
}

const envelope = (r: { data: EventEnvelope }, fallbackLimit = 12) => ({
  data: r.data.data as Event[],
  meta: r.data.meta ?? { page: 1, limit: fallbackLimit },
});

export const eventsApi = {
  list: async (params?: ListEventsParams) => {
    const { q, venue, category, from, to, minPrice, maxPrice, page, limit } = params ?? {};
    const r = await api.get<EventEnvelope>('/events/search', {
      params: {
        q: q || undefined,
        venue: venue || undefined,
        category: category || undefined,
        dateFrom: from || undefined,
        dateTo: to || undefined,
        minPrice,
        maxPrice,
        page,
        limit,
      },
    });
    return envelope(r, limit ?? 12);
  },
  search: async (filters: EventFilters, params?: Record<string, string | number>) => {
    const r = await api.get<EventEnvelope>('/events/search', {
      params: { ...filters, ...params },
    });
    return { data: r.data.data as Event[], meta: r.data.meta ?? { page: 1, limit: 12 } };
  },
  get: async (id: string) => {
    const r = await api.get<EventEnvelope>(`/events/${id}`);
    return r.data.data as Event;
  },
  create: async (data: CreateEventRequest) => {
    const r = await api.post<EventEnvelope>('/events', data);
    return r.data.data as Event;
  },
  update: async (id: string, data: UpdateEventRequest) => {
    const r = await api.patch<EventEnvelope>(`/events/${id}`, data);
    return r.data.data as Event;
  },
  remove: async (id: string) => {
    const r = await api.delete<EventEnvelope>(`/events/${id}`);
    return r.data.data as Event;
  },
  delete: async (id: string) => {
    const r = await api.delete<EventEnvelope>(`/events/${id}`);
    return r.data.data as Event;
  },
  addSeats: async (id: string, data: AddSeatsRequest) => {
    const r = await api.post<EventEnvelope>(`/events/${id}/add-seats`, data);
    return r.data.data as Event;
  },
};
