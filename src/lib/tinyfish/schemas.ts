import { z } from "zod";

export const tinySearchResultItemSchema = z.object({
  position: z.number().optional(),
  title: z.string().min(1),
  url: z.string().url(),
  snippet: z.string().optional().default(""),
  site_name: z.string().optional(),
  published_date: z.string().optional(),
});

export const tinySearchResponseSchema = z.object({
  results: z.array(tinySearchResultItemSchema).default([]),
});

export type TinySearchResult = z.infer<typeof tinySearchResultItemSchema>;
