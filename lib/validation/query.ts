import { z } from 'zod';
import {
  emailSchema,
  honeypotSchema,
  indianPhoneSchema,
  nonEmptyString,
  turnstileTokenSchema,
} from './common';

export const QUERY_CATEGORIES = [
  'general',
  'registration',
  'events',
  'accommodation',
  'sponsorship',
  'other',
] as const;

export const QuerySchema = z.object({
  name: nonEmptyString('Name', 2, 100),
  email: emailSchema,
  phone: indianPhoneSchema.optional().or(z.literal('')),
  category: z.enum(QUERY_CATEGORIES, {
    message: 'Select a query category.',
  }),
  subject: nonEmptyString('Subject', 3, 150),
  message: nonEmptyString('Message', 10, 2000),
  turnstileToken: turnstileTokenSchema,
  website: honeypotSchema,
});

export type QueryInput = z.infer<typeof QuerySchema>;
