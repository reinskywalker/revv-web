import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Database,
  EyeOff,
  FileText,
  Globe2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { fetchLegalDocuments, type LegalDocumentItem } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useI18n, type WebLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy & Compliance — REVV" },
      {
        name: "description",
        content:
          "REVV Privacy Policy, data controls, account deletion, GDPR, CCPA/CPRA, and Indonesian UU PDP compliance.",
      },
    ],
  }),
  component: PrivacyCompliancePage,
});

interface PrivacyCopy {
  eyebrow: string;
  headingPre: string;
  headingAccent: string;
  intro: string;
  policyTitle: string;
  policyUpdated: string;
  sections: Array<{
    key: "collect" | "location" | "use" | "controls" | "delete";
    title: string;
    items: string[];
  }>;
  docsTitle: string;
  syncing: string;
  emptyDocs: string;
  updatedPrefix: string;
  readDoc: string;
  footerPrompt: string;
  viewSecurity: string;
}

const PRIVACY_COPY: Record<WebLocale, PrivacyCopy> = {
  en: {
    eyebrow: "Privacy & Rider Trust",
    headingPre: "PRIVACY &",
    headingAccent: "COMPLIANCE",
    intro:
      "How REVV collects, uses, and protects your data — plus public legal documents for Indonesia (UU PDP / Komdigi), EU GDPR, UK GDPR, and US CCPA/CPRA.",
    policyTitle: "REVV Privacy Policy",
    policyUpdated: "Effective December 2026",
    sections: [
      {
        key: "collect",
        title: "1. Information We Collect",
        items: [
          "Account & Profile: Email address (for passwordless OTP login), username, display name, optional bio, city/country, avatar, and Digital Garage bike details.",
          "Location & Rides: GPS coordinates, route geometry, distance, ride duration, and lean-angle estimates recorded only when you actively start Free Roam or Turn-by-Turn Navigation.",
          "Voice Intercom: Live voice audio is encrypted and streamed only to riders in your active ride room. Audio is processed on-device and never recorded or stored on our servers.",
          "Community & Purchases: Posts, club messages, uploaded media (stored in Cloudflare R2), and Google Play / App Store subscription or digital item records.",
        ],
      },
      {
        key: "use",
        title: "2. How We Use Your Data",
        items: [
          "To power navigation, Road Captain group ride sync, 3D REVV.PLAY replays, Digital Garage logs, and REVV.BACKPACK items.",
          "To share your profile, posts, or ride stats only according to your chosen privacy settings.",
          "To integrate trusted services for maps, search, and billing (such as OpenFreeMap, Google services, Cloudflare R2, and Google Play / Apple App Store).",
          "REVV never sells your personal data or location history to advertisers or data brokers.",
        ],
      },
      {
        key: "location",
        title: "3. Location & Background Recording",
        items: [
          "REVV only records GPS while you run a ride session or Free Roam (including background tracking when your screen is off, if you grant permission).",
          "Short accidental recordings under 0.3 km are automatically discarded to keep your history clean.",
        ],
      },
      {
        key: "controls",
        title: "4. Your Privacy Controls",
        items: [
          "Turn on Stealth Mode in Free Roam to stay invisible on the nearby rider radar.",
          "Hide your country, garage, or leaderboard ranking anytime in Privacy Settings.",
          "Replacing your avatar, banner, or media automatically removes the previous file from cloud storage.",
        ],
      },
      {
        key: "delete",
        title: "5. Data Export & Account Deletion",
        items: [
          "You can permanently delete your account and synced data anytime in the mobile app via Profile › Settings › Delete Account.",
          "You may also request a copy of your data or deletion assistance through the in-app Support portal.",
        ],
      },
    ],
    docsTitle: "Published Legal Documents",
    syncing: "Syncing latest policies…",
    emptyDocs: "No legal & compliance documents are published yet.",
    updatedPrefix: "Updated",
    readDoc: "Read document",
    footerPrompt: "Questions or data requests? Reach out anytime via the in-app Support portal.",
    viewSecurity: "View Security Overview",
  },
  id: {
    eyebrow: "Privasi & Kepercayaan Rider",
    headingPre: "PRIVASI &",
    headingAccent: "KEPATUHAN",
    intro:
      "Bagaimana REVV mengumpulkan, menggunakan, dan melindungi datamu — beserta dokumen hukum publik untuk Indonesia (UU PDP / Komdigi), EU GDPR, dan US CCPA/CPRA.",
    policyTitle: "Kebijakan Privasi REVV",
    policyUpdated: "Berlaku Desember 2026",
    sections: [
      {
        key: "collect",
        title: "1. Informasi yang Kami Kumpulkan",
        items: [
          "Akun & Profil: Alamat email (untuk login OTP tanpa kata sandi), username, nama tampilan, bio/kota/negara opsional, foto profil, dan data motor di Garasi Digital.",
          "Lokasi & Perjalanan: Koordinat GPS, rute, jarak tempuh, durasi, dan estimasi sudut kemiringan yang direkam hanya saat kamu menjalankan Free Roam atau Navigasi.",
          "Voice Intercom: Suara grup dienkripsi dan hanya mengalir langsung ke peserta ruang riding aktif. Audio diproses di perangkat dan tidak pernah direkam atau disimpan di server.",
          "Komunitas & Pembelian: Postingan, chat klub, media unggahan (disimpan di Cloudflare R2), serta catatan langganan dan item digital via Google Play / App Store.",
        ],
      },
      {
        key: "use",
        title: "2. Cara Kami Menggunakan Data",
        items: [
          "Menjalankan navigasi, sinkronisasi rombongan Road Captain, replay 3D REVV.PLAY, catatan Garasi Digital, dan item REVV.BACKPACK.",
          "Menampilkan profil, postingan, atau statistik riding sesuai pengaturan privasi yang kamu pilih.",
          "Menggunakan layanan tepercaya untuk peta, pencarian, dan pembayaran (seperti OpenFreeMap, layanan Google, Cloudflare R2, dan Google Play / App Store).",
          "REVV tidak pernah menjual data pribadi atau riwayat lokasimu ke pengiklan atau pihak ketiga.",
        ],
      },
      {
        key: "location",
        title: "3. Lokasi & Rekaman Latar Belakang",
        items: [
          "REVV hanya merekam GPS saat kamu menjalankan sesi perjalanan atau Free Roam (termasuk saat layar mati jika kamu memberi izin).",
          "Rekaman singkat tak sengaja di bawah 0,3 km otomatis dihapus agar riwayatmu tetap bersih.",
        ],
      },
      {
        key: "controls",
        title: "4. Kontrol Privasi Kamu",
        items: [
          "Aktifkan Stealth Mode di Free Roam agar tidak terlihat di radar rider sekitar.",
          "Sembunyikan negara, garasi, atau peringkatmu di Leaderboard kapan saja melalui Pengaturan Privasi.",
          "Saat kamu mengganti foto profil atau banner, file lama otomatis dihapus dari penyimpanan cloud.",
        ],
      },
      {
        key: "delete",
        title: "5. Ekspor Data & Penghapusan Akun",
        items: [
          "Kamu bisa menghapus akun dan seluruh data tersinkron kapan saja langsung di aplikasi melalui Profil › Pengaturan › Hapus Akun.",
          "Kamu juga bisa meminta salinan data atau bantuan penghapusan melalui menu Support di dalam aplikasi.",
        ],
      },
    ],
    docsTitle: "Dokumen Legal Terpublikasi",
    syncing: "Menyinkronkan kebijakan terbaru…",
    emptyDocs: "Belum ada dokumen legal yang dipublikasikan.",
    updatedPrefix: "Diperbarui",
    readDoc: "Baca dokumen",
    footerPrompt: "Ada pertanyaan atau permintaan data? Hubungi kami lewat menu Support di aplikasi.",
    viewSecurity: "Lihat Ringkasan Keamanan",
  },
  ja: {
    eyebrow: "プライバシーと信頼",
    headingPre: "プライバシー &",
    headingAccent: "コンプライアンス",
    intro:
      "REVVにおけるデータの収集・利用・保護方針、およびインドネシア(UU PDP/Komdigi)・EU GDPR・US CCPA/CPRA向けの公開法務ドキュメントです。",
    policyTitle: "REVV プライバシーポリシー",
    policyUpdated: "2026年12月改定",
    sections: [
      {
        key: "collect",
        title: "1. 収集する情報",
        items: [
          "アカウントとプロフィール：メールアドレス（OTPログイン用）、ユーザー名、表示名、任意の地域・自己紹介、アバター、デジタルガレージのバイク情報。",
          "位置情報と走行データ：フリーロームまたはナビゲーションを開始した時のみ記録されるGPS座標、ルート、距離、走行時間、バンク角の推定値。",
          "ボイスインターコム：通話音声は暗号化され、参加中のルーム内のみでリアルタイムに配信されます。サーバーに録音・保存されることはありません。",
          "コミュニティと購入：投稿、クラブメッセージ、アップロード画像（Cloudflare R2に保存）、Google Play / App Storeの購入・サブスクリプション記録。",
        ],
      },
      {
        key: "use",
        title: "2. データの利用目的",
        items: [
          "ナビゲーション、グループ走行の同期、3Dリプレイ（REVV.PLAY）、デジタルガレージ、REVV.BACKPACKの提供のため。",
          "選択されたプライバシー設定に従い、プロフィールや走行記録を表示するため。",
          "地図・検索・決済のための信頼できる外部サービス（OpenFreeMap、Googleサービス、Cloudflare R2、Google Play / App Store等）との連携のため。",
          "REVVが個人データや位置情報履歴を第三者に販売することは一切ありません。",
        ],
      },
      {
        key: "location",
        title: "3. 位置情報とバックグラウンド記録",
        items: [
          "GPS記録は走行セッションまたはフリーローム実行中のみ行われます（許可した場合、画面オフ時も記録されます）。",
          "0.3km未満の誤記録は自動的に破棄されます。",
        ],
      },
      {
        key: "controls",
        title: "4. プライバシー管理",
        items: [
          "フリーロームのステルスモードで周辺レーダーから位置を隠せます。",
          "国・ガレージ・ランキング表示はプライバシー設定からいつでも非表示にできます。",
          "アバターやバナーを差し替えると、古いファイルはクラウドから自動削除されます。",
        ],
      },
      {
        key: "delete",
        title: "5. データエクスポートとアカウント削除",
        items: [
          "アプリの「プロフィール › 設定 › アカウント削除」から、いつでもアカウントと同期データを完全に削除できます。",
          "アプリ内のサポート窓口からもデータ開示・削除をリクエストできます。",
        ],
      },
    ],
    docsTitle: "公開中の法務ドキュメント",
    syncing: "最新のポリシーを取得中…",
    emptyDocs: "公開されている法務ドキュメントはまだありません。",
    updatedPrefix: "更新日",
    readDoc: "ドキュメントを読む",
    footerPrompt: "ご質問やデータに関するご要望は、アプリ内のサポート窓口までご連絡ください。",
    viewSecurity: "セキュリティ概要を見る",
  },
  de: {
    eyebrow: "Datenschutz & Vertrauen",
    headingPre: "DATENSCHUTZ &",
    headingAccent: "COMPLIANCE",
    intro:
      "Wie REVV deine Daten erhebt, nutzt und schützt — sowie öffentliche Rechtsdokumente für die EU (DSGVO), USA (CCPA/CPRA) und Indonesien (UU PDP).",
    policyTitle: "REVV Datenschutzerklärung",
    policyUpdated: "Stand Dezember 2026",
    sections: [
      {
        key: "collect",
        title: "1. Welche Daten wir erheben",
        items: [
          "Konto & Profil: E-Mail-Adresse (für passwortlosen OTP-Login), Benutzername, Anzeigename, optionale Stadt/Land, Profilbild und Bike-Daten in der Digitalen Garage.",
          "Standort & Fahrten: GPS-Koordinaten, Route, Distanz, Fahrzeit und Schräglagen-Schätzungen — nur wenn du Free Roam oder Navigation aktiv startest.",
          "Sprachfunk: Gruppen-Audio wird verschlüsselt und nur live an Teilnehmer deines aktiven Raums übertragen. Es wird niemals aufgezeichnet oder gespeichert.",
          "Community & Käufe: Beiträge, Club-Nachrichten, hochgeladene Medien (gespeichert auf Cloudflare R2) sowie Google Play / App Store Kauf- und Abo-Nachweise.",
        ],
      },
      {
        key: "use",
        title: "2. Wie wir deine Daten nutzen",
        items: [
          "Für Navigation, Road-Captain-Gruppensynchronisation, 3D-REVV.PLAY-Replays, Digitale Garage und REVV.BACKPACK.",
          "Zur Anzeige deines Profils und deiner Fahrten gemäß deinen gewählten Privatsphäre-Einstellungen.",
          "Für Karten-, Such- und Abrechnungsdienste (z. B. OpenFreeMap, Google-Dienste, Cloudflare R2 und Google Play / App Store).",
          "REVV verkauft niemals deine persönlichen Daten oder deinen Standortverlauf.",
        ],
      },
      {
        key: "location",
        title: "3. Standort & Hintergrundaufzeichnung",
        items: [
          "GPS wird nur während einer aktiven Fahrt oder im Free Roam aufgezeichnet (bei Erlaubnis auch bei ausgeschaltetem Bildschirm).",
          "Versehentliche Kurzaufzeichnungen unter 0,3 km werden automatisch verworfen.",
        ],
      },
      {
        key: "controls",
        title: "4. Deine Privatsphäre-Kontrollen",
        items: [
          "Aktiviere den Stealth-Modus im Free Roam, um auf dem Fahrer-Radar unsichtbar zu bleiben.",
          "Verberge Land, Garage oder Bestenlisten-Platzierung jederzeit in den Privatsphäre-Einstellungen.",
          "Ersetzte Profilbilder oder Banner werden automatisch aus dem Cloud-Speicher gelöscht.",
        ],
      },
      {
        key: "delete",
        title: "5. Datenexport & Kontolöschung",
        items: [
          "Du kannst dein Konto und alle synchronisierten Daten jederzeit direkt in der App unter Profil › Einstellungen › Konto löschen entfernen.",
          "Datenauskünfte oder Löschanträge kannst du auch jederzeit über das In-App-Supportportal stellen.",
        ],
      },
    ],
    docsTitle: "Veröffentlichte Rechtsdokumente",
    syncing: "Aktuelle Richtlinien werden geladen…",
    emptyDocs: "Derzeit sind noch keine Rechtsdokumente veröffentlicht.",
    updatedPrefix: "Aktualisiert",
    readDoc: "Dokument lesen",
    footerPrompt: "Fragen oder Auskunftsanfragen? Nutze jederzeit das Support-Portal in der App.",
    viewSecurity: "Sicherheitsübersicht ansehen",
  },
};

