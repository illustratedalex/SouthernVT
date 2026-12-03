import { DraftPageShell } from "@/components/content/DraftPageShell";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { getDraftAboutPage } from "@/lib/content/draftEditorial";
import { clipText, firstParagraph, stripLeadingHeading } from "@/lib/content/markdown";
import { createPageMetadata } from "@/lib/seo";

const about = getDraftAboutPage();

export const metadata = createPageMetadata({
  title: `${about.title} | Southern Vermont Discovery Guide`,
  description: clipText(firstParagraph(about.body) || "About SouthernVT, an independent guide to southern Vermont."),
  path: "/about",
});

export default function AboutPage() {
  return (
    <DraftPageShell eyebrow="Draft · About" title={about.title}>
      <article className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
        <MarkdownBody markdown={stripLeadingHeading(about.body)} />
      </article>
    </DraftPageShell>
  );
}
