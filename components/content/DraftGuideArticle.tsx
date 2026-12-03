import Link from "next/link";
import { DraftPageShell } from "@/components/content/DraftPageShell";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import type { DraftGuide } from "@/lib/content/draftEditorial";
import { getDraftTown } from "@/lib/content/draftEditorial";
import { getBusinessListingBySlug } from "@/lib/businessListings";
import { getPlaces } from "@/repositories/PlaceRepository";

export async function DraftGuideArticle({ guide }: { guide: DraftGuide }) {
  const places = await getPlaces();
  const placeBySlug = new Map(places.map((place) => [place.slug, place]));
  const related = guide.relatedPlaces.flatMap((slug) => {
    const place = placeBySlug.get(slug);
    if (place && place.status === "published") {
      return [{ href: `/places/${place.slug}`, label: place.name, kind: "Place" }];
    }

    const business = getBusinessListingBySlug(slug);
    if (business) {
      return [{ href: `/businesses/${business.slug}`, label: business.name, kind: "Business" }];
    }

    const town = getDraftTown(slug);
    if (town) {
      return [{ href: `/towns/${town.slug}`, label: town.title, kind: "Town" }];
    }

    return [];
  });

  const published = guide.status === "published";

  return (
    <DraftPageShell
      eyebrow={published ? guide.articleType : `Draft · ${guide.articleType}`}
      title={guide.title}
      lede={guide.subtitle}
      showDraftNotice={!published}
    >
      <article className="space-y-6 rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
        <p className="text-sm leading-7 text-slate-600">{guide.excerpt}</p>
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Author</dt>
            <dd className="mt-1 text-slate-800">{guide.author}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Updated</dt>
            <dd className="mt-1 text-slate-800">{guide.updatedAt}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status</dt>
            <dd className="mt-1 text-slate-800">{published ? "Published" : "Draft"}</dd>
          </div>
        </dl>
        <MarkdownBody markdown={guide.body} />
      </article>

      {related.length ? (
        <section className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Related pages already on SouthernVT</h2>
          <ul className="mt-4 space-y-2 text-sm leading-7">
            {related.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="font-semibold text-[#1f3b2f] underline underline-offset-4">
                  {item.label}
                </Link>
                <span className="text-slate-600"> · {item.kind}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </DraftPageShell>
  );
}
