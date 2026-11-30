import { z } from 'zod';
import { getEventById } from '@/config/events';
import {
  emailSchema,
  honeypotSchema,
  indianPhoneSchema,
  nonEmptyString,
  turnstileTokenSchema,
} from './common';

export const TeamMemberSchema = z.object({
  fullName: nonEmptyString('Member name', 2, 100),
  email: emailSchema,
  phone: indianPhoneSchema,
});

export const RegistrationSchema = z
  .object({
    eventId: z.string().trim().min(1, 'Select an event.'),
    teamName: z.string().trim().max(80, 'Team name must be 80 characters or fewer.').optional().default(''),
    collegeName: nonEmptyString('College name', 2, 160),
    leadName: nonEmptyString('Team lead name', 2, 100),
    leadEmail: emailSchema,
    leadPhone: indianPhoneSchema,
    /** Additional teammates excluding the team lead. */
    members: z.array(TeamMemberSchema).default([]),
    turnstileToken: turnstileTokenSchema,
    website: honeypotSchema,
  })
  .superRefine((data, ctx) => {
    const event = getEventById(data.eventId);
    if (!event) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['eventId'],
        message: 'Selected event is not valid.',
      });
      return;
    }

    if (event.teamMode === 'team' && data.teamName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['teamName'],
        message: 'Team name must be at least 2 characters.',
      });
    }

    const totalSize = 1 + data.members.length;
    if (totalSize < event.minTeamSize) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: `${event.name} requires at least ${event.minTeamSize} participant(s) including the team lead.`,
      });
    }
    if (totalSize > event.maxTeamSize) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: `${event.name} allows at most ${event.maxTeamSize} participant(s) including the team lead.`,
      });
    }

    const seenEmails = new Set<string>([data.leadEmail.toLowerCase()]);
    data.members.forEach((member, idx) => {
      const normalized = member.email.toLowerCase();
      if (seenEmails.has(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', idx, 'email'],
          message: 'Each team member must have a unique email address.',
        });
      }
      seenEmails.add(normalized);
    });
  });

export type TeamMemberInput = z.infer<typeof TeamMemberSchema>;
export type RegistrationInput = z.infer<typeof RegistrationSchema>;
