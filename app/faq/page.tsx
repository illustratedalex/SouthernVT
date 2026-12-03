import { DraftPageShell } from "@/components/content/DraftPageShell";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { getDraftFaqPage } from "@/lib/content/draftEditorial";
import { clipText, firstParagraph, stripLeadingHeading } from "@/lib/content/markdown";
import { createPageMetadata } from "@/lib/seo";

const faq = getDraftFaqPage();

export const metadata = createPageMetadata({
  title: `${faq.title} | SouthernVT`,
  description: clipText(firstParagraph(faq.body) || "Frequently asked questions about SouthernVT listings and coverage."),
  path: "/faq",
});

export default function FaqPage() {
  return (
    <DraftPageShell eyebrow="Draft · FAQ" title={faq.title}>
      <article className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
        <MarkdownBody markdown={stripLeadingHeading(faq.body)} />
      </article>
    </DraftPageShell>
  );
}
