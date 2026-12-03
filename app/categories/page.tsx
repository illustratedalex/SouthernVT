import Link from "next/link";
import { DraftPageShell } from "@/components/content/DraftPageShell";
import { getDraftCategories } from "@/lib/content/draftEditorial";
import { getBusinessListingCategories } from "@/lib/businessListings";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Southern Vermont category guides",
  description: "Draft category pages for restaurants, lodging, outdoors, and other southern Vermont stops.",
  path: "/categories",
});

export default function CategoriesPage() {
  const pages = getDraftCategories();
  const covered = new Set(pages.flatMap((page) => page.categories));
  const uncovered = getBusinessListingCategories().filter((category) => !covered.has(category));

  return (
    <DraftPageShell
      eyebrow="Categories"
      title="Category guides"
      lede="Eight drafted category pages. A business can appear on more than one page when the draft assigned it to overlapping groups, such as cafes and farm shops."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {pages.map((page) => (
          <Link key={page.slug} href={`/categories/${page.slug}`} className="rounded-[24px] border border-[#e8dfc8] bg-white p-5 shadow-sm transition hover:border-[#d7c4a0]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f3b2f]">Draft</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">{page.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{page.categories.join(" · ")}</p>
          </Link>
        ))}
      </div>

      {uncovered.length ? (
        <section className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">Listing categories without a category essay</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            These categories are in the business directory. The draft package did not include a category page for them.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {uncovered.map((category) => (
              <li key={category}>
                <Link
                  href={`/businesses?category=${encodeURIComponent(category)}`}
                  className="inline-flex rounded-full border border-[#d8c9ad] bg-[#fcfaf6] px-3 py-1 text-sm font-semibold text-slate-700"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </DraftPageShell>
  );
}
