import Link from "next/link";
import { DraftPageShell } from "@/components/content/DraftPageShell";
import { getDraftTowns } from "@/lib/content/draftEditorial";
import { getBusinessListingTowns } from "@/lib/businessListings";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Southern Vermont town guides",
  description: "Draft town pages for southern Vermont, with the supplied essays and basic unclaimed business listings.",
  path: "/towns",
});

export default function TownsPage() {
  const towns = getDraftTowns();
  const essayTowns = new Set(towns.map((town) => town.town));
  const directoryOnly = getBusinessListingTowns().filter((town) => !essayTowns.has(town));

  return (
    <DraftPageShell
      eyebrow="Towns"
      title="Southern Vermont town guides"
      lede="Nineteen drafted town essays. Each page lists only the basic businesses filed under that town name."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {towns.map((town) => (
          <Link key={town.slug} href={`/towns/${town.slug}`} className="rounded-[24px] border border-[#e8dfc8] bg-white p-5 shadow-sm transition hover:border-[#d7c4a0]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f3b2f]">Draft · {town.county}</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">{town.title}</h2>
          </Link>
        ))}
      </div>

      {directoryOnly.length ? (
        <section className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">Directory towns without an essay</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            These town and village names have basic listings, and they do not have a drafted town page. Village names stay separate from the neighboring town essay. Manchester Center is not merged into Manchester.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {directoryOnly.map((town) => (
              <li key={town}>
                <Link
                  href={`/businesses?town=${encodeURIComponent(town)}`}
                  className="inline-flex rounded-full border border-[#d8c9ad] bg-[#fcfaf6] px-3 py-1 text-sm font-semibold text-slate-700"
                >
                  {town}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </DraftPageShell>
  );
}
