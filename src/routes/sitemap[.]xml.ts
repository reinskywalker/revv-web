import { createFileRoute } from "@tanstack/react-router";
import { fetchNewsArticles, getPublicSiteUrl, resolveMediaUrl } from "@/lib/api";
import { fetchCommunities } from "@/lib/api-rider";
import { buildNewsArticlePath } from "@/lib/news-seo";
import { DEFAULT_OG_IMAGE_PATH } from "@/lib/seo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const siteUrl = getPublicSiteUrl().replace(/\/+$/, "");
        const defaultImage = `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`;

        const [newsResult, clubsResult] = await Promise.allSettled([
          withTimeout(fetchNewsArticles({ page: 1, limit: 100 }), 4000, {
            articles: [],
            fromFallback: true,
          }),
          withTimeout(
            (async () => {
              const collected: Awaited<ReturnType<typeof fetchCommunities>> = [];
              for (let page = 1; page <= 5; page += 1) {
                const batch = await fetchCommunities({
                  visibility: "public",
                  page,
                  limit: 100,
                });
                if (!batch.length) break;
                collected.push(...batch);
                if (batch.length < 100) break;
              }
              return collected;
            })(),
            4000,
            [],
          ),
        ]);

        const articles = newsResult.status === "fulfilled" ? newsResult.value.articles : [];
        const clubs =
          clubsResult.status === "fulfilled"
            ? clubsResult.value.filter((club) => club.id && club.id.trim().length > 0)
            : [];

        type SitemapEntry = {
          loc: string;
          lastmod?: string | undefined;
          changefreq: string;
          priority: string;
          imageLoc?: string | undefined;
          imageTitle?: string | undefined;
        };

        const staticUrls: SitemapEntry[] = [
          {
            loc: `${siteUrl}/`,
            changefreq: "daily",
            priority: "1.0",
            imageLoc: defaultImage,
            imageTitle: "REVV — Friendly Neighborhood Riding Companion",
          },
          { loc: `${siteUrl}/news`, changefreq: "daily", priority: "0.9" },
          { loc: `${siteUrl}/leaderboard`, changefreq: "daily", priority: "0.85" },
          { loc: `${siteUrl}/clubs`, changefreq: "daily", priority: "0.85" },
          { loc: `${siteUrl}/rides`, changefreq: "daily", priority: "0.8" },
          { loc: `${siteUrl}/plans`, changefreq: "weekly", priority: "0.75" },
          { loc: `${siteUrl}/security`, changefreq: "weekly", priority: "0.8" },
          { loc: `${siteUrl}/privacy`, changefreq: "monthly", priority: "0.6" },
        ];

        const newsUrls: SitemapEntry[] = articles.map((art) => {
          const resolvedCover = art.cover_image_url ? resolveMediaUrl(art.cover_image_url) : "";
          return {
            loc: `${siteUrl}${buildNewsArticlePath(art)}`,
            lastmod: art.published_at ? art.published_at.slice(0, 10) : undefined,
            changefreq: "weekly",
            priority: "0.85",
            imageLoc: resolvedCover || undefined,
            imageTitle: art.title || undefined,
          };
        });

        const clubUrls: SitemapEntry[] = clubs.map((club) => {
          const cover = club.avatar_url ? resolveMediaUrl(club.avatar_url) : "";
          const canonicalId = club.slug?.trim() || club.id;
          return {
            loc: `${siteUrl}/clubs/${encodeURIComponent(canonicalId)}`,
            changefreq: "weekly",
            priority: "0.7",
            imageLoc: cover || undefined,
            imageTitle: club.name || undefined,
          };
        });

        const allUrls: SitemapEntry[] = [...staticUrls, ...newsUrls, ...clubUrls];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allUrls
  .map((entry) => {
    const imageBlock = entry.imageLoc
      ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.imageLoc)}</image:loc>${
          entry.imageTitle
            ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>`
            : ""
        }\n    </image:image>`
      : "";
    return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${
      entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ""
    }
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageBlock}
  </url>`;
  })
  .join("\n")}
</urlset>`;

        return new Response(body, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300, s-maxage=900",
          },
        });
      },
    },
  },
});
