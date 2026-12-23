export const PUBLIC_PRODUCTS = [
  {
    slug: "stencils",
    name: "GI-sheet stencils",
    summary: "GI-sheet stencils in sizes from 0.5 to 24 inches.",
    facts: [
      "Sizes from 0.5 to 24 inches.",
      "Larger sizes may be requested.",
      "Available designs are limited.",
    ],
    enquiryLabel: "Enquire about stencils",
  },
  {
    slug: "motor-covers",
    name: "GI-sheet motor covers",
    summary: "GI-sheet motor covers for 0.5 HP, 1 HP, 1.5 HP and 2 HP motors.",
    facts: ["0.5 HP", "1 HP", "1.5 HP", "2 HP"],
    enquiryLabel: "Enquire about motor covers",
  },
  {
    slug: "chimneys",
    name: "Custom GI-sheet chimneys",
    summary: "Custom GI-sheet chimneys for Hyderabad sites.",
    facts: [
      "A site measurement is required.",
      "Chimney service is available in Hyderabad only.",
    ],
    enquiryLabel: "Enquire about a chimney",
  },
] as const;

export type PublicProductSlug = (typeof PUBLIC_PRODUCTS)[number]["slug"];
export type PublicProduct = (typeof PUBLIC_PRODUCTS)[number];

export function getPublicProduct(slug: string): PublicProduct | undefined {
  return PUBLIC_PRODUCTS.find((product) => product.slug === slug);
}

export function isPublicProductSlug(value: string): value is PublicProductSlug {
  return PUBLIC_PRODUCTS.some((product) => product.slug === value);
}
