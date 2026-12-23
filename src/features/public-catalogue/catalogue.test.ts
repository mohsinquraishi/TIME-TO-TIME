import { describe, expect, it } from "vitest";
import { getPublicProduct, PUBLIC_PRODUCTS } from "./catalogue";

describe("public product catalogue", () => {
  it("contains exactly the three confirmed GI-sheet product categories", () => {
    expect(PUBLIC_PRODUCTS.map((product) => product.slug)).toEqual(["stencils", "motor-covers", "chimneys"]);
    expect(PUBLIC_PRODUCTS.every((product) => product.name.startsWith("GI-sheet") || product.name.startsWith("Custom GI-sheet"))).toBe(true);
  });

  it("publishes only confirmed stencil size and availability facts", () => {
    expect(getPublicProduct("stencils")?.facts).toEqual([
      "Sizes from 0.5 to 24 inches.",
      "Larger sizes may be requested.",
      "Available designs are limited.",
    ]);
  });

  it("publishes only the confirmed motor cover horsepower options", () => {
    expect(getPublicProduct("motor-covers")?.facts).toEqual(["0.5 HP", "1 HP", "1.5 HP", "2 HP"]);
  });

  it("states the chimney measurement and Hyderabad restrictions", () => {
    expect(getPublicProduct("chimneys")?.facts).toEqual([
      "A site measurement is required.",
      "Chimney service is available in Hyderabad only.",
    ]);
  });

  it("does not include price, warranty, certification or delivery claims", () => {
    const content = JSON.stringify(PUBLIC_PRODUCTS).toLowerCase();
    for (const term of ["₹", "price", "warranty", "certified", "guaranteed", "delivery"]) {
      expect(content).not.toContain(term);
    }
  });
});
