import { basicBusinessListings } from "@/data/basicBusinessListings";
import importedBusinessListings from "@/data/imported-business-listings.json";
import type { BusinessListing } from "@/types/BusinessListing";

const BASIC_DESCRIPTION =
  "Basic SouthernVT listing. Details may be incomplete. Business owners can claim this page to update information.";

/**
 * Same business filed under a second slug in the draft import.
 * The existing seed slug stays canonical so older claim URLs keep working.
 */
const duplicateSlugAliases: Record<string, string> = {
  "bonnet-main-caf-manchester-center": "bonnet-main-cafe-manchester",
  "flatiron-exchange-bellows-falls": "flat-iron-exchange-bellows-falls",
  "northshire-bookstore-manchester-center": "northshire-bookstore-manchester",
  "solo-farm-table-south-londonderry": "solo-farm-and-table-londonderry",
  "the-works-bakery-caf-brattleboro": "the-works-bakery-cafe-brattleboro",
  "vermont-distillers-marlboro": "vermont-distillers-brattleboro",
};

type ImportedListing = BusinessListing;

function asListing(value: ImportedListing): BusinessListing {
  return {
    id: value.id,
    name: value.name ?? "",
    slug: value.slug ?? "",
    category: value.category ?? "",
    town: value.town ?? "",
    county: value.county ?? "",
    address: value.address ?? "",
    phone: value.phone ?? "",
    website: value.website ?? "",
    description: value.description ?? "",
    status: "basic",
    claimStatus: "unclaimed",
    source: "southernvt_seeded",
    completenessScore: Number(value.completenessScore) || 0,
    isFeatured: false,
    isFoundingPartner: false,
    isVerified: false,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    lastReviewedAt: value.lastReviewedAt,
  };
}

function normalizeName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function nameTownKey(name: string, town: string) {
  return `${normalizeName(name)}|${normalizeName(town)}`;
}

function fillBlank(current: string, incoming: string) {
  return current.trim() ? current : incoming;
}

function lockListing(listing: BusinessListing): BusinessListing {
  return {
    ...listing,
    status: "basic",
    claimStatus: "unclaimed",
    source: "southernvt_seeded",
    isFeatured: false,
    isFoundingPartner: false,
    isVerified: false,
  };
}

function allocateId(slug: string, used: Set<string>) {
  const preferred = `business-basic-${slug}`;
  if (!used.has(preferred)) {
    return preferred;
  }

  const fallback = `business-import-${slug}`;
  if (!used.has(fallback)) {
    return fallback;
  }

  let suffix = 2;
  while (used.has(`${fallback}-${suffix}`)) {
    suffix += 1;
  }
  return `${fallback}-${suffix}`;
}

function foldAliasAdditions(additions: BusinessListing[]) {
  const bySlug = new Map(additions.map((listing) => [listing.slug, listing]));
  const consumed = new Set<string>();

  for (const [alias, target] of Object.entries(duplicateSlugAliases)) {
    const extra = bySlug.get(alias);
    const primary = bySlug.get(target);
    if (!extra || !primary || extra === primary) continue;
    primary.address = fillBlank(primary.address, extra.address);
    primary.phone = fillBlank(primary.phone, extra.phone);
    primary.website = fillBlank(primary.website, extra.website);
    if ((primary.description === BASIC_DESCRIPTION || !primary.description.trim()) && extra.description.trim()) {
      primary.description = extra.description;
    }
    primary.completenessScore = Math.max(primary.completenessScore, extra.completenessScore);
    consumed.add(alias);
  }

  return additions.filter((listing) => !consumed.has(listing.slug));
}

function enrichExisting(existing: BusinessListing, primary: BusinessListing | null, extras: BusinessListing[]) {
  const next: BusinessListing = { ...existing };

  if (primary) {
    if (primary.name.trim()) next.name = primary.name;
    if (primary.category.trim()) next.category = primary.category;
    if (primary.county.trim()) next.county = primary.county;
    if (primary.description.trim()) next.description = primary.description;
    next.completenessScore = primary.completenessScore;
    next.updatedAt = primary.updatedAt || existing.updatedAt;
    next.lastReviewedAt = primary.lastReviewedAt || existing.lastReviewedAt;
  }

  for (const extra of [primary, ...extras]) {
    if (!extra) continue;
    next.address = fillBlank(next.address, extra.address);
    next.phone = fillBlank(next.phone, extra.phone);
    next.website = fillBlank(next.website, extra.website);
    if ((next.description === BASIC_DESCRIPTION || !next.description.trim()) && extra.description.trim()) {
      next.description = extra.description;
    }
  }

  const extraScores = extras.map((extra) => extra.completenessScore);
  if (extraScores.length) {
    next.completenessScore = Math.max(next.completenessScore, ...extraScores);
  }

  return lockListing(next);
}

let mergedCache: BusinessListing[] | null = null;

export function getMergedBusinessListings(): BusinessListing[] {
  if (mergedCache) {
    return mergedCache;
  }

  const imported = (importedBusinessListings as ImportedListing[]).map(asListing).filter((listing) => listing.slug && listing.name);
  const existingBySlug = new Map(basicBusinessListings.map((listing) => [listing.slug, listing]));
  const existingByNameTown = new Map(basicBusinessListings.map((listing) => [nameTownKey(listing.name, listing.town), listing]));

  const buckets = new Map<string, { primary: BusinessListing | null; extras: BusinessListing[] }>();
  const additions: BusinessListing[] = [];

  const existingForImport = (listing: BusinessListing) => {
    const direct = existingBySlug.get(listing.slug);
    if (direct) return direct;
    const alias = duplicateSlugAliases[listing.slug];
    if (alias) {
      const aliased = existingBySlug.get(alias);
      if (aliased) return aliased;
    }
    return existingByNameTown.get(nameTownKey(listing.name, listing.town));
  };

  for (const listing of imported) {
    const existing = existingForImport(listing);
    if (!existing) {
      additions.push(listing);
      continue;
    }

    const bucket = buckets.get(existing.slug) ?? { primary: null, extras: [] };
    if (listing.slug === existing.slug) {
      bucket.primary = listing;
    } else {
      bucket.extras.push(listing);
    }
    buckets.set(existing.slug, bucket);
  }

  const mergedExisting = basicBusinessListings.map((existing) => {
    const bucket = buckets.get(existing.slug);
    if (!bucket) return existing;
    return enrichExisting(existing, bucket.primary, bucket.extras);
  });

  const usedIds = new Set(mergedExisting.map((listing) => listing.id));
  const folded = foldAliasAdditions(additions);
  const added = folded
    .map((listing) => {
      const id = allocateId(listing.slug, usedIds);
      usedIds.add(id);
      return lockListing({
        ...listing,
        id,
      });
    })
    .sort((left, right) => left.town.localeCompare(right.town) || left.name.localeCompare(right.name));

  mergedCache = [...mergedExisting, ...added];
  return mergedCache;
}

export function canonicalBusinessSlug(slug: string) {
  return duplicateSlugAliases[slug] ?? slug;
}
