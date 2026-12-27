import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches core marketing and auth pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/login").at(-1)?.routeId).toBe("/login");
    expect(router.matchRoutes("/register").at(-1)?.routeId).toBe("/register");
    expect(router.matchRoutes("/news").at(-1)?.routeId).toBe("/news/");
    expect(
      router
        .matchRoutes("/news/2026/12/10/riders-can-test-drive-the-latest-motorcycles-at-imos-2026")
        .at(-1)?.routeId,
    ).toBe("/news/$year/$month/$day/$slug");
    expect(
      router.matchRoutes("/news/test-article--44444444-5555-6666-7777-888888888801").at(-1)
        ?.routeId,
    ).toBe("/news/$slug");
  });

  it("matches dedicated application routes (/garage, /rides, /messages, /admin)", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/garage").at(-1)?.routeId).toBe("/garage/");
    expect(router.matchRoutes("/garage/bike-123").at(-1)?.routeId).toBe("/garage/$id");
    expect(router.matchRoutes("/rides").at(-1)?.routeId).toBe("/rides");
    expect(router.matchRoutes("/messages").at(-1)?.routeId).toBe("/messages");
    expect(router.matchRoutes("/admin").at(-1)?.routeId).toBe("/admin");
  });

  it("matches dynamic rider username profiles (/id/:username)", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const match = router.matchRoutes("/id/scobby").at(-1);
    expect(match?.routeId).toBe("/id/$username");
  });
});
