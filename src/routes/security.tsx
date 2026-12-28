import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  KeyRound,
  Lock,
  Radio,
  Scale,
  ServerCog,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { useAuth } from "@/lib/auth-context";
import { useI18n, type WebLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { buildBreadcrumbJsonLd, buildPageSeo } from "@/lib/seo";

export const Route = createFileRoute("/security")({
  head: () =>
    buildPageSeo({
      title: "REVV Security, Encryption & ISO/IEC 27001 Readiness",
      description:
        "How REVV protects every rider with end-to-end encryption, AES-128-GCM voice intercom security, Komdigi UU PDP & GDPR compliance, and ISO/IEC 27001 aligned controls.",
      path: "/security",
      keywords:
        "REVV security, motorcycle app privacy, AES-128-GCM voice intercom, UU PDP compliance, GDPR, ISO 27001",
      jsonLd: buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Security", path: "/security" },
      ]),
    }),
  component: SecurityPage,
});

interface SecurityControlItem {
  code: string;
  domain: string;
  title: string;
  detail: string;
}

interface ComparisonRow {
  topic: string;
  revv: string;
  typical: string;
}

interface SecurityPageCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  pillBadges: string[];
  encryptionHeading: string;
  encryptionSub: string;
  encryptionCards: Array<{
    key: "transport" | "rest" | "voice" | "auth";
    tag: string;
    title: string;
    body: string;
  }>;
  complianceHeading: string;
  complianceSub: string;
  complianceCards: Array<{
    badge: string;
    title: string;
    points: string[];
  }>;
  isoHeading: string;
  isoSub: string;
  isoNote: string;
  isoControls: SecurityControlItem[];
  compareHeading: string;
  compareSub: string;
  compareColFeature: string;
  compareColRevv: string;
  compareColOthers: string;
  compareRows: ComparisonRow[];
  ctaTitle: string;
  ctaBody: string;
  ctaPrivacy: string;
  ctaHome: string;
}

