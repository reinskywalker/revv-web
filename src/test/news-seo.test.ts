import { describe, expect, it } from "vitest";
import {
  buildNewsArticlePath,
  buildNewsSlugParam,
  extractNewsLookupKey,
  generateNewsSeoTags,
  slugifyNewsTitle,
} from "@/lib/news-seo";

describe("News SEO helpers", () => {
  it("builds standard news-portal YYYY/MM/DD/slug path and truncates long headlines at word boundaries", () => {
    const longSlug = slugifyNewsTitle(
      "Riders Can Test Drive All The Latest Sport Motorcycles And Touring Flagships At IMOS 2026 Jakarta Convention Center",
    );
    expect(longSlug.length).toBeLessThanOrEqual(72);
    expect(longSlug.endsWith("-")).toBe(false);

    const path = buildNewsArticlePath({
      id: "44444444-5555-6666-7777-888888888801",
      slug: "riders-can-test-drive-the-latest-motorcycles-at-imos-2026",
      title: "Riders Can Test Drive The Latest Motorcycles At IMOS 2026",
      published_at: "2026-12-10T11:20:00Z",
    });
    expect(path).toBe(
      "/news/2026/12/10/riders-can-test-drive-the-latest-motorcycles-at-imos-2026",
    );
  });

  it("falls back cleanly to UUID when title has no ASCII characters and keeps legacy lookup working", () => {
    expect(
      buildNewsSlugParam({
        id: "44444444-5555-6666-7777-888888888801",
        slug: null,
        title: "東京モーターサイクルショー",
      }),
    ).toBe("44444444-5555-6666-7777-888888888801");

    expect(
      extractNewsLookupKey(
        "pre-touring-checklist--44444444-5555-6666-7777-888888888801",
      ),
    ).toBe("44444444-5555-6666-7777-888888888801");
    expect(
      extractNewsLookupKey("riders-can-test-drive-the-latest-motorcycles-at-imos-2026"),
    ).toBe("riders-can-test-drive-the-latest-motorcycles-at-imos-2026");
  });

  it("auto-generates deduplicated SEO topic tags", () => {
    const tags = generateNewsSeoTags({
      category: "MAINTENANCE",
      title: "Pre-Touring Checklist: Brakes and Tires",
      summary: "Inspect brake pads and tire pressure before long touring rides.",
      author_name: "REVV Garage Desk",
    });
    expect(tags).toContain("maintenance");
    expect(tags).toContain("brakes");
    expect(tags).toContain("tires");
    expect(tags).toContain("motorcycle");
    expect(tags).toContain("REVV");
  });
});
