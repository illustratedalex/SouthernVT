import Link from "next/link";
import { parseInlineMarkdown, parseMarkdownBlocks, type InlineToken } from "@/lib/content/markdown";

function InlineText({ text }: { text: string }) {
  const tokens = parseInlineMarkdown(text);
  return (
    <>
      {tokens.map((token, index) => (
        <InlineTokenView key={`${token.type}-${index}`} token={token} />
      ))}
    </>
  );
}

function InlineTokenView({ token }: { token: InlineToken }) {
  if (token.type === "text") {
    return <>{token.text}</>;
  }

  const className = "font-semibold text-[#1f3b2f] underline underline-offset-4";
  if (token.href.startsWith("/") || token.href.startsWith("mailto:")) {
    return (
      <Link href={token.href} className={className}>
        {token.label}
      </Link>
    );
  }

  return (
    <a href={token.href} className={className} target="_blank" rel="noreferrer">
      {token.label}
    </a>
  );
}

export function MarkdownBody({ markdown }: { markdown: string }) {
  const blocks = parseMarkdownBlocks(markdown);

  return (
    <div className="space-y-4 text-base leading-8 text-slate-700">
      {blocks.map((block, index) => {
        if (block.type === "h2") {
          return (
            <h2 key={`h2-${index}`} className="pt-4 text-2xl font-semibold text-slate-900">
              <InlineText text={block.text} />
            </h2>
          );
        }

        if (block.type === "h3") {
          return (
            <h3 key={`h3-${index}`} className="pt-2 text-xl font-semibold text-slate-900">
              <InlineText text={block.text} />
            </h3>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={`ul-${index}`} className="list-disc space-y-2 pl-5">
              {block.items.map((item) => (
                <li key={item}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={`p-${index}`}>
            <InlineText text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
