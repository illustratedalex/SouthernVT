import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicListingIndex } from "@/components/content/BasicListingIndex";
import { DraftPageShell } from "@/components/content/DraftPageShell";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { getDraftCategories, getDraftCategory } from "@/lib/content/draftEditorial";
import { clipText, firstParagraph, proseBeforeDraftListings } from "@/lib/content/markdown";
import { getBusinessListings } from "@/lib/businessListings";
import { createPageMetadata } from "@/lib/seo";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getDraftCategories().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getDraftCategory(slug);
  if (!category) {
    return createPageMetadata({
      title: "Category guide | SouthernVT",
      description: "Southern Vermont category guide.",
      path: `/categories/${slug}`,
    });
  }

  return createPageMetadata({
    title: `${category.title} | SouthernVT`,
    description: clipText(firstParagraph(category.body) || `${category.title} draft category guide.`),
    path: `/categories/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getDraftCategory(slug);
  if (!category) {
    notFound();
  }

  const wanted = new Set(category.categories);
  const listings = getBusinessListings().filter((listing) => wanted.has(listing.category));

  return (
    <DraftPageShell eyebrow="Draft category" title={category.title} lede={category.categories.join(" · ")}>
      <article className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
        <MarkdownBody markdown={proseBeforeDraftListings(category.body)} />
      </article>
      <BasicListingIndex listings={listings} noun="category" />
    </DraftPageShell>
  );
}
