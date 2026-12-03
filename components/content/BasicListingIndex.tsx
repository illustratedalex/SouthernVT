import Link from "next/link";
import type { BusinessListing } from "@/types/BusinessListing";

export function BasicListingIndex({ listings, noun }: { listings: BusinessListing[]; noun: string }) {
  const grouped = new Map<string, BusinessListing[]>();
  for (const listing of [...listings].sort((left, right) => left.name.localeCompare(right.name))) {
    const group = grouped.get(listing.category) ?? [];
    group.push(listing);
    grouped.set(listing.category, group);
  }

  const categories = [...grouped.keys()].sort((left, right) => left.localeCompare(right));

  return (
    <section className="space-y-6 rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Directory</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">
          Basic listings ({listings.length})
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Every {noun} listing here is basic, unclaimed, and not verified. Hours are not included. Confirm details with the business before you go.
        </p>
      </div>

      {categories.length ? (
        categories.map((category) => (
          <div key={category} className="space-y-3">
            <h3 className="text-lg font-semibold text-slate-900">{category}</h3>
            <ul className="space-y-2">
              {(grouped.get(category) ?? []).map((listing) => (
                <li key={listing.slug} className="text-sm leading-7 text-slate-700">
                  <Link href={`/businesses/${listing.slug}`} className="font-semibold text-[#1f3b2f] underline underline-offset-4">
                    {listing.name}
                  </Link>
                  <span> · {listing.town}</span>
                  <span> · Unclaimed · Not verified</span>
                  {listing.website ? (
                    <>
                      <span> · </span>
                      <a href={listing.website} className="font-semibold text-[#1f3b2f] underline underline-offset-4" target="_blank" rel="noreferrer">
                        Website
                      </a>
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <p className="text-sm leading-7 text-slate-600">No basic listings are filed here yet.</p>
      )}
    </section>
  );
}