const SECURITY_COPY: Record<WebLocale, SecurityPageCopy> = {
  en: {
    eyebrow: "Trust & Security Architecture",
    title: "Built to protect riders, not sell their data.",
    subtitle:
      "Your location, routes, bike garage, and group voice chatter are deeply personal. REVV is engineered from the ground up with strong encryption, Indonesia UU PDP (Komdigi) and EU GDPR principles, transparent EULA terms, and controls structured to support ISO/IEC 27001.",
    pillBadges: [
      "TLS 1.3 Transport",
      "AES-128-GCM Voice",
      "UU PDP (Komdigi) & GDPR",
      "ISO/IEC 27001 Aligned",
    ],
    encryptionHeading: "Every layer encrypted by design",
    encryptionSub:
      "Security isn't bolted on as an afterthought — it runs across every request, voice packet, and stored record.",
    encryptionCards: [
      {
        key: "transport",
        tag: "In Transit · HTTPS / TLS 1.3",
        title: "Encrypted API & Real-Time Channels",
        body: "All REST API calls, WebSocket ride sync streams, and chat messages travel over modern TLS encryption with strict host validation and zero plaintext fallback.",
      },
      {
        key: "voice",
        tag: "Live Audio · AES-128-GCM",
        title: "Encrypted Group Voice Intercom",
        body: "Every UDP v2 voice frame inside a Ride Session or club voice room is encrypted using per-session AES-128-GCM keys and authenticated nonces — preventing eavesdropping on public Wi-Fi or cellular hops.",
      },
      {
        key: "rest",
        tag: "At Rest · PII Protection",
        title: "Protected Rider Data & Redacted Logs",
        body: "Sensitive rider fields, auth tokens, and account secrets are protected at rest, while server logs automatically strip tokens, emails, and raw location trails.",
      },
      {
        key: "auth",
        tag: "Identity · Access Control",
        title: "Passwordless Auth, Short-Lived JWTs & Revocation",
        body: "Sign-ins rely on verified one-time codes and short-lived signed tokens with immediate logout revocation, device isolation, and server-side permission checks on every endpoint.",
      },
    ],
    complianceHeading: "Global & Indonesian regulatory readiness",
    complianceSub: "Clear rules, honest consent, and real control over your own rider footprint.",
    complianceCards: [
      {
        badge: "UU PDP · Komdigi Indonesia",
        title: "Indonesia Personal Data Protection Law (UU No. 27/2022)",
        points: [
          "Explicit purpose limitation — GPS and telemetry are only used for the riding features you actively enable.",
          "Mandatory privacy onboarding dialog so new riders choose Public, Private, or Custom permissions before posting.",
          "Right to inspect, update, withdraw consent, and request permanent account deletion with a clear 30-day grace window.",
        ],
      },
      {
        badge: "EU GDPR & Transparent EULA",
        title: "GDPR Data Minimization & Rider-First EULA",
        points: [
          "Privacy by default: unauthenticated web visitors can never scrape your garage details, ride logs, or bio.",
          "Granular toggles for Account Privacy, Post Privacy, Saved Routes, and Direct Messages.",
          "Plain-language EULA & Privacy Policy with zero hidden third-party ad brokerage or shadow location selling.",
        ],
      },
    ],
    isoHeading: "Engineered to support ISO/IEC 27001 controls",
    isoSub:
      "Our engineering practices, infrastructure boundaries, and audit logging are mapped directly against key ISO/IEC 27001 Annex A security control domains.",
    isoNote:
      "Architecture & operational controls are structured in alignment with ISO/IEC 27001 Annex A requirements to support formal ISMS compliance and enterprise security reviews.",
    isoControls: [
      {
        code: "A.5.15 / A.8.5",
        domain: "Access Control & Authentication",
        title: "Server-Side Authorization & Token Revocation",
        detail:
          "Every protected endpoint validates user identity, ownership, club role, and friendship/privacy rules directly on the backend — never trusting client flags.",
      },
      {
        code: "A.8.24",
        domain: "Use of Cryptography",
        title: "Modern Transport, Storage & Voice Encryption",
        detail:
          "TLS 1.3 for all web/mobile traffic, AES-128-GCM authenticated encryption for live UDP voice streams, and hardened cryptographic key handling.",
      },
      {
        code: "A.8.15 / A.8.16",
        domain: "Logging, Monitoring & Abuse Protection",
        title: "Redacted Audit Logs & Rate Limiting",
        detail:
          "Sensitive headers and PII are masked from telemetry logs, paired with endpoint throttling, anti-enumeration search limits, and administrative audit trails.",
      },
      {
        code: "A.5.34",
        domain: "Privacy & PII Protection",
        title: "Guest Privacy Lock & Data Minimization",
        detail:
          "Public web profile lookups strip bikes, stats, posts, and badges for unauthenticated guests at the API level — returning only basic identity and motorcycle count.",
      },
      {
        code: "A.8.10",
        domain: "Information Deletion",
        title: "Structured 30-Day Account Deletion Lifecycle",
        detail:
          "Self-service deletion stops active voice/radar sessions, revokes tokens, archives bikes, transfers club leadership, and clears personal records cleanly after cooldown.",
      },
      {
        code: "A.8.25",
        domain: "Secure Development Lifecycle",
        title: "Type-Safe Rust Backend & Parameterized Queries",
        detail:
          "Memory-safe Rust + Axum API layer with compile-time checked SQLx parameterized queries to eliminate SQL injection and memory corruption classes.",
      },
    ],
    compareHeading: "Why REVV stands apart from typical apps",
    compareSub: "Built for rider trust instead of silent tracking.",
    compareColFeature: "Protection Area",
    compareColRevv: "REVV",
    compareColOthers: "Typical Riding / Social Apps",
    compareRows: [
      {
        topic: "Group Voice Intercom",
        revv: "AES-128-GCM encrypted per-session audio packets",
        typical: "Often unencrypted relay or tied to third-party ad SDKs",
      },
      {
        topic: "Public Web Profile Scraping",
        revv: "Guest visitors only see basic ID & bike count — everything else locked",
        typical: "Full bike garage, home city & ride routes exposed publicly",
      },
      {
        topic: "Location & Radar Visibility",
        revv: "Opt-in radar with instant Stealth Mode & zero location data resale",
        typical: "Background location harvested for ad targeting or brokers",
      },
      {
        topic: "Regulatory Alignment",
        revv: "Designed around UU PDP (Komdigi), GDPR, EULA & ISO/IEC 27001 controls",
        typical: "Generic boilerplate terms with unclear data retention",
      },
      {
        topic: "Account Deletion",
        revv: "Transparent self-service deletion with 30-day safety grace period",
        typical: "Hidden support tickets or indefinite shadow retention",
      },
    ],
    ctaTitle: "Want to inspect the legal details?",
    ctaBody:
      "Read our full Privacy Policy and EULA commitments anytime, or head back to explore the REVV cockpit.",
    ctaPrivacy: "Read Privacy Policy",
    ctaHome: "Back to Home",
  },

  id: {
    eyebrow: "Arsitektur Keamanan & Kepercayaan",
    title: "Dibuat untuk melindungi rider, bukan menjual datanya.",
    subtitle:
      "Lokasi, rute favorit, isi garasi motor, dan obrolan voice rombongan adalah hal yang sangat pribadi. REVV dibangun sejak awal dengan enkripsi kuat, kepatuhan terhadap UU PDP Komdigi, GDPR, EULA yang transparan, serta kontrol keamanan yang selaras untuk mendukung ISO/IEC 27001.",
    pillBadges: [
      "TLS 1.3 Transport",
      "Voice AES-128-GCM",
      "UU PDP (Komdigi) & GDPR",
      "Selaras ISO/IEC 27001",
    ],
    encryptionHeading: "Setiap lapisan terenkripsi sejak dirancang",
    encryptionSub:
      "Keamanan bukan tempelan belakangan — ia berjalan di setiap request API, paket suara intercom, dan penyimpanan data.",
    encryptionCards: [
      {
        key: "transport",
        tag: "Saat Dikirim · HTTPS / TLS 1.3",
        title: "API & Jalur Real-Time Terenkripsi",
        body: "Seluruh panggilan REST API, sinkronisasi WebSocket saat riding, dan pesan chat dikirim lewat enkripsi TLS modern tanpa fallback teks terbuka.",
      },
      {
        key: "voice",
        tag: "Audio Langsung · AES-128-GCM",
        title: "Voice Intercom Rombongan Terenkripsi",
        body: "Setiap paket suara UDP v2 di dalam Ride Session maupun ruang voice klub dienkripsi memakai kunci sesi AES-128-GCM dan nonce terautentikasi — aman dari penyadapan jaringan.",
      },
      {
        key: "rest",
        tag: "Saat Disimpan · Perlindungan PII",
        title: "Data Rider Terlindungi & Log Teredaksi",
        body: "Data sensitif, token autentikasi, dan informasi akun dilindungi saat disimpan, sementara log server otomatis menyensor token, email, dan jejak koordinat mentah.",
      },
      {
        key: "auth",
        tag: "Identitas · Kontrol Akses",
        title: "Login Tanpa Password, JWT Singkat & Revokasi",
        body: "Akses memakai kode verifikasi sekali pakai dan token bertanda tangan berumur singkat dengan pencabutan sesi instan saat keluar serta pengecekan izin di sisi server.",
      },
    ],
    complianceHeading: "Kepatuhan regulasi Indonesia & global",
    complianceSub:
      "Aturan jelas, persetujuan transparan, dan kendali penuh di tangan rider sendiri.",
    complianceCards: [
      {
        badge: "UU PDP · Komdigi Indonesia",
        title: "Undang-Undang Pelindungan Data Pribadi (UU No. 27/2022)",
        points: [
          "Pembatasan tujuan yang jelas — data GPS dan telemetri hanya dipakai untuk fitur riding yang kamu aktifkan.",
          "Dialog privasi wajib saat daftar baru agar rider memilih izin Publik, Privat, atau Kustom sejak awal.",
          "Hak penuh untuk melihat, memperbarui, mencabut persetujuan, dan menghapus akun permanen dengan masa tenang 30 hari.",
        ],
      },
      {
        badge: "EU GDPR & EULA Transparan",
        title: "Prinsip Minimisasi Data GDPR & EULA Ramah Rider",
        points: [
          "Privacy by default: pengunjung web yang belum login tidak bisa melihat detail garasi, log perjalanan, maupun bio.",
          "Kontrol terpisah untuk Privasi Akun, Privasi Postingan, Rute Tersimpan, Direct Message, dan Komentar Garasi.",
          "EULA dan Kebijakan Privasi yang lugas tanpa jual-beli data lokasi ke broker iklan pihak ketiga.",
        ],
      },
    ],
    isoHeading: "Dirancang mendukung standar kontrol ISO/IEC 27001",
    isoSub:
      "Praktik rekayasa, batasan infrastruktur, dan pencatatan audit REVV dipetakan langsung terhadap domain kontrol utama ISO/IEC 27001 Annex A.",
    isoNote:
      "Kontrol arsitektur dan operasional REVV disusun selaras dengan persyaratan ISO/IEC 27001 Annex A untuk mendukung kesiapan kepatuhan ISMS dan tinjauan keamanan.",
    isoControls: [
      {
        code: "A.5.15 / A.8.5",
        domain: "Kontrol Akses & Autentikasi",
        title: "Otorisasi Sisi Server & Pencabutan Token",
        detail:
          "Setiap endpoint terproteksi memvalidasi identitas pengguna, kepemilikan data, peran klub, dan aturan privasi langsung di backend — tidak pernah sekadar percaya sisi klien.",
      },
      {
        code: "A.8.24",
        domain: "Penggunaan Kriptografi",
        title: "Enkripsi Transport, Penyimpanan & Voice Modern",
        detail:
          "TLS 1.3 untuk seluruh lalu lintas web/mobile, enkripsi terautentikasi AES-128-GCM untuk aliran voice UDP, serta pengelolaan kunci kriptografi yang ketat.",
      },
      {
        code: "A.8.15 / A.8.16",
        domain: "Logging, Monitoring & Proteksi Penyalahgunaan",
        title: "Audit Log Teredaksi & Pembatasan Laju (Rate Limit)",
        detail:
          "Header sensitif dan PII disaring dari log operasional, dipadukan dengan rate limiting, batas pencarian anti-scraping, dan jejak audit admin.",
      },
      {
        code: "A.5.34",
        domain: "Privasi & Perlindungan PII",
        title: "Kunci Privasi Tamu & Minimisasi Data",
        detail:
          "Akses profil web tanpa login menyaring daftar motor, statistik, postingan, dan badge langsung di API — hanya menampilkan identitas dasar dan jumlah motor.",
      },
      {
        code: "A.8.10",
        domain: "Penghapusan Informasi",
        title: "Siklus Hapus Akun Terstruktur 30 Hari",
        detail:
          "Penghapusan mandiri langsung menghentikan sesi voice/radar aktif, mencabut token, mengarsipkan motor, mengalihkan kepemilikan klub, dan membersihkan data pribadi setelah masa tenang.",
      },
      {
        code: "A.8.25",
        domain: "Pengembangan Perangkat Lunak Aman",
        title: "Backend Rust Memory-Safe & Query Berparameter",
        detail:
          "Lapisan API berbasis Rust + Axum dengan query SQLx berparameter untuk mencegah celah SQL injection dan korupsi memori.",
      },
    ],
    compareHeading: "Kenapa REVV berbeda dari aplikasi lainnya",
    compareSub: "Dibangun di atas kepercayaan rider, bukan pelacakan diam-diam.",
    compareColFeature: "Aspek Perlindungan",
    compareColRevv: "REVV",
    compareColOthers: "Aplikasi Riding / Sosial Lainnya",
    compareRows: [
      {
        topic: "Voice Intercom Rombongan",
        revv: "Paket audio terenkripsi AES-128-GCM per sesi",
        typical: "Sering dikirim tanpa enkripsi penuh atau disisipi SDK iklan",
      },
      {
        topic: "Privasi Profil Web untuk Tamu",
        revv: "Tamu tanpa login hanya melihat profil dasar & jumlah motor",
        typical: "Detail garasi, lokasi kota & rute perjalanan terbuka untuk umum",
      },
      {
        topic: "Lokasi & Radar Rider",
        revv: "Opt-in dengan Stealth Mode instan & nol penjualan data lokasi",
        typical: "Lokasi latar belakang dikumpulkan untuk penargetan iklan",
      },
      {
        topic: "Kepatuhan Regulasi",
        revv: "Selaras UU PDP Komdigi, GDPR, EULA jelas & kontrol ISO/IEC 27001",
        typical: "Syarat layanan generik dengan retensi data yang samar",
      },
      {
        topic: "Penghapusan Akun",
        revv: "Mandiri, transparan, dengan masa tenang aman 30 hari",
        typical: "Harus lewat tiket manual atau data tetap disimpan diam-diam",
      },
    ],
    ctaTitle: "Ingin membaca rincian kebijakan lengkap?",
    ctaBody:
      "Baca Kebijakan Privasi dan komitmen EULA kami kapan saja, atau kembali menjelajahi kokpit REVV.",
    ctaPrivacy: "Baca Kebijakan Privasi",
    ctaHome: "Kembali ke Beranda",
  },

  ja: {
    eyebrow: "トラスト＆セキュリティ設計",
    title: "ライダーを守るために設計。データを売るためではない。",
    subtitle:
      "位置情報、ルート履歴、ガレージの愛車情報、仲間のボイス通話はとても大切な個人情報です。REVVは強力な暗号化、インドネシアUU PDP（Komdigi）、EU GDPR、明確なEULA、そしてISO/IEC 27001管理策に対応する構造で設計されています。",
    pillBadges: [
      "TLS 1.3 通信保護",
      "AES-128-GCM 音声暗号化",
      "UU PDP（Komdigi）& GDPR",
      "ISO/IEC 27001 対応設計",
    ],
    encryptionHeading: "すべての層を設計段階から暗号化",
    encryptionSub:
      "後付けではなく、API通信・音声パケット・保存データの全レイヤーに保護を組み込んでいます。",
    encryptionCards: [
      {
        key: "transport",
        tag: "通信時 · HTTPS / TLS 1.3",
        title: "API・リアルタイム通信の完全暗号化",
        body: "すべてのREST API、走行同期WebSocket、チャット通信は最新のTLS暗号化で保護され、平文フォールバックを許可しません。",
      },
      {
        key: "voice",
        tag: "ライブ音声 · AES-128-GCM",
        title: "暗号化グループ・ボイスインカム",
        body: "ライドセッションやクラブ通話のUDP v2音声フレームは、セッション固有のAES-128-GCM鍵と認証付きノンスで暗号化され、第三者による傍受を防ぎます。",
      },
      {
        key: "rest",
        tag: "保存時 · PII保護",
        title: "個人情報保護と機密マスキングログ",
        body: "機密フィールドや認証情報を安全に保護し、サーバーログからはトークン・メールアドレス・生の位置情報を自動的に除去します。",
      },
      {
        key: "auth",
        tag: "認証 · アクセス制御",
        title: "パスワードレス認証・短命JWT＆即時失効",
        body: "ワンタイム確認コードと短寿命署名トークンを採用し、ログアウト時の即時失効と全APIでのサーバー側権限検証を徹底しています。",
      },
    ],
    complianceHeading: "国内外の法令・プライバシー基準への対応",
    complianceSub: "透明な同意と細やかなプライバシー設定で、自分のデータを自分で管理できます。",
    complianceCards: [
      {
        badge: "UU PDP · Komdigi（インドネシア）",
        title: "インドネシア個人データ保護法（UU No. 27/2022）準拠",
        points: [
          "目的限定の徹底 — GPSやテレメトリは有効化したライディング機能のみに使用。",
          "初回登録時のプライバシー選択ダイアログで公開・非公開・カスタムを明示的に決定。",
          "データの閲覧・修正・同意撤回、および30日猶予付きの完全アカウント削除権を保障。",
        ],
      },
      {
        badge: "EU GDPR & 明確なEULA",
        title: "GDPRデータ最小化とライダー本位のEULA",
        points: [
          "デフォルト保護：未ログインのWeb閲覧者にはガレージ詳細・走行ログ・自己紹介を非公開。",
          "アカウント公開範囲、投稿公開範囲、保存ルート、DM受信範囲を個別に細かく設定可能。",
          "第三者広告ブローカーへの位置情報販売を行わない明確なEULAとプライバシーポリシー。",
        ],
      },
    ],
    isoHeading: "ISO/IEC 27001 セキュリティ管理策への適合設計",
    isoSub:
      "開発プロセス、インフラ境界、監査ログをISO/IEC 27001附属書Aの主要管理策ドメインに沿って構築しています。",
    isoNote:
      "REVVのアーキテクチャおよび運用管理策は、正式なISMS運用やセキュリティ監査を支援できるようISO/IEC 27001附属書Aの要件に沿って設計されています。",
    isoControls: [
      {
        code: "A.5.15 / A.8.5",
        domain: "アクセス制御・認証",
        title: "サーバー側認可とトークン失効管理",
        detail:
          "すべての保護APIでユーザー識別、所有者権限、クラブ役割、プライバシー設定をバックエンド側で厳密に検証します。",
      },
      {
        code: "A.8.24",
        domain: "暗号技術の利用",
        title: "通信・保存・音声の最新暗号化",
        detail:
          "Web/アプリ通信のTLS 1.3、UDP音声ストリームのAES-128-GCM認証付き暗号化、厳格な鍵管理を実施。",
      },
      {
        code: "A.8.15 / A.8.16",
        domain: "ログ監視・不正対策",
        title: "機密除去済み監査ログ＆レート制限",
        detail:
          "機密ヘッダーや個人情報をログからマスキングし、レート制限・検索上限・管理操作の監査証跡を備えています。",
      },
      {
        code: "A.5.34",
        domain: "プライバシー・PII保護",
        title: "ゲスト閲覧ロック＆データ最小化",
        detail:
          "未ログインWebアクセス時はAPIレベルで愛車一覧・統計・投稿・バッジを遮断し、基本IDとバイク保有台数のみを返却します。",
      },
      {
        code: "A.8.10",
        domain: "情報削除ライフサイクル",
        title: "30日猶予付きアカウント削除プロセス",
        detail:
          "削除申請時に音声/レーダー切断、トークン無効化、バイク情報のアーカイブ、クラブ権限移譲を自動実行し、猶予期間後に個人データを消去します。",
      },
      {
        code: "A.8.25",
        domain: "セキュア開発ライフサイクル",
        title: "メモリ安全なRustバックエンド＆パラメータ化SQL",
        detail:
          "Rust + Axumと型安全なSQLxパラメータ化クエリにより、SQLインジェクションやメモリ破壊系の脆弱性を構造的に防止します。",
      },
    ],
    compareHeading: "一般的なアプリとの違い",
    compareSub: "裏での追跡ではなく、ライダーの信頼を最優先に。",
    compareColFeature: "保護項目",
    compareColRevv: "REVV",
    compareColOthers: "一般的な走行・SNSアプリ",
    compareRows: [
      {
        topic: "グループ・ボイスインカム",
        revv: "セッションごとにAES-128-GCMで音声を暗号化",
        typical: "未暗号化リレーや広告SDK連動が多い",
      },
      {
        topic: "未ログインWebプロフィールの保護",
        revv: "基本情報とバイク台数のみ表示、それ以外は完全非公開",
        typical: "愛車・活動エリア・ルート履歴まで外部公開されがち",
      },
      {
        topic: "位置情報＆レーダー",
        revv: "オプトイン＋ステルスモード対応、位置情報の第三者販売なし",
        typical: "広告配信やデータブローカー向けにバックグラウンド収集",
      },
      {
        topic: "法令・規格への対応",
        revv: "UU PDP（Komdigi）・GDPR・EULA・ISO/IEC 27001管理策に準拠設計",
        typical: "データ保持方針が曖昧な定型規約のみ",
      },
      {
        topic: "アカウント削除",
        revv: "30日猶予付きのセルフサービス削除に対応",
        typical: "手動問い合わせが必要、またはデータが残存",
      },
    ],
    ctaTitle: "法的ポリシーの詳細を確認しますか？",
    ctaBody: "プライバシーポリシーやEULAの全文はいつでも閲覧できます。",
    ctaPrivacy: "プライバシーポリシーを読む",
    ctaHome: "ホームへ戻る",
  },

  de: {
    eyebrow: "Vertrauens- & Sicherheitsarchitektur",
    title: "Entwickelt zum Schutz von Fahrern — nicht zum Datenverkauf.",
    subtitle:
      "Standort, Lieblingsrouten, Garage und Gespräche im Konvoi sind privat. REVV ist von Grund auf mit starker Verschlüsselung, UU PDP (Komdigi), EU-DSGVO (GDPR), klarer EULA und Kontrollen ausgerichtet auf ISO/IEC 27001 aufgebaut.",
    pillBadges: [
      "TLS 1.3 Transport",
      "AES-128-GCM Voice",
      "UU PDP (Komdigi) & DSGVO",
      "ISO/IEC 27001-konform",
    ],
    encryptionHeading: "Jede Ebene von Anfang an verschlüsselt",
    encryptionSub:
      "Sicherheit ist kein Zusatz — sie schützt jede Anfrage, jedes Sprachpaket und jeden gespeicherten Datensatz.",
    encryptionCards: [
      {
        key: "transport",
        tag: "Übertragung · HTTPS / TLS 1.3",
        title: "Verschlüsselte APIs & Echtzeit-Streams",
        body: "Alle REST-Anfragen, WebSocket-Fahrtstreams und Chatnachrichten laufen über modernes TLS ohne unverschlüsselten Fallback.",
      },
      {
        key: "voice",
        tag: "Live-Audio · AES-128-GCM",
        title: "Verschlüsseltes Gruppen-Intercom",
        body: "Jedes UDP-v2-Sprachpaket einer Ride Session wird mit sitzungsspezifischen AES-128-GCM-Schlüsseln und authentifizierten Nonces geschützt.",
      },
      {
        key: "rest",
        tag: "Speicherung · PII-Schutz",
        title: "Geschützte Fahrerdaten & bereinigte Logs",
        body: "Sensible Felder und Zugangsdaten werden sicher gespeichert, während Server-Logs Token, E-Mails und rohe Koordinaten automatisch maskieren.",
      },
      {
        key: "auth",
        tag: "Identität · Zugriffskontrolle",
        title: "Passwortloses Login, kurzlebige JWTs & Widerruf",
        body: "Verifizierte Einmalcodes, signierte Kurzzeit-Tokens mit sofortigem Widerruf beim Abmelden sowie strikte Server-Rechteprüfung an jedem Endpunkt.",
      },
    ],
    complianceHeading: "Bereit für indonesische & europäische Datenschutzregeln",
    complianceSub:
      "Klare Regeln, echte Einwilligung und volle Kontrolle über deinen digitalen Fußabdruck.",
    complianceCards: [
      {
        badge: "UU PDP · Komdigi Indonesien",
        title: "Indonesisches Datenschutzgesetz (UU Nr. 27/2022)",
        points: [
          "Strikte Zweckbindung — GPS und Telemetrie werden nur für aktiv genutzte Fahrfunktionen verarbeitet.",
          "Pflicht-Privatsphäre-Dialog beim Start, damit neue Fahrer bewusst Öffentlich, Privat oder Benutzerdefiniert wählen.",
          "Recht auf Auskunft, Korrektur, Widerruf und vollständige Kontolöschung mit 30-tägiger Bedenkzeit.",
        ],
      },
      {
        badge: "EU-DSGVO (GDPR) & Klare EULA",
        title: "DSGVO-Datenminimierung & faire EULA",
        points: [
          "Privacy by Default: Nicht angemeldete Web-Gäste sehen niemals Garagendetails, Fahrtenbücher oder Biografien.",
          "Feine Schalter für Konto-Privatsphäre, Beitrags-Sichtbarkeit, Routen, DMs und Garagenkommentare.",
          "Verständliche EULA ohne heimlichen Standort-Datenhandel oder Werbe-Broker.",
        ],
      },
    ],
    isoHeading: "Strukturiert für ISO/IEC 27001-Sicherheitskontrollen",
    isoSub:
      "Unsere Entwicklung, Infrastruktur-Grenzen und Audit-Logs orientieren sich direkt an den zentralen Domänen von ISO/IEC 27001 Annex A.",
    isoNote:
      "Architektur- und Betriebskontrollen sind nach ISO/IEC 27001 Annex A gegliedert, um formale ISMS-Prüfungen und Sicherheits-Audits zu unterstützen.",
    isoControls: [
      {
        code: "A.5.15 / A.8.5",
        domain: "Zugriffskontrolle & Authentifizierung",
        title: "Server-Autorisierung & Token-Widerruf",
        detail:
          "Jeder geschützte Endpunkt prüft Identität, Eigentumsrechte, Club-Rollen und Privatsphäre-Regeln serverseitig.",
      },
      {
        code: "A.8.24",
        domain: "Kryptografie",
        title: "Moderne Transport-, Speicher- & Sprachverschlüsselung",
        detail:
          "TLS 1.3 für Web/App-Traffic, authentifizierte AES-128-GCM-Verschlüsselung für UDP-Sprachströme und sicheres Schlüsselmanagement.",
      },
      {
        code: "A.8.15 / A.8.16",
        domain: "Logging, Monitoring & Missbrauchsschutz",
        title: "Bereinigte Audit-Logs & Rate-Limiting",
        detail:
          "Sensible Header und PII werden aus Betriebs-Logs entfernt, kombiniert mit Rate-Limits, Suchlimits und Admin-Audit-Spuren.",
      },
      {
        code: "A.5.34",
        domain: "Datenschutz & PII-Schutz",
        title: "Gastsperre & Datenminimierung",
        detail:
          "Unangemeldete Web-Profilabfragen entfernen Bikes, Statistiken, Beiträge und Badges direkt auf API-Ebene — nur Basis-ID und Bike-Anzahl bleiben sichtbar.",
      },
      {
        code: "A.8.10",
        domain: "Informationslöschung",
        title: "Strukturierte 30-Tage-Kontolöschung",
        detail:
          "Self-Service-Löschung stoppt aktive Voice-/Radar-Sitzungen, widerruft Tokens, archiviert Bikes, übergibt Club-Rechte und bereinigt personenbezogene Daten.",
      },
      {
        code: "A.8.25",
        domain: "Sichere Entwicklung",
        title: "Speichersicheres Rust-Backend & parametrisierte Queries",
        detail:
          "Rust + Axum mit typgeprüften SQLx-Abfragen verhindern SQL-Injection und Speicherfehler bereits zur Kompilierzeit.",
      },
    ],
    compareHeading: "Was REVV von typischen Apps unterscheidet",
    compareSub: "Gebaut auf Fahrervertrauen statt stillem Tracking.",
    compareColFeature: "Schutzbereich",
    compareColRevv: "REVV",
    compareColOthers: "Typische Fahr- / Social-Apps",
    compareRows: [
      {
        topic: "Gruppen-Voice-Intercom",
        revv: "AES-128-GCM-verschlüsselte Sitzungs-Audiopakete",
        typical: "Oft unverschlüsselt oder mit Werbe-SDKs gekoppelt",
      },
      {
        topic: "Web-Profilschutz für Gäste",
        revv: "Gäste sehen nur Basis-ID & Bike-Anzahl — Rest gesperrt",
        typical: "Komplette Garage, Wohnort & Routen öffentlich abrufbar",
      },
      {
        topic: "Standort & Radar",
        revv: "Opt-in mit sofortigem Stealth-Modus & null Standort-Verkauf",
        typical: "Hintergrund-Tracking für Werbenetzwerke",
      },
      {
        topic: "Regulatorische Ausrichtung",
        revv: "UU PDP (Komdigi), DSGVO, klare EULA & ISO/IEC 27001-Kontrollen",
        typical: "Standardtexte mit unklarer Datenspeicherung",
      },
      {
        topic: "Kontolöschung",
        revv: "Transparenter Self-Service mit 30 Tagen Bedenkzeit",
        typical: "Versteckte Support-Tickets oder unklare Aufbewahrung",
      },
    ],
    ctaTitle: "Möchtest du alle rechtlichen Details lesen?",
    ctaBody:
      "Sieh dir jederzeit unsere vollständige Datenschutzerklärung & EULA an oder kehre zurück zur Startseite.",
    ctaPrivacy: "Datenschutzerklärung lesen",
    ctaHome: "Zur Startseite",
  },
};

