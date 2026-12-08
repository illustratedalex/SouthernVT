import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { basicBusinessListings } from "@/data/basicBusinessListings";
import importedBusinessListings from "@/data/imported-business-listings.json";
import { getDraftCategories, getDraftGuides, getDraftTowns } from "@/lib/content/draftEditorial";
import { proseBeforeDraftListings } from "@/lib/content/markdown";
import { getBusinessListingBySlug, getBusinessListings } from "@/lib/businessListings";
import { mockArticles } from "@/data/articles";
import type { BusinessListing } from "@/types/BusinessListing";

const root = process.cwd();

function markdownBody(relativePath: string) {
  const raw = fs.readFileSync(path.join(root, relativePath), "utf8");
  const match = raw.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing frontmatter in ${relativePath}`);
  }
  return `${match[1].replace(/^\n/, "").trimEnd()}\n`;
}

describe("draft editorial content", () => {
  it("keeps the supplied town, category, guide, about, and faq copy", () => {
    expect(getDraftTowns()).toHaveLength(19);
    expect(getDraftCategories()).toHaveLength(8);
    expect(getDraftGuides()).toHaveLength(5);

    for (const town of getDraftTowns()) {
      expect(town.status).toBe("draft");
      expect(markdownBody(`content/towns/${town.slug}.md`)).toBe(town.body);
      expect(proseBeforeDraftListings(town.body)).not.toMatch(/## Draft listings/);
    }

    for (const category of getDraftCategories()) {
      expect(category.status).toBe("draft");
      expect(markdownBody(`content/categories/${category.slug}.md`)).toBe(category.body);
    }

    for (const guide of getDraftGuides()) {
      expect(guide.status).toBe("published");
      expect(guide.body).toContain("## Sources");
      expect(markdownBody(`content/guides/${guide.slug}.md`)).toBe(guide.body);
    }

    expect(markdownBody("content/pages/about.md")).toContain("SouthernVT is an independent travel guide");
    expect(markdownBody("content/pages/faq.md")).toContain("## What towns does SouthernVT cover?");
  });

  it("does not replace an existing published guide slug", () => {
    const published = new Set(mockArticles.filter((article) => article.status === "published").map((article) => article.slug));
    for (const guide of getDraftGuides()) {
      expect(published.has(guide.slug)).toBe(false);
    }
  });
});

describe("merged business listings", () => {
  const imported = importedBusinessListings as BusinessListing[];

  it("keeps existing ids and adds draft listings without duplicates or verified claims", () => {
    const merged = getBusinessListings();
    const slugs = merged.map((listing) => listing.slug);
    const ids = merged.map((listing) => listing.id);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(ids).size).toBe(ids.length);
    expect(merged.some((listing) => listing.slug === "flatiron-exchange-bellows-falls")).toBe(false);

    for (const existing of basicBusinessListings) {
      const match = merged.find((listing) => listing.slug === existing.slug);
      expect(match?.id).toBe(existing.id);
    }

    for (const listing of merged) {
      expect(listing.status).toBe("basic");
      expect(listing.claimStatus).toBe("unclaimed");
      expect(listing.isVerified).toBe(false);
      expect(listing.isFeatured).toBe(false);
      expect(listing.isFoundingPartner).toBe(false);
    }

    const importedSlugs = new Set(imported.map((listing) => listing.slug));
    const retained = basicBusinessListings.filter((listing) => !importedSlugs.has(listing.slug));
    // Keep the original editorial entries while allowing the weekly collection to grow.
    expect(retained.map((listing) => listing.slug)).toEqual(expect.arrayContaining([
      "bennington-community-market",
      "rockingham-roasters-bellows-falls",
      "village-roost-wilmington",
      "yalla-vermont-brattleboro",
    ]));
    const legacy = basicBusinessListings.filter((listing) => /^business-basic-\d+$/.test(listing.id));
    expect(legacy).toHaveLength(126);
    expect(legacy.every((listing) => importedSlugs.has(listing.slug))).toBe(true);
    for (const listing of retained) {
      expect(listing.id).toBe(`business-basic-${listing.slug}`);
    }
    expect(merged).toHaveLength(basicBusinessListings.length + imported.length - 126 - 6);
    expect(getBusinessListingBySlug("the-works-bakery-caf-brattleboro")).toBeNull();
    expect(getBusinessListingBySlug("the-works-bakery-cafe-brattleboro")?.address).toContain("118 Main");
    expect(getBusinessListingBySlug("solo-farm-and-table-londonderry")?.website).toContain("solofarmandtable.com");
    expect(getBusinessListingBySlug("bonnet-main-cafe-manchester")?.address).toContain("15 Bonnet Street");
    expect(getBusinessListingBySlug("northshire-bookstore-manchester")?.website).toContain("northshire.com");
    expect(getBusinessListingBySlug("vermont-distillers-marlboro")).toBeNull();
    expect(getBusinessListingBySlug("vermont-distillers-brattleboro")?.category).toBe("Distillery");
    expect(getBusinessListingBySlug("vermont-distillers-brattleboro")?.isVerified).toBe(false);

    const flatIron = getBusinessListingBySlug("flat-iron-exchange-bellows-falls");
    expect(flatIron?.category).toBe("Restaurant");
    expect(flatIron?.website).toBe("http://www.flatironexchangevt.com/");
    expect(flatIron?.address).toContain("51 Square");
    expect(flatIron?.isVerified).toBe(false);

    expect(getBusinessListingBySlug("jamaica-state-park")?.category).toBe("Outdoor Recreation");
    expect(getBusinessListingBySlug("yalla-vermont-brattleboro")?.phone).toBe("802-579-1309");
    expect(getBusinessListingBySlug("arlington-green-covered-bridge")?.description).not.toContain("Basic SouthernVT listing");
    expect(getBusinessListingBySlug("tc-s-restaurant-west-dover")?.website).toBe("https://www.tcsrestaurantvt.com/");
  });

  it("keeps public routes from sharing a path", () => {
    const paths = [
      "/about",
      "/faq",
      "/towns",
      "/categories",
      "/guides",
      ...getBusinessListings().map((listing) => `/businesses/${listing.slug}`),
      ...getDraftTowns().map((town) => `/towns/${town.slug}`),
      ...getDraftCategories().map((category) => `/categories/${category.slug}`),
      ...mockArticles.filter((article) => article.status === "published").map((article) => `/guides/${article.slug}`),
      ...getDraftGuides().map((guide) => `/guides/${guide.slug}`),
    ];

    expect(new Set(paths).size).toBe(paths.length);
  });
});
