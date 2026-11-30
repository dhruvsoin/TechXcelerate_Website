import { z } from 'zod';
import {
  emailSchema,
  honeypotSchema,
  indianPhoneSchema,
  nonEmptyString,
  turnstileTokenSchema,
} from './common';

export const AccommodationSchema = z
  .object({
    registrationCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^TXC-[A-Z]{4}-\d{3}$/, 'Enter a valid registration ID (e.g. TXC-HACK-001).')
      .optional()
      .or(z.literal('')),
    fullName: nonEmptyString('Full name', 2, 100),
    email: emailSchema,
    phone: indianPhoneSchema,
    collegeName: nonEmptyString('College name', 2, 160),
    gender: z.enum(['male', 'female', 'other'], {
      message: 'Select a gender option.',
    }),
    checkInDate: z.string().trim().min(1, 'Select a check-in date.'),
    checkOutDate: z.string().trim().min(1, 'Select a check-out date.'),
    peopleCount: z.coerce
      .number()
      .int('Number of people must be a whole number.')
      .min(1, 'At least 1 person is required.')
      .max(10, 'Maximum 10 people per request.'),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.').optional().default(''),
    turnstileToken: turnstileTokenSchema,
    website: honeypotSchema,
  })
  .superRefine((data, ctx) => {
    const checkIn = Date.parse(data.checkInDate);
    const checkOut = Date.parse(data.checkOutDate);
    if (Number.isNaN(checkIn)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkInDate'],
        message: 'Enter a valid check-in date.',
      });
    }
    if (Number.isNaN(checkOut)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOutDate'],
        message: 'Enter a valid check-out date.',
      });
    }
    if (!Number.isNaN(checkIn) && !Number.isNaN(checkOut) && checkOut < checkIn) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOutDate'],
        message: 'Check-out date must be on or after the check-in date.',
      });
    }
  });

export type AccommodationInput = z.infer<typeof AccommodationSchema>;
