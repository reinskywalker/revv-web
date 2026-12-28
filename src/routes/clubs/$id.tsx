import { createFileRoute } from "@tanstack/react-router";
import { buildBreadcrumbJsonLd, buildPageSeo } from "@/lib/seo";
import { ClubDetailView } from "@/components/revv/ClubDetailView";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/clubs/$id")({
  head: ({ params }) =>
    buildPageSeo({
      title: "Motorcycle Club Profile & Events — REVV",
      description:
        "Explore club rides, members, announcements, and upcoming touring events on REVV.",
      path: `/clubs/${encodeURIComponent(params.id)}`,
      jsonLd: buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Clubs", path: "/clubs" },
        { name: "Club Detail", path: `/clubs/${encodeURIComponent(params.id)}` },
      ]),
    }),
  component: ClubDetailRoutePage,
});

function ClubDetailRoutePage() {
  const { id } = Route.useParams();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader />
      <main className={!isAuthenticated ? "flex-1 pt-16" : "flex-1"}>
        <ClubDetailView communityId={id} />
      </main>
      {!isAuthenticated && <SiteFooter />}
    </div>
  );
}
