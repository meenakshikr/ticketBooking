import { api } from './client';
import type { Event, Paginated } from '../types';

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface CreateEventRequest {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export interface UpdateEventRequest {
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  price?: number;
  seatsAvailable?: number;
}

export interface AddSeatsRequest {
  seats: number;
}

interface EventEnvelope {
  success: boolean;
  data: Event | Event[];
  meta?: { page: number; limit: number };
}

export const eventsApi = {
  list: async (params?: Record<string, string | number>) => {
    const r = await api.get<EventEnvelope>('/events', { params });
    return { data: r.data.data as Event[], meta: r.data.meta ?? { page: 1, limit: 12 } };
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
  addSeats: async (id: string, data: AddSeatsRequest) => {
    const r = await api.post<EventEnvelope>(`/events/${id}/add-seats`, data);
    return r.data.data as Event;
  },
};
