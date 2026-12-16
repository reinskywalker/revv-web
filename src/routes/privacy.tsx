import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, FileText, Globe2, RefreshCw, ShieldCheck } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { fetchLegalDocuments, type LegalDocumentItem } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy & Global Compliance — REVV" },
      {
        name: "description",
        content:
          "REVV Privacy Policy, European Union GDPR compliance, US CCPA/CPRA disclosures, Indonesian UU PDP, and rider terms of service.",
      },
    ],
  }),
  component: PrivacyCompliancePage,
});

function PrivacyCompliancePage() {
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
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <section
        className={cn(
          "relative overflow-hidden border-b border-border/60 bg-background pb-14",
          isAuthenticated ? "pt-8" : "pt-32",
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, oklch(0.645 0.205 25) 0%, transparent 70%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-5xl px-6">
          <p className="eyebrow">Governance &amp; Rider Trust</p>
          <h1 className="display-heading mt-3 text-4xl sm:text-5xl">
            PRIVACY &amp; <span className="text-primary">COMPLIANCE</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Public legal and compliance documents tailored for riders across the European Union
            (GDPR), United States (CCPA/CPRA), Indonesia (UU PDP / Komdigi), and global
            jurisdictions. Every document below has a direct public link accessible without signing
            in.
          </p>
        </div>
      </section>

      <main className="panel flex-1 py-12">
        <div className="mx-auto w-full max-w-5xl px-6">
          <div className="flex items-center justify-between gap-4 pb-6">
            <h2 className="display-heading-panel text-xl">Published Legal Documents</h2>
            {loading && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-panel-muted">
                <RefreshCw className="size-3.5 animate-spin text-primary" />
                Syncing latest policies…
              </span>
            )}
          </div>

          {!loading && docs.length === 0 && (
            <div className="panel-card p-10 text-center text-sm text-panel-muted">
              No legal &amp; compliance documents are published yet.
            </div>
          )}

          {docs.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {docs.map((doc) => (
                <Link
                  key={doc.slug}
                  to="/legal/$slug"
                  params={{ slug: doc.slug }}
                  className="panel-card group flex flex-col justify-between gap-4 p-6 transition hover:border-primary/60 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <FileText className="size-5" />
                      </div>
                      <ArrowUpRight className="size-4 shrink-0 text-panel-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-panel-fg group-hover:text-primary">
                      {doc.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        <ShieldCheck className="size-3.5" />v{doc.version}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-panel-border bg-panel px-2.5 py-0.5 text-xs text-panel-muted">
                        <Globe2 className="size-3.5 text-primary" />
                        {doc.jurisdictions}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-panel-border/70 pt-3 text-xs text-panel-muted">
                    <span>
                      Updated{" "}
                      {new Date(doc.updated_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span className="font-semibold text-primary">Read document</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-panel-border pt-6 text-sm text-panel-muted">
            <span>Questions or GDPR/CCPA data requests? Use the in-app Support portal.</span>
            <Link to="/security" className="text-sm font-semibold text-primary hover:underline">
              View Security Architecture
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
