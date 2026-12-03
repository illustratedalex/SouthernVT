import provenanceRecords from "@/data/business-listings-provenance.json";
import { canonicalBusinessSlug } from "@/lib/mergeBusinessListings";

type ProvenanceRecord = {
  id: string;
  slug: string;
  name: string;
  sources: string[];
  existing_seed: boolean;
  notes: string;
};

export function getBusinessListingProvenance(slug: string) {
  const canonical = canonicalBusinessSlug(slug);
  const matches = (provenanceRecords as ProvenanceRecord[]).filter((record) => canonicalBusinessSlug(record.slug) === canonical);
  if (!matches.length) {
    return null;
  }

  const sources = [...new Set(matches.flatMap((record) => record.sources).filter(Boolean))];
  const notes = matches.find((record) => record.notes.trim())?.notes ?? "";
  return { sources, notes };
}

export function formatProvenanceSource(source: string) {
  if (source === "existing-southernvt-seed") {
    return "Existing SouthernVT seed";
  }
  return source;
}
