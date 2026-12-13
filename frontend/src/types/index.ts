export type Role = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isAdmin?: boolean;
}

export interface AuthTokens {
  token: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
  imageUrl?: string;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number };
}

export interface ApiError {
  code: string;
  message: string;
}
