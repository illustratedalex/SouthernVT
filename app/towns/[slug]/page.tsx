import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicListingIndex } from "@/components/content/BasicListingIndex";
import { DraftPageShell } from "@/components/content/DraftPageShell";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { getDraftTown, getDraftTowns } from "@/lib/content/draftEditorial";
import { clipText, draftListingNames, firstParagraph, normalizeListingName, proseBeforeDraftListings } from "@/lib/content/markdown";
import { getBusinessListings } from "@/lib/businessListings";
import type { BusinessListing } from "@/types/BusinessListing";
import { createPageMetadata } from "@/lib/seo";

interface TownPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getDraftTowns().map((town) => ({ slug: town.slug }));
}

export async function generateMetadata({ params }: TownPageProps): Promise<Metadata> {
  const { slug } = await params;
  const town = getDraftTown(slug);
  if (!town) {
    return createPageMetadata({
      title: "Town guide | SouthernVT",
      description: "Southern Vermont town guide.",
      path: `/towns/${slug}`,
    });
  }

  return createPageMetadata({
    title: `${town.title} | SouthernVT`,
    description: clipText(firstParagraph(town.body) || `${town.title} draft town guide.`),
    path: `/towns/${town.slug}`,
  });
}

function listingsForTownPage(townName: string, bulletNames: string[], listings: BusinessListing[]) {
  const selected = new Map<string, BusinessListing>();
  for (const listing of listings) {
    if (listing.town === townName) selected.set(listing.slug, listing);
  }

  const byName = new Map<string, BusinessListing[]>();
  for (const listing of listings) {
    const key = normalizeListingName(listing.name);
    const group = byName.get(key) ?? [];
    group.push(listing);
    byName.set(key, group);
  }

  for (const name of bulletNames) {
    const group = byName.get(normalizeListingName(name)) ?? [];
    const inTown = group.filter((listing) => listing.town === townName);
    for (const listing of (inTown.length ? inTown : group)) {
      selected.set(listing.slug, listing);
    }
  }

  return [...selected.values()];
}

export default async function TownPage({ params }: TownPageProps) {
  const { slug } = await params;
  const town = getDraftTown(slug);
  if (!town) {
    notFound();
  }

  const listings = listingsForTownPage(town.town, draftListingNames(town.body), getBusinessListings());

  return (
    <DraftPageShell eyebrow={`Draft · ${town.county}`} title={town.title} lede={`${town.town}, ${town.county}`}>
      <article className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
        <MarkdownBody markdown={proseBeforeDraftListings(town.body)} />
      </article>
      <BasicListingIndex listings={listings} noun="town" />
    </DraftPageShell>
  );
}
