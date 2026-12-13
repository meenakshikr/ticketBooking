import { api } from './client';
import type { Booking } from '../types';

export interface BookRequest {
  tickets: number;
}

interface BookingEnvelope {
  success: boolean;
  data: Booking | Booking[];
}

export const bookingsApi = {
  book: async (eventId: string, data: BookRequest) => {
    const r = await api.post<BookingEnvelope>(`/events/${eventId}/book`, data);
    return r.data.data as Booking;
  },
  mine: async () => {
    const r = await api.get<BookingEnvelope>('/bookings/me');
    return r.data.data as Booking[];
  },
  cancel: async (id: string) => {
    const r = await api.post<BookingEnvelope>(`/bookings/${id}/cancel`);
    return r.data.data as Booking;
  },
};
