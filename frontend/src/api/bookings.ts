import { api } from './client';
import type { Booking } from '../types';

export interface BookRequest {
  tickets: number;
}

interface BookingEnvelope {
  success: boolean;
  data: Booking | Booking[];
}

let activeCancel: AbortController | null = null;

export const bookingsApi = {
  book: async (eventId: string, data: BookRequest) => {
    const r = await api.post<BookingEnvelope>(`/events/${eventId}/book`, data);
    return r.data.data as Booking;
  },
  mine: async () => {
    const r = await api.get<BookingEnvelope>('/bookings/me');
    return r.data.data as Booking[];
  },
  list: async () => {
    const r = await api.get<BookingEnvelope>('/bookings/me');
    return r.data.data as Booking[];
  },
  cancel: async (id: string) => {
    activeCancel?.abort();
    const controller = new AbortController();
    activeCancel = controller;
    try {
      const r = await api.post<BookingEnvelope>(`/bookings/${id}/cancel`, undefined, {
        signal: controller.signal,
      });
      return r.data.data as Booking;
    } finally {
      if (activeCancel === controller) activeCancel = null;
    }
  },
  abortCancel: () => {
    activeCancel?.abort();
    activeCancel = null;
  },
};
