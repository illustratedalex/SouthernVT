import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { ArticleCard } from "@/components/public/ArticleCard";
import { getDraftGuides } from "@/lib/content/draftEditorial";
import { createPageMetadata } from "@/lib/seo";
import { getPublishedArticles } from "@/repositories/ArticleRepository";

interface GuidesPageProps {
  searchParams: Promise<{ q?: string; type?: string; category?: string }>;
}

export const metadata: Metadata = createPageMetadata({
  title: "Southern Vermont Guides",
  description: "Browse editorial guides, lists, and itineraries across Southern Vermont.",
  path: "/guides",
});

export default async function GuidesPage({ searchParams }: GuidesPageProps) {
  const params = await searchParams;
  const search = params.q?.trim().toLowerCase() ?? "";
  const type = params.type?.trim().toLowerCase() || "all";
  const category = params.category?.trim().toLowerCase() || "all";

  const loadedArticles = await getPublishedArticles();
  const publishedArticles = Array.isArray(loadedArticles) ? loadedArticles : [];
  const publishedSlugs = new Set(publishedArticles.map((article) => article.slug));
  const editorialGuides = getDraftGuides().filter((guide) => !publishedSlugs.has(guide.slug));
  const publishedEditorialGuides = editorialGuides.filter((guide) => guide.status === "published");
  const draftGuides = editorialGuides.filter((guide) => guide.status !== "published");
  const articles = publishedArticles;
  const featuredArticles = articles.filter((article) => article.featured).slice(0, 3);

  const articleTypes = [...new Set([...articles.map((article) => article.articleType), ...publishedEditorialGuides.map((guide) => guide.articleType)])].sort((a, b) => a.localeCompare(b));
  const categories = [...new Set([
    ...articles.flatMap((article) => (Array.isArray(article.categories) ? article.categories : [])),
    ...publishedEditorialGuides.flatMap((guide) => guide.categories),
  ])].sort((a, b) => a.localeCompare(b));

  const matchesGuideFilters = (item: { title: string; subtitle: string; excerpt: string; author: string; articleType: string; categories: string[]; tags: string[] }) => {
    const haystack = `${item.title} ${item.subtitle} ${item.excerpt} ${item.author} ${item.categories.join(" ")} ${item.tags.join(" ")}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesType = type === "all" || item.articleType.toLowerCase() === type;
    const matchesCategory = category === "all" || item.categories.some((entry) => entry.toLowerCase() === category);
    return matchesSearch && matchesType && matchesCategory;
  };

  const filtered = articles.filter((article) => matchesGuideFilters({
    title: article.title,
    subtitle: article.subtitle,
    excerpt: article.excerpt,
    author: article.author,
    articleType: article.articleType,
    categories: Array.isArray(article.categories) ? article.categories : [],
    tags: Array.isArray(article.tags) ? article.tags : [],
  }));
  const filteredEditorial = publishedEditorialGuides.filter((guide) => matchesGuideFilters(guide));

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="relative overflow-hidden border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#3d5d4b] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">SouthernVT Guides</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Editorial guides for Southern Vermont travel.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">Find trip ideas, local stories, and practical itineraries curated by the Trailhead editorial team.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <form className="grid gap-4 rounded-[24px] border border-[#e8dfc8] bg-white/80 p-4 shadow-sm md:grid-cols-3">
          <input name="q" defaultValue={params.q ?? ""} placeholder="Search guides" className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none" />
          <select name="type" defaultValue={params.type ?? "all"} className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none">
            <option value="all">All article types</option>
            {articleTypes.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="category" defaultValue={params.category ?? "all"} className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none">
            <option value="all">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button type="submit" className="md:col-span-3 rounded-full bg-[#1f3b2f] px-5 py-3 text-sm font-semibold text-[#f8f2e4]">Apply filters</button>
        </form>

        {featuredArticles.length ? (
          <section className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-pine)">Featured guides</p>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featuredArticles.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          </section>
        ) : null}

        {draftGuides.length ? (
          <section className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-pine)">Draft guides</p>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {draftGuides.map((guide) => (
                <article key={guide.slug} className="rounded-[26px] border border-[#e8dfc8] bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f3b2f]">Draft · {guide.articleType}</p>
                  <h3 className="mt-3 text-xl font-semibold text-slate-900">{guide.title}</h3>
                  <p className="mt-2 text-sm font-medium text-slate-600">{guide.subtitle}</p>
                  <p className="mt-3 line-clamp-4 text-sm leading-7 text-slate-700">{guide.excerpt}</p>
                  <Link href={`/guides/${guide.slug}`} className="mt-5 inline-flex rounded-full bg-(--color-forest-green) px-4 py-2 text-sm font-semibold text-(--color-cream)">
                    Read guide
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <h2 className="text-3xl font-semibold text-slate-900">Guide grid</h2>
            <p className="text-sm text-slate-600">{filtered.length + filteredEditorial.length} result{filtered.length + filteredEditorial.length === 1 ? "" : "s"}</p>
          </div>

          {filtered.length || filteredEditorial.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((article) => <ArticleCard key={article.id} article={article} />)}
              {filteredEditorial.map((guide) => (
                <article key={guide.slug} className="rounded-[26px] border border-[#e8dfc8] bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f3b2f]">{guide.articleType}</p>
                  <h3 className="mt-3 text-xl font-semibold text-slate-900">{guide.title}</h3>
                  <p className="mt-2 text-sm font-medium text-slate-600">{guide.subtitle}</p>
                  <p className="mt-3 line-clamp-4 text-sm leading-7 text-slate-700">{guide.excerpt}</p>
                  <Link href={`/guides/${guide.slug}`} className="mt-5 inline-flex rounded-full bg-(--color-forest-green) px-4 py-2 text-sm font-semibold text-(--color-cream)">
                    Read guide
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#e8dfc8] bg-white p-6 text-sm leading-7 text-slate-700 shadow-sm">No published guides match this filter set yet.</div>
          )}
        </section>
      </section>

      <Footer />
    </main>
  );
}
