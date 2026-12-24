import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional();
const phoneSchema = z.string().trim().min(3).max(32).regex(/^[+()\d\s.-]+$/).refine((value) => value.replace(/\D/g, "").length >= 3);

export const customerCreateSchema = z.object({
  customerType: z.enum(["individual", "business"]),
  displayName: z.string().trim().min(1).max(120),
  businessName: optionalText(120),
  primaryPhone: phoneSchema.optional(),
  email: z.string().trim().email().max(254).optional().or(z.literal("")),
}).strict().superRefine((value, context) => {
  if (value.customerType === "business" && !value.businessName) {
    context.addIssue({ code: "custom", path: ["businessName"], message: "Business name is required for business customers." });
  }
});

export const customerUpdateSchema = z.object({
  customerType: z.enum(["individual", "business"]).optional(),
  displayName: z.string().trim().min(1).max(120).optional(),
  businessName: optionalText(120),
  primaryPhone: phoneSchema.optional(),
  email: z.string().trim().email().max(254).optional().or(z.literal("")),
  status: z.enum(["active", "archived"]).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export const contactCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: phoneSchema,
  email: z.string().trim().email().max(254).optional().or(z.literal("")),
  roleOrRelationship: optionalText(80),
  locationId: z.string().trim().min(1).max(128).optional(),
  isPrimary: z.boolean().default(false),
  notes: optionalText(1000),
}).strict();

export const locationCreateSchema = z.object({
  label: z.string().trim().min(1).max(80),
  locationType: z.enum(["home", "shop", "factory", "site", "other"]),
  addressLine1: optionalText(160),
  addressLine2: optionalText(160),
  area: optionalText(120),
  city: optionalText(100),
  state: optionalText(100),
  postalCode: optionalText(20),
  country: optionalText(80),
  landmarkOrDirections: optionalText(300),
  contactName: optionalText(120),
  contactPhone: phoneSchema.optional(),
  contactEmail: z.string().trim().email().max(254).optional().or(z.literal("")),
  isDefault: z.boolean().default(false),
}).strict().refine((value) => Boolean(value.addressLine1 || value.area || value.city), {
  message: "Provide at least an address line, area or city.",
});

export const enquiryCreateSchema = z.object({
  customerId: z.string().trim().min(1).max(128).optional(),
  contactName: optionalText(120),
  contactPhone: phoneSchema.optional(),
  source: z.enum(["whatsapp", "phone", "walk_in", "website", "other"]),
  productCategories: z.array(z.enum(["stencils", "motor_covers", "chimneys"])).min(1).max(3).refine((values) => new Set(values).size === values.length),
  initialRequirements: z.string().trim().min(1).max(3000),
  assignedAdminUid: z.string().trim().min(1).max(128).optional(),
}).strict().refine((value) => Boolean(value.customerId || value.contactName || value.contactPhone), {
  message: "Provide a customer or contact name/phone.",
});

export const communicationCreateSchema = z.object({
  channel: z.enum(["whatsapp", "phone", "walk_in", "website", "other"]),
  summary: z.string().trim().min(1).max(2000),
  occurredAt: z.string().datetime({ offset: true }).optional(),
}).strict();

export type CustomerCreateInput = z.infer<typeof customerCreateSchema>;
export type CustomerUpdateInput = z.infer<typeof customerUpdateSchema>;
export type ContactCreateInput = z.infer<typeof contactCreateSchema>;
export type LocationCreateInput = z.infer<typeof locationCreateSchema>;
export type EnquiryCreateInput = z.infer<typeof enquiryCreateSchema>;
export type CommunicationCreateInput = z.infer<typeof communicationCreateSchema>;

export const followUpCreateSchema = z.object({
  dueAt: z.string().datetime({ offset: true }),
  timeZone: z.literal("Asia/Kolkata").default("Asia/Kolkata"),
  notes: optionalText(1000),
  assignedAdminUid: z.string().trim().min(1).max(128).optional(),
}).strict();

export const followUpCompleteSchema = z.object({
  outcomeNotes: optionalText(1000),
}).strict();

export const followUpRescheduleSchema = z.object({
  dueAt: z.string().datetime({ offset: true }),
  timeZone: z.literal("Asia/Kolkata").default("Asia/Kolkata"),
  notes: optionalText(1000),
}).strict();

export type FollowUpCreateInput = z.infer<typeof followUpCreateSchema>;
export type FollowUpCompleteInput = z.infer<typeof followUpCompleteSchema>;
export type FollowUpRescheduleInput = z.infer<typeof followUpRescheduleSchema>;
