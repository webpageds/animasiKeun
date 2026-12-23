import { z } from "zod";

export const createProjectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  prompt: z.string().trim().max(5000).optional().default(""),
  video_mode: z.enum(["cartoon","explainer","motion","hybrid"]).default("cartoon"),
  aspect_ratio: z.enum(["9:16","16:9","1:1"]).default("9:16"),
  duration_seconds: z.number().int().min(1).max(900).default(30),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
