import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Globe2, RefreshCw, ShieldCheck } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { RichHtmlContent } from "@/components/revv/RichHtmlContent";
import { fetchLegalDocuments, type LegalDocumentItem } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/legal/$slug")({
  head: () => ({
    meta: [
      { title: "Legal Document — REVV" },
      {
        name: "description",
        content: "Official REVV privacy, compliance, and rider legal documentation.",
      },
    ],
  }),
  component: LegalDocumentDetailPage,
});

function LegalDocumentDetailPage() {
  const { slug } = Route.useParams();
  const { isAuthenticated } = useAuth();
  const [docs, setDocs] = useState<LegalDocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const fetched = await fetchLegalDocuments();
      if (!cancelled) {
        setDocs(fetched);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const doc = docs.find((d) => d.slug === slug);
  const otherDocs = docs.filter((d) => d.slug !== slug);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className={cn("panel flex-1 pb-16", isAuthenticated ? "pt-8" : "pt-28")}>
        <div className="mx-auto w-full max-w-4xl px-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link
              to="/privacy"
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft className="size-4" />
              All Privacy &amp; Legal Documents
            </Link>
            {loading && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-panel-muted">
                <RefreshCw className="size-3.5 animate-spin text-primary" />
                Loading document…
              </span>
            )}
          </div>

          {!loading && !doc && (
            <div className="panel-card p-10 text-center">
              <h1 className="text-xl font-bold text-panel-fg">Document not found</h1>
              <p className="mt-2 text-sm text-panel-muted">
                This legal document may have moved or been archived.
              </p>
              <Link
                to="/privacy"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Browse all legal documents
              </Link>
            </div>
          )}

          {doc && (
            <article className="panel-card p-6 md:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-panel-border pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <ShieldCheck className="size-3.5" />v{doc.version}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-panel-border bg-panel px-3 py-1 text-xs text-panel-muted">
                    <Globe2 className="size-3.5 text-primary" />
                    {doc.jurisdictions}
                  </span>
                </div>
                <span className="text-xs text-panel-muted">
                  Updated{" "}
                  {new Date(doc.updated_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h1 className="display-heading-panel mt-6 text-3xl">{doc.title}</h1>

              <div className="mt-6">
                <RichHtmlContent html={doc.content_html} variant="light" />
              </div>
            </article>
          )}

          {otherDocs.length > 0 && (
            <section className="mt-10 border-t border-panel-border pt-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-panel-muted">
                Other Legal &amp; Compliance Documents
              </h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {otherDocs.map((other) => (
                  <Link
                    key={other.slug}
                    to="/legal/$slug"
                    params={{ slug: other.slug }}
                    className="rounded-xl border border-panel-border bg-panel-card px-4 py-2 text-sm font-medium text-panel-fg transition hover:border-primary hover:text-primary"
                  >
                    {other.title}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
