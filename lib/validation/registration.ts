import { z } from 'zod';
import { getEventById, isEventEligible, isIndiaCountry } from '@/config/events';
import {
  emailSchema,
  honeypotSchema,
  nonEmptyString,
  turnstileTokenSchema,
  whatsappPhoneSchema,
} from './common';

export const TeamMemberSchema = z.object({
  fullName: nonEmptyString('Member name', 2, 100),
  registerNumber: nonEmptyString('Register No. / Student ID', 2, 60),
  course: nonEmptyString('Course / Program', 2, 80),
  email: emailSchema,
  phone: whatsappPhoneSchema,
  riotId: z.string().trim().max(60, 'Riot ID is too long.').optional().default(''),
  transactionId: z.string().trim().max(100, 'Transaction ID is too long.').optional().default(''),
  paymentScreenshotPath: z.string().trim().max(300).optional().default(''),
});

/** Paths the upload route creates for student IDs: <date>/<uuid>.<ext> */
export const STUDENT_ID_PATH =
  /^\d{4}-\d{2}-\d{2}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp|pdf)$/;

const RegistrationFieldsBase = z.object({
  participantCategory: z.enum(['national', 'international'], {
    message: 'Select whether you are a National or International student.',
  }),
  eventId: z.string().trim().min(1, 'Select an event.'),
  teamName: z.string().trim().max(80, 'Team name must be 80 characters or fewer.').optional().default(''),
  collegeName: nonEmptyString('Institution / College name', 2, 160),
  country: z.string().trim().min(2, 'Choose your country of study.').max(80, 'Country of study is too long.'),
  leadName: nonEmptyString('Full name', 2, 100),
  leadRegisterNumber: nonEmptyString('Register Number / Student ID', 2, 60),
  leadCourse: nonEmptyString('Course / Program', 2, 80),
  leadSemesterSection: nonEmptyString('Semester & Section', 1, 60),
  leadEmail: emailSchema,
  leadPhone: whatsappPhoneSchema,
  leadRiotId: z.string().trim().max(60, 'Riot ID is too long.').optional().default(''),
  /** Additional teammates excluding the team lead. */
  members: z.array(TeamMemberSchema).default([]),
  paymentSplit: z.enum(['free', 'combined', 'per_member']).default('combined'),
  transactionId: z.string().trim().max(100, 'Transaction ID is too long.').optional().default(''),
  paymentScreenshotPath: z.string().trim().max(300).optional().default(''),
  /** International only: storage path of the uploaded student ID (see /api/upload-payment-screenshot, kind=student-id). */
  studentIdProofPath: z
    .string()
    .trim()
    .max(300)
    .regex(STUDENT_ID_PATH, 'Upload your student ID again.')
    .or(z.literal(''))
    .optional()
    .default(''),
  ruleAcknowledged: z.boolean().refine((val) => val === true, {
    message: 'Please acknowledge the event rules before submitting.',
  }),
});

type RegistrationFields = z.infer<typeof RegistrationFieldsBase>;

function validateRegistrationRules(data: RegistrationFields, ctx: z.RefinementCtx) {
  const event = getEventById(data.eventId);
  if (!event) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['eventId'],
      message: 'Selected event is not valid.',
    });
    return;
  }

  if (!isEventEligible(event, data.participantCategory)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['eventId'],
      message: `International students can register for the 5 online events only. ${event.name} is an offline event.`,
    });
  }

  if (data.participantCategory === 'international') {
    if (isIndiaCountry(data.country)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['country'],
        message:
          'International registration is for students studying outside India. Students in India register as Indian – National.',
      });
    }
    if (!data.studentIdProofPath) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['studentIdProofPath'],
        message: 'Upload your student ID card to register as an International student.',
      });
    }
  }

  if (event.teamMode === 'team' && data.members.length > 0 && data.teamName.trim().length < 2) {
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

  if (event.requiresRiotId) {
    if (!/.+#.+/.test(data.leadRiotId.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['leadRiotId'],
        message: 'Enter your Riot ID with tag (e.g. PlayerName#TAG).',
      });
    }
    data.members.forEach((member, idx) => {
      if (!/.+#.+/.test(member.riotId.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', idx, 'riotId'],
          message: 'Enter a valid Riot ID with tag (e.g. PlayerName#TAG).',
        });
      }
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

  if (data.participantCategory === 'national') {
    if (data.country.length >= 2 && !isIndiaCountry(data.country)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['country'],
        message:
          'Indian – National registration is for students studying in India. Students studying outside India register as International.',
      });
    }
    if (data.paymentSplit === 'free') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['paymentSplit'],
        message: 'Select a payment option for Indian – National student registration.',
      });
    }
    if (
      (event.teamMode === 'solo' || event.feeBasis === 'per_team' || data.members.length === 0) &&
      data.paymentSplit === 'per_member'
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['paymentSplit'],
        message: `${event.name} uses a single combined payment.`,
      });
    }
    if (data.transactionId.trim().length < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['transactionId'],
        message: 'Enter the payment Transaction / UTR ID (at least 4 characters).',
      });
    }
    if (!data.paymentScreenshotPath.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['paymentScreenshotPath'],
        message: 'Upload the payment screenshot.',
      });
    }

    if (data.paymentSplit === 'per_member') {
      data.members.forEach((member, idx) => {
        if (member.transactionId.trim().length < 4) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['members', idx, 'transactionId'],
            message: 'Enter this teammate’s Transaction / UTR ID.',
          });
        }
        if (!member.paymentScreenshotPath.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['members', idx, 'paymentScreenshotPath'],
            message: 'Upload this teammate’s payment screenshot.',
          });
        }
      });
    }
  }
}

export const RegistrationEntrySchema = RegistrationFieldsBase.extend({
  idempotencyKey: z.string().uuid('Invalid idempotency key.').optional(),
}).superRefine(validateRegistrationRules);

export const RegistrationSchema = RegistrationFieldsBase.extend({
  turnstileToken: turnstileTokenSchema,
  website: honeypotSchema,
}).superRefine(validateRegistrationRules);

export const MultiRegistrationSchema = z
  .object({
    entries: z
      .array(RegistrationEntrySchema)
      .min(1, 'Add at least one event to register.')
      .max(10, 'You can register for at most 10 events in one submission.'),
    turnstileToken: turnstileTokenSchema,
    website: honeypotSchema,
  })
  .superRefine((data, ctx) => {
    const seenEvents = new Set<string>();
    data.entries.forEach((entry, idx) => {
      if (seenEvents.has(entry.eventId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['entries', idx, 'eventId'],
          message: 'Duplicate event in the same submission — remove one copy.',
        });
      }
      seenEvents.add(entry.eventId);
    });
  });

export type TeamMemberInput = z.infer<typeof TeamMemberSchema>;
export type RegistrationEntryInput = z.infer<typeof RegistrationEntrySchema>;
export type RegistrationInput = z.infer<typeof RegistrationSchema>;
export type MultiRegistrationInput = z.infer<typeof MultiRegistrationSchema>;
