import { describe, expect, it } from "vitest";
import {
  buildNewsSlugParam,
  extractNewsLookupKey,
  generateNewsSeoTags,
} from "@/lib/news-seo";

describe("News SEO helpers", () => {
  it("builds SEO slug + UUID param and extracts UUID lookup key", () => {
    const param = buildNewsSlugParam({
      id: "44444444-5555-6666-7777-888888888801",
      slug: "pre-touring-checklist",
      title: "Pre-Touring Checklist",
    });
    expect(param).toBe("pre-touring-checklist--44444444-5555-6666-7777-888888888801");
    expect(extractNewsLookupKey(param)).toBe("44444444-5555-6666-7777-888888888801");
    expect(extractNewsLookupKey("legacy-slug-only")).toBe("legacy-slug-only");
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
