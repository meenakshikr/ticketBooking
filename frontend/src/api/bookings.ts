import { api } from './client';
import type { Booking } from '../types';

export interface BookRequest {
  tickets: number;
}

export const bookingsApi = {
  book: (eventId: string, data: BookRequest) =>
    api.post<Booking>(`/events/${eventId}/book`, data).then((r) => r.data),
  mine: () => api.get<Booking[]>('/bookings/me').then((r) => r.data),
  cancel: (id: string) =>
    api.post<Booking>(`/bookings/${id}/cancel`).then((r) => r.data),
};
