import editorialJson from "@/data/draft-editorial.json";

export type DraftTownPage = {
  title: string;
  slug: string;
  town: string;
  county: string;
  status: string;
  contentHealth: number;
  body: string;
};

export type DraftCategoryPage = {
  title: string;
  slug: string;
  categories: string[];
  status: string;
  contentHealth: number;
  body: string;
};

export type DraftInfoPage = {
  title: string;
  slug: string;
  status: string;
  contentHealth: number;
  body: string;
};

export type DraftGuide = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  articleType: string;
  status: string;
  author: string;
  featuredImage: string;
  gallery: string[];
  relatedPlaces: string[];
  relatedCollections: string[];
  relatedEvents: string[];
  categories: string[];
  tags: string[];
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  targetKeyword: string;
};

type DraftEditorialFile = {
  towns: DraftTownPage[];
  categories: DraftCategoryPage[];
  pages: {
    about: DraftInfoPage;
    faq: DraftInfoPage;
  };
  guides: DraftGuide[];
};

const editorial = editorialJson as DraftEditorialFile;

export function getDraftTowns() {
  return editorial.towns;
}

export function getDraftTown(slug: string) {
  return editorial.towns.find((town) => town.slug === slug) ?? null;
}

export function getDraftCategories() {
  return editorial.categories;
}

export function getDraftCategory(slug: string) {
  return editorial.categories.find((category) => category.slug === slug) ?? null;
}

export function getDraftAboutPage() {
  return editorial.pages.about;
}

export function getDraftFaqPage() {
  return editorial.pages.faq;
}

export function getDraftGuides() {
  return editorial.guides;
}

export function getDraftGuide(slug: string) {
  return editorial.guides.find((guide) => guide.slug === slug) ?? null;
}