function encryptionIcon(key: "transport" | "rest" | "voice" | "auth") {
  switch (key) {
    case "transport":
      return Lock;
    case "voice":
      return Radio;
    case "rest":
      return ServerCog;
    case "auth":
      return KeyRound;
  }
}

function SecurityPage() {
  const { isAuthenticated } = useAuth();
  const { locale } = useI18n();
  const c = SECURITY_COPY[locale] ?? SECURITY_COPY.en;

  const content = (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-card/40">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(16, 185, 129, 0.35) 0%, transparent 65%)",
          }}
          aria-hidden="true"
        />
        <div
          className={cn(
            "relative mx-auto w-full max-w-6xl px-6 pb-20",
            isAuthenticated ? "pt-8" : "pt-28 sm:pt-32",
          )}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="size-3.5" />
            {c.eyebrow}
          </div>
          <h1 className="display-heading mt-6 max-w-4xl text-[clamp(2.2rem,5.2vw,4rem)] font-black leading-[1.06] text-foreground">
            {c.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {c.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {c.pillBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/90 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs"
              >
                <CheckCircle2 className="size-3.5 text-emerald-500" />
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Encryption Architecture */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <h2 className="display-heading text-2xl font-black text-foreground sm:text-3xl">
              {c.encryptionHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {c.encryptionSub}
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {c.encryptionCards.map((card) => {
              const Icon = encryptionIcon(card.key);
              return (
                <div
                  key={card.key}
                  className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-emerald-500/45"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-500">
                      <Icon className="size-5" />
                    </span>
                    <span className="rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {card.tag}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-lg font-extrabold text-foreground">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Regulatory Compliance: UU PDP (Komdigi) + GDPR + EULA */}
      <section className="border-b border-border bg-card/40">
        <div className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Scale className="size-4" />
              UU PDP (Komdigi) · EU GDPR · EULA
            </div>
            <h2 className="display-heading mt-3 text-2xl font-black text-foreground sm:text-3xl">
              {c.complianceHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {c.complianceSub}
            </p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {c.complianceCards.map((card) => (
              <div
                key={card.badge}
                className="flex flex-col rounded-2xl border border-border bg-card p-7 shadow-xs"
              >
                <span className="w-fit rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                  {card.badge}
                </span>
                <h3 className="font-display mt-4 text-xl font-extrabold text-foreground">
                  {card.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {card.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ISO/IEC 27001 Readiness Control Matrix */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
              <FileCheck2 className="size-4" />
              ISO/IEC 27001 Annex A Control Alignment
            </div>
            <h2 className="display-heading mt-3 text-2xl font-black text-foreground sm:text-3xl">
              {c.isoHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{c.isoSub}</p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.isoControls.map((ctrl) => (
              <div
                key={ctrl.code}
                className="flex flex-col rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-500">
                    {ctrl.code}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {ctrl.domain}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-base font-extrabold text-foreground">
                  {ctrl.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ctrl.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-5 py-4 text-sm leading-relaxed text-foreground/90">
            <span className="font-semibold text-emerald-500">ISO/IEC 27001: </span>
            {c.isoNote}
          </div>
        </div>
      </section>

      {/* Comparison: REVV vs Typical Apps */}
      <section className="border-b border-border bg-card/40">
        <div className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <h2 className="display-heading text-2xl font-black text-foreground sm:text-3xl">
              {c.compareHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{c.compareSub}</p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {c.compareColFeature}
                  </th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-emerald-500">
                    {c.compareColRevv}
                  </th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {c.compareColOthers}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {c.compareRows.map((row) => (
                  <tr key={row.topic} className="hover:bg-secondary/20">
                    <td className="px-6 py-4 font-display font-bold text-foreground">
                      {row.topic}
                    </td>
                    <td className="px-6 py-4 text-foreground">
                      <span className="inline-flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                        <span>{row.revv}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <span className="inline-flex items-start gap-2">
                        <XCircle className="mt-0.5 size-4 shrink-0 text-destructive/70" />
                        <span>{row.typical}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">
          <div>
            <h2 className="display-heading text-2xl font-black text-foreground">{c.ctaTitle}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {c.ctaBody}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/privacy" className="btn-primary">
              {c.ctaPrivacy}
              <ArrowRight className="size-4" />
            </Link>
            <Link to="/" className="btn-ghost">
              <ArrowLeft className="size-4" />
              {c.ctaHome}
            </Link>
          </div>
        </div>
      </section>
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
