import { createFileRoute } from "@tanstack/react-router";
import { NewsArticleDetailView, buildNewsHeadMeta } from "@/components/news/NewsArticleDetailView";
import { SEED_NEWS_ARTICLES, fetchNewsArticleBySlug } from "@/lib/api";
import { extractNewsLookupKey } from "@/lib/news-seo";

export const Route = createFileRoute("/news/$year/$month/$day/$slug")({
  loader: async ({ params }) => {
    const lookupKey = extractNewsLookupKey(params.slug);
    let article = await fetchNewsArticleBySlug(lookupKey);
    if (!article && lookupKey !== params.slug) {
      article = await fetchNewsArticleBySlug(params.slug);
    }
    if (!article) {
      article =
        SEED_NEWS_ARTICLES.find(
          (item) => item.id === lookupKey || item.slug === lookupKey || item.slug === params.slug,
        ) ?? null;
    }
    return { article };
  },
  head: ({ loaderData }) => buildNewsHeadMeta(loaderData?.article),
  component: PortalNewsArticlePage,
});

function PortalNewsArticlePage() {
  const { article } = Route.useLoaderData();
  return <NewsArticleDetailView article={article} />;
}
