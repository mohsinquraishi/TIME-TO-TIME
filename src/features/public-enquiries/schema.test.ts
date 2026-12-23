import { describe, expect, it } from "vitest";
import { publicEnquirySchema } from "./schema";

const valid = {
  contactName: "Test Contact",
  contactPhone: "+91 98765 43210",
  productCategories: ["stencils"],
  message: "I would like to enquire about a stencil.",
  formStartedAt: 1_800_000_000_000,
};

describe("public enquiry schema", () => {
  it("accepts the minimum required contact and enquiry data", () => {
    expect(publicEnquirySchema.parse(valid)).toMatchObject({
      contactName: "Test Contact",
      productCategories: ["stencils"],
    });
  });

  it("accepts optional email and location", () => {
    expect(publicEnquirySchema.parse({
      ...valid, contactEmail: "person@example.com", contactLocation: "Hyderabad",
    })).toMatchObject({ contactEmail: "person@example.com", contactLocation: "Hyderabad" });
  });

  it("rejects missing contact details, message or category", () => {
    expect(publicEnquirySchema.safeParse({ ...valid, contactName: "" }).success).toBe(false);
    expect(publicEnquirySchema.safeParse({ ...valid, contactPhone: "abc" }).success).toBe(false);
    expect(publicEnquirySchema.safeParse({ ...valid, message: "" }).success).toBe(false);
    expect(publicEnquirySchema.safeParse({ ...valid, productCategories: [] }).success).toBe(false);
  });

  it("rejects duplicate categories, extra fields and oversized messages", () => {
    expect(publicEnquirySchema.safeParse({ ...valid, productCategories: ["stencils", "stencils"] }).success).toBe(false);
    expect(publicEnquirySchema.safeParse({ ...valid, internalStatus: "approved" }).success).toBe(false);
    expect(publicEnquirySchema.safeParse({ ...valid, message: "x".repeat(3001) }).success).toBe(false);
  });

  it("allows a honeypot value to be evaluated by the route without storing it", () => {
    expect(publicEnquirySchema.parse({ ...valid, website: "bot-filled-field" }).website).toBe("bot-filled-field");
  });
});
