import { z } from "zod";
import {
  mentorStructuredResponseSchema,
  roadmapAiOutputSchema,
} from "@/lib/validations/xplo";

export { mentorStructuredResponseSchema, roadmapAiOutputSchema };

export const deepseekChoiceSchema = z.object({
  message: z.object({
    content: z.string().nullable().optional(),
  }),
});

export const deepseekChatCompletionSchema = z.object({
  id: z.string().optional(),
  model: z.string().optional(),
  choices: z.array(deepseekChoiceSchema).min(1),
});
