import { z } from 'zod';

const categories = [
  'concert',
  'conference',
  'sports',
  'theatre',
] as const;

export const createEventSchema = z.object({
  code: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Event name is required'),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: z.enum(categories, {
    message: 'Category must be concert, conference, sports or theatre',
  }),
  dateTime: z.coerce.date({ message: 'Event date is required' }),
  price: z.coerce
    .number()
    .int('Price must be a whole number')
    .min(0, 'Price cannot be negative'),
  seatsAvailable: z.coerce
    .number()
    .int('Seats must be a whole number')
    .min(0, 'Seats cannot be negative'),
  imageUrl: z.string().url('Image URL must be a valid URL').optional().or(z.literal('')),
});

export const updateEventSchema = createEventSchema.partial();

export const addSeatsSchema = z.object({
  seats: z
    .coerce
    .number()
    .int('Seats must be a whole number')
    .min(1, 'Seats must be at least 1'),
});

export const searchSchema = z.object({
  q: z.string().trim().optional(),
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.enum(categories, {
    message: 'Category must be concert, conference, sports or theatre',
  }).optional(),
  minPrice: z.coerce.number().int('Price must be a whole number').min(0, 'Price cannot be negative').optional(),
  maxPrice: z.coerce.number().int('Price must be a whole number').min(0, 'Price cannot be negative').optional(),
  dateFrom: z.coerce.date({ message: 'Invalid date' }).optional(),
  dateTo: z.coerce.date({ message: 'Invalid date' }).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
