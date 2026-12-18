import { z } from "zod";

/** Headline with one italic clay word (or short phrase): before + accent + after. */
export const headlineSchema = z.object({
  before: z.string(),
  accent: z.string(),
  after: z.string(),
});
export type Headline = z.infer<typeof headlineSchema>;