function sectionIcon(key: PrivacyCopy["sections"][number]["key"]) {
  switch (key) {
    case "collect":
      return Database;
    case "use":
      return ShieldCheck;
    case "location":
      return MapPin;
    case "controls":
      return EyeOff;
    case "delete":
      return Trash2;
  }
}

function localeDateTag(locale: WebLocale): string {
  switch (locale) {
    case "id":
      return "id-ID";
    case "ja":
      return "ja-JP";
    case "de":
      return "de-DE";
    default:
      return "en-US";
  }
}

function PrivacyCompliancePage() {
  const { isAuthenticated } = useAuth();
  const { locale } = useI18n();
  const copy = PRIVACY_COPY[locale] ?? PRIVACY_COPY.en;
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
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="display-heading mt-3 text-4xl sm:text-5xl">
            {copy.headingPre} <span className="text-primary">{copy.headingAccent}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {copy.intro}
          </p>
        </div>
      </section>

      <main className="panel flex-1 py-12">
        <div className="mx-auto w-full max-w-5xl px-6 space-y-12">
          {/* Core REVV Privacy Policy Overview */}
          <section className="panel-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-panel-border pb-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck className="size-5" />
                </span>
                <h2 className="display-heading-panel text-xl sm:text-2xl">{copy.policyTitle}</h2>
              </div>
              <span className="rounded-full border border-panel-border bg-panel px-3 py-1 text-xs font-semibold text-panel-muted">
                {copy.policyUpdated}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {copy.sections.map((section) => {
                const Icon = sectionIcon(section.key);
                return (
                  <div
                    key={section.key}
                    className={cn(
                      "rounded-2xl border border-panel-border bg-panel p-5 space-y-3",
                      section.key === "delete" && "md:col-span-2",
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="size-4 text-primary shrink-0" />
                      <h3 className="text-base font-bold text-panel-fg">{section.title}</h3>
                    </div>
                    <ul className="space-y-2 text-sm leading-relaxed text-panel-muted list-disc pl-5">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Published Legal Documents from Backend CMS */}
          <section>
            <div className="flex items-center justify-between gap-4 pb-6">
              <h2 className="display-heading-panel text-xl">{copy.docsTitle}</h2>
              {loading && (
                <span className="inline-flex items-center gap-2 text-xs font-medium text-panel-muted">
                  <RefreshCw className="size-3.5 animate-spin text-primary" />
                  {copy.syncing}
                </span>
              )}
            </div>

            {!loading && docs.length === 0 && (
              <div className="panel-card p-10 text-center text-sm text-panel-muted">
                {copy.emptyDocs}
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
                        {copy.updatedPrefix}{" "}
                        {new Date(doc.updated_at).toLocaleDateString(localeDateTag(locale), {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="font-semibold text-primary">{copy.readDoc}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-panel-border pt-6 text-sm text-panel-muted">
            <span>{copy.footerPrompt}</span>
            <Link to="/security" className="text-sm font-semibold text-primary hover:underline">
              {copy.viewSecurity}
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
