import searchIndex from "@/data/draft-search-index.json";
import type { SearchResult } from "@/types/Search";

type DraftSearchIndex = {
  towns: { slug: string; title: string; town: string; county: string }[];
  categories: { slug: string; title: string; categories: string[] }[];
  guides: {
    slug: string;
    title: string;
    subtitle: string;
    excerpt: string;
    articleType: string;
    categories: string[];
    tags: string[];
    targetKeyword: string;
  }[];
};

const index = searchIndex as DraftSearchIndex;

export function getDraftSearchEntries(publishedGuideSlugs: ReadonlySet<string> = new Set()): SearchResult[] {
  const towns: SearchResult[] = index.towns.map((town) => ({
    id: `draft-town-${town.slug}`,
    title: town.title,
    subtitle: `Town page · ${town.county}`,
    type: "place",
    url: `/towns/${town.slug}`,
    keywords: [town.title, town.town, town.county, "town"],
  }));

  const categories: SearchResult[] = index.categories.map((category) => ({
    id: `draft-category-${category.slug}`,
    title: category.title,
    subtitle: "Category page",
    type: "collection",
    url: `/categories/${category.slug}`,
    keywords: [category.title, ...category.categories, "category"],
  }));

  const guides: SearchResult[] = index.guides
    .filter((guide) => !publishedGuideSlugs.has(guide.slug))
    .map((guide) => ({
      id: `draft-guide-${guide.slug}`,
      title: guide.title,
      subtitle: `${guide.articleType} · Draft`,
      type: "guide",
      url: `/guides/${guide.slug}`,
      keywords: [guide.title, guide.subtitle, guide.excerpt, guide.articleType, guide.targetKeyword, ...guide.categories, ...guide.tags],
    }));

  return [...towns, ...categories, ...guides];
}
