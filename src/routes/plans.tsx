import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Smartphone } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { useAuth } from "@/lib/auth-context";
import { useI18n, type WebLocale } from "@/lib/i18n";
import { buildBreadcrumbJsonLd, buildPageSeo } from "@/lib/seo";

export const Route = createFileRoute("/plans")({
  head: () =>
    buildPageSeo({
      title: "REVV Rider Plans & Cosmetics — Available in the Mobile App",
      description:
        "Learn about REVV rider memberships, Club Boosts, and animated profile cosmetics managed inside the REVV Android & iOS app.",
      path: "/plans",
      keywords: "REVV plans, REVV Throttle, REVV Apex, REVV Grand Tourer, motorcycle app plans",
      jsonLd: buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Plans", path: "/plans" },
      ]),
    }),
  component: MobileOnlyPlansNotice,
});

const COPY: Record<
  WebLocale,
  { badge: string; title: string; body: string; backHome: string; securityCta: string }
> = {
  en: {
    badge: "Mobile App Only",
    title: "Rider plans live in the REVV mobile app.",
    body: "Everything related to rider plans, boosts, and profile frames is managed right inside the REVV Android & iOS app so your device and billing stay in sync. Use the web portal to explore the leaderboard, clubs, news, and your rider cockpit.",
    backHome: "Back to Home",
    securityCta: "Security & Privacy",
  },
  id: {
    badge: "Khusus Aplikasi Mobile",
    title: "Paket rider hanya tersedia di aplikasi mobile REVV.",
    body: "Semua paket langganan, boost klub, dan koleksi frame profil dikelola langsung melalui aplikasi mobile REVV. Di portal web ini kamu bisa menjelajahi leaderboard, klub, berita, serta keamanan data REVV.",
    backHome: "Kembali ke Beranda",
    securityCta: "Keamanan & Privasi",
  },
  ja: {
    badge: "モバイルアプリ限定",
    title: "ライダープランはREVVモバイルアプリ専用です。",
    body: "プランやブースト、アニメーションフレームの管理はすべてREVVモバイルアプリ内で行えます。Webポータルではランキング、クラブ、ニュース、セキュリティ情報をご覧いただけます。",
    backHome: "ホームへ戻る",
    securityCta: "セキュリティ＆プライバシー",
  },
  de: {
    badge: "Nur in der Mobile-App",
    title: "Fahrer-Tarife gibt es exklusiv in der REVV Mobile-App.",
    body: "Alle Tarife, Club-Boosts und Profil-Rahmen werden direkt in der REVV Mobile-App verwaltet. Im Web-Portal findest du Rangliste, Clubs, News und unsere Sicherheits-Übersicht.",
    backHome: "Zur Startseite",
    securityCta: "Sicherheit & Datenschutz",
  },
};

function MobileOnlyPlansNotice() {
  const { isAuthenticated } = useAuth();
  const { locale } = useI18n();
  const c = COPY[locale] ?? COPY.en;

  const content = (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
        <Smartphone className="size-8" />
      </div>
      <span className="mt-6 inline-flex items-center rounded-full border border-border bg-secondary/60 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
        {c.badge}
      </span>
      <h1 className="display-heading mt-4 text-3xl font-black text-foreground sm:text-4xl">
        {c.title}
      </h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">{c.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="size-4" />
          {c.backHome}
        </Link>
        <Link to="/security" className="btn-ghost">
          {c.securityCta}
        </Link>
      </div>
    </main>
  );

  if (isAuthenticated) {
    return content;
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      {content}
      <SiteFooter />
    </div>
  );
}
