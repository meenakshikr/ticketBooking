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

export const eventsApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<Paginated<Event>>('/events', { params }).then((r) => r.data),
  search: (filters: EventFilters, params?: Record<string, string | number>) =>
    api
      .get<Paginated<Event>>('/events/search', {
        params: { ...filters, ...params },
      })
      .then((r) => r.data),
  get: (id: string) => api.get<Event>(`/events/${id}`).then((r) => r.data),
  create: (data: CreateEventRequest) =>
    api.post<Event>('/events', data).then((r) => r.data),
  update: (id: string, data: UpdateEventRequest) =>
    api.patch<Event>(`/events/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/events/${id}`).then((r) => r.data),
  addSeats: (id: string, data: AddSeatsRequest) =>
    api.post<Event>(`/events/${id}/add-seats`, data).then((r) => r.data),
};
