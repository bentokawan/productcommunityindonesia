import { z } from "zod";

export const publishToggleSchema = z.object({
  id: z.string().uuid(),
  isPublished: z.boolean(),
});
