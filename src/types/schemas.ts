import { z } from "zod";

export const SpinRequestSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radius: z.number().min(500).max(5000).default(1000),
  minRating: z.number().min(0).max(5).default(3.5),
  maxBudget: z.number().positive().nullable().default(null),
  openNow: z.boolean().default(true),
  category: z.enum(["all", "warteg", "mie_bakso", "seafood", "cafe", "fastfood", "sushi", "pizza", "padang"])
             .default("all"),
  skipIds: z.array(z.string()).default([]),
});

export type SpinRequest = z.infer<typeof SpinRequestSchema>;
