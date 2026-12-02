import { z } from 'zod';

const INDIAN_MOBILE_REGEX = /^(?:\+91|0)?[6-9]\d{9}$/;
const WHATSAPP_PHONE_REGEX = /^\+?[0-9]{8,15}$/;

export function nonEmptyString(label: string, min = 2, max = 120) {
  return z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or fewer.`);
}

export const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address.')
  .max(160, 'Email address is too long.')
  .transform((value) => value.toLowerCase());

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .refine((value) => INDIAN_MOBILE_REGEX.test(value), {
    message: 'Enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +919876543210).',
  });

/** Supports both Indian and international WhatsApp numbers (8–15 digits, optional leading +). */
export const whatsappPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .refine((value) => WHATSAPP_PHONE_REGEX.test(value), {
    message: 'Enter a valid WhatsApp number (8–15 digits; include country code like +971501234567 if outside India).',
  });

/** Must remain empty; bots that auto-fill hidden fields are rejected. */
export const honeypotSchema = z
  .string()
  .max(0, 'Invalid submission.')
  .optional()
  .default('');

export const turnstileTokenSchema = z
  .string()
  .trim()
  .min(1, 'Please complete the verification check.');
