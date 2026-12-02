import { z } from "zod";
import { Priority } from "@/generated/prisma/enums"


export const ticketSchema = z.object({
  subject: z.string().trim().min(3, "Subject must contain at least 3 characters.").max(100, "Subject cannot exceeds 100 characters"),
  description: z.string().trim().min(10, "Description must contain at leat 10 chracters.").max(800, "Description cannot exceeds 800 characters!"),
  priority:z.enum(Priority,{error:"Please select an valid option."}),
});

export type TicketData = z.infer<typeof ticketSchema>;

