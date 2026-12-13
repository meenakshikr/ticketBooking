import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .coerce
    .number()
    .int('Tickets must be a whole number')
    .min(1, 'Tickets must be a positive whole number'),
});
