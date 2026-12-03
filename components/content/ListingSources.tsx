import { formatProvenanceSource } from "@/lib/businessListingProvenance";

export function ListingSources({ sources, notes }: { sources: string[]; notes: string }) {
  const creditsOpenStreetMap = sources.some((source) => source.includes("openstreetmap.org"));

  return (
    <article className="rounded-[28px] border border-[#e8dfc8] bg-white p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Sources</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900">Where this basic listing came from</h2>
      <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-700">
        {sources.map((source) => (
          <li key={source}>
            {source.startsWith("http://") || source.startsWith("https://") ? (
              <a href={source} className="font-semibold text-[#1f3b2f] underline underline-offset-4" target="_blank" rel="noreferrer">
                {source}
              </a>
            ) : (
              formatProvenanceSource(source)
            )}
          </li>
        ))}
      </ul>
      {creditsOpenStreetMap ? (
        <p className="mt-4 text-sm leading-7 text-slate-600">
          Location facts cited from OpenStreetMap are © OpenStreetMap contributors.{" "}
          <a href="https://www.openstreetmap.org/copyright" className="font-semibold text-[#1f3b2f] underline underline-offset-4" target="_blank" rel="noreferrer">
            openstreetmap.org/copyright
          </a>
        </p>
      ) : null}
      {notes ? <p className="mt-4 text-sm leading-7 text-slate-600">{notes}</p> : null}
    </article>
  );
}
