import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Globe2, RefreshCw, ShieldCheck } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { RichHtmlContent } from "@/components/revv/RichHtmlContent";
import { fetchLegalDocuments, type LegalDocumentItem } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useI18n, type WebLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { buildBreadcrumbJsonLd, buildPageSeo } from "@/lib/seo";

export const Route = createFileRoute("/legal/$slug")({
  head: ({ params }) => {
    const slug = params.slug;
    const readable = slug
      .split("-")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    const path = `/legal/${encodeURIComponent(slug)}`;
    return buildPageSeo({
      title: `${readable || "Legal Document"} — REVV`,
      description: `Official REVV ${readable || "legal"} policy, rider terms, and compliance documentation.`,
      path,
      jsonLd: buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Privacy & Legal", path: "/privacy" },
        { name: readable || "Legal Document", path },
      ]),
    });
  },
  component: LegalDocumentDetailPage,
});

const LEGAL_DETAIL_COPY: Record<
  WebLocale,
  {
    backAll: string;
    loading: string;
    notFoundTitle: string;
    notFoundBody: string;
    browseAll: string;
    updatedPrefix: string;
    otherDocs: string;
    dateLocale: string;
  }
> = {
  en: {
    backAll: "All Privacy & Legal Documents",
    loading: "Loading document…",
    notFoundTitle: "Document not found",
    notFoundBody: "This legal document may have moved or been archived.",
    browseAll: "Browse all legal documents",
    updatedPrefix: "Updated",
    otherDocs: "Other Legal & Compliance Documents",
    dateLocale: "en-US",
  },
  id: {
    backAll: "Semua Dokumen Privasi & Legal",
    loading: "Memuat dokumen…",
    notFoundTitle: "Dokumen tidak ditemukan",
    notFoundBody: "Dokumen legal ini mungkin sudah dipindahkan atau diarsipkan.",
    browseAll: "Lihat semua dokumen legal",
    updatedPrefix: "Diperbarui",
    otherDocs: "Dokumen Legal & Kepatuhan Lainnya",
    dateLocale: "id-ID",
  },
  ja: {
    backAll: "プライバシー・法務ドキュメント一覧",
    loading: "ドキュメントを読み込み中…",
    notFoundTitle: "ドキュメントが見つかりません",
    notFoundBody: "この法務ドキュメントは移動またはアーカイブされた可能性があります。",
    browseAll: "すべての法務ドキュメントを見る",
    updatedPrefix: "更新日",
    otherDocs: "その他の法務・コンプライアンス文書",
    dateLocale: "ja-JP",
  },
  de: {
    backAll: "Alle Datenschutz- & Rechtsdokumente",
    loading: "Dokument wird geladen…",
    notFoundTitle: "Dokument nicht gefunden",
    notFoundBody: "Dieses Rechtsdokument wurde möglicherweise verschoben oder archiviert.",
    browseAll: "Alle Rechtsdokumente ansehen",
    updatedPrefix: "Aktualisiert",
    otherDocs: "Weitere Rechts- & Compliance-Dokumente",
    dateLocale: "de-DE",
  },
};

function LegalDocumentDetailPage() {
  const { slug } = Route.useParams();
  const { isAuthenticated } = useAuth();
  const { locale } = useI18n();
  const copy = LEGAL_DETAIL_COPY[locale] ?? LEGAL_DETAIL_COPY.en;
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
              {copy.backAll}
            </Link>
            {loading && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-panel-muted">
                <RefreshCw className="size-3.5 animate-spin text-primary" />
                {copy.loading}
              </span>
            )}
          </div>

          {!loading && !doc && (
            <div className="panel-card p-10 text-center">
              <h1 className="text-xl font-bold text-panel-fg">{copy.notFoundTitle}</h1>
              <p className="mt-2 text-sm text-panel-muted">{copy.notFoundBody}</p>
              <Link
                to="/privacy"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {copy.browseAll}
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
                  {copy.updatedPrefix}{" "}
                  {new Date(doc.updated_at).toLocaleDateString(copy.dateLocale, {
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
                {copy.otherDocs}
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
