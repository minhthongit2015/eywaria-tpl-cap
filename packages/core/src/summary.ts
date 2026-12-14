import { z } from 'zod';

export const appSummarySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  primaryAction: z.string().min(1),
  secondaryAction: z.string().min(1),
});

export type AppSummary = z.infer<typeof appSummarySchema>;

/**
 * How the app describes itself.
 *
 * Navigation is deliberately not here: the entry package's route table is the
 * single source of both the routes and the navigation derived from them, so a
 * second list in this package could only ever drift out of sync with it.
 */
export const defaultAppSummary: AppSummary = appSummarySchema.parse({
  name: 'Eywaria Mobile',
  description:
    'A production-shaped SolidJS app that ships as a web build and as an Android and iOS binary from one source.',
  primaryAction: 'Review today',
  secondaryAction: 'Plan next release',
});
