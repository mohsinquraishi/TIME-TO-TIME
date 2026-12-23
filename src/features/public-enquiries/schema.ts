import { z } from "zod";

const contactPhone = z.string().trim().min(7).max(32)
  .regex(/^[+()\d\s.-]+$/)
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid phone number.");

const optionalEmail = z.string().trim().max(254).email().optional().or(z.literal(""));
const optionalLocation = z.string().trim().max(160).optional();

export const publicEnquirySchema = z.object({
  contactName: z.string().trim().min(1).max(120),
  contactPhone,
  contactEmail: optionalEmail,
  contactLocation: optionalLocation,
  productCategories: z.array(z.enum(["stencils", "motor_covers", "chimneys"]))
    .min(1).max(3)
    .refine((values) => new Set(values).size === values.length, "Choose each product category only once."),
  message: z.string().trim().min(1).max(3000),
  website: z.string().max(120).optional(),
  formStartedAt: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
}).strict();

export type PublicEnquiryInput = z.infer<typeof publicEnquirySchema>;
