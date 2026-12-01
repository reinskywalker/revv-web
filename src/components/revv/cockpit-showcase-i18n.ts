import type { WebLocale } from "@/lib/i18n";

export type ShowcaseTabId = "feed" | "community" | "navigate" | "chat" | "profile";

export interface ShowcaseTabCopy {
  id: ShowcaseTabId;
  number: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  summary: string;
  highlights: string[];
  tryHint: string;
}

export interface ShowcaseBadgeItem {
  code: string;
  title: string;
  description: string;
  achievedDate: string;
  kind: "cbt" | "sparkle" | "image";
  imageSrc?: string;
}

export interface CapabilityCardCopy {
  key: "intercom" | "navigation" | "replay" | "radar" | "garage" | "community";
  badge: string;
  title: string;
  body: string;
}

export interface SecurityPillarCopy {
  key: "encryption" | "voice" | "compliance" | "iso27001";
  badge: string;
  title: string;
  body: string;
}

export interface LandingCopy {
  heroBadgeLabel: string;
  heroBadgeSub: string;
  heroEyebrow: string;
  heroStep: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  pillars: Array<{ number: string; title: string; body: string }>;
  garageTag: string;
  garageTitle: string;
  garageBody: string;
  garageCta: string;
  navTag: string;
  navTitle: string;
  navBody: string;
  showcaseEyebrow: string;
  showcaseTitle: string;
  showcaseSubtitle: string;
  desktopInteractiveHint: string;
  mobileStaticHint: string;
  tryFrameLabel: string;
  tapBadgeHint: string;
  tapAnywhereToClose: string;
  achievedOnPrefix: string;
  tabs: Record<ShowcaseTabId, ShowcaseTabCopy>;
  capabilitiesEyebrow: string;
  capabilitiesTitle: string;
  capabilitiesSubtitle: string;
  capabilities: CapabilityCardCopy[];
  securityEyebrow: string;
  securityTitle: string;
  securitySubtitle: string;
  securityBadges: string[];
  securityPillars: SecurityPillarCopy[];
  securityCta: string;
  newsEyebrow: string;
  newsTitle: string;
  newsBody: string;
  newsCta: string;
  ctaTitle: string;
  ctaBody: string;
  ctaSignIn: string;
  ctaLeaderboard: string;
  phoneUi: {
    weatherCity: string;
    weatherCond: string;
    weatherFeelsLike: string;
    weatherRainRisk: string;
    weatherWind: string;
    feedRelevant: string;
    feedRecent: string;
    feedTripBar: string;
    feedNotFriend: string;
    feedAdd: string;
    feedRequested: string;
    feedPost1Caption: string;
    feedPost2Caption: string;
    commTitle: string;
    commFriends: string;
    commClubs: string;
    commLeaderboard: string;
    commSearch: string;
    commJoined: string;
    commJoin: string;
    commJoinedToast: string;
    navSearchHint: string;
    navHome: string;
    navOffice: string;
    navRideSession: string;
    navStart: string;
    navVoiceLive: string;
    navFreeRoamSpeed: string;
    navLeanAngle: string;
    navRadarOn: string;
    navRadarOff: string;
    navNearbyCount: string;
    chatTitle: string;
    chatDirect: string;
    chatClubs: string;
    chatBack: string;
    chatTypingHint: string;
    profileOverview: string;
    profileTotalDist: string;
    profileTopSpeed: string;
    profilePrimaryBike: string;
    profileAchievements: string;
    profileBadgeShowcase: string;
    profileGarage: string;
    profileNextService: string;
    profilePrimaryTag: string;
    profileSecondaryTag: string;
  };
  badges: ShowcaseBadgeItem[];
}

export const SHOWCASE_PROFILE = {
  displayName: "Reynaldi Lusikooy",
  username: "reinskywalker",
  bio: "ya toyyiba",
  country: "Indonesia",
  location: "North Jakarta, DKI Jakarta",
  roleLabel: "Road Captain",
  totalDistanceKm: "237.6 km",
  topSpeedKmh: "136 km/h",
  primaryBike: "Yamaha YZF-R25",
  primaryBikeNick: "AO TENSHI",
  primaryOdo: "14,820 km",
  secondaryBike: "Kawasaki Ninja ZX-25R",
  secondaryBikeNick: "MIDNIGHT 25",
  achievementsCount: "44 / 100",
  achievementsRank: "Grand Tourer",
} as const;

export const LANDING_COPY: Record<WebLocale, LandingCopy> = {
  en: {
    heroBadgeLabel: "OPEN BETA",
    heroBadgeSub: "Now riding on Android & Web",
    heroEyebrow: "Your Friendly Neighborhood Riding Companion",
    heroStep: "01 / 03 · Ride Together",
    heroTitle: "Every road has a story.",
    heroSubtitle:
      "Roll out with friends, chat clearly even past loud exhausts, share live routes in a tap, and keep your whole crew together from meetup to coffee stop.",
    heroCtaPrimary: "Open Your Cockpit",
    heroCtaSecondary: "Leaderboard",
    pillars: [
      {
        number: "01",
        title: "Ride Together",
        body: "Start a Ride Session in seconds, share multi-stop routes straight to your friends, and stay on one clear voice channel from the first rev to the last stop.",
      },
      {
        number: "02",
        title: "Navigate",
        body: "A clean two-wheel HUD and Free Roam screen made for real rides. Take a coffee break and jump right back in without splitting your mileage or ride log.",
      },
      {
        number: "03",
        title: "Belong",
        body: "Meet local motorcycle clubs, RSVP for Sunday rides, have fun on the leaderboard, and make your profile yours with animated frames and badges.",
      },
    ],
    garageTag: "Digital Garage & Care",
    garageTitle: "Take great care of every bike you own.",
    garageBody:
      "Keep all your maintenance notes in one tidy place. Track oil changes, brake pads, chain care, and tire mileage — with gentle reminders before your next big ride.",
    garageCta: "Open Your Garage",
    navTag: "Two-Wheel Navigation",
    navTitle: "Made to feel right on your handlebars.",
    navBody:
      "Easy-to-read night maps, multi-stop routes across town or up the hills, simple Road Captain controls, and pause/resume stops that keep your whole ride in one clean log.",
    showcaseEyebrow: "Peek inside the app",
    showcaseTitle: "The cockpit, up close.",
    showcaseSubtitle:
      "Explore a live 1:1 preview of the REVV mobile app featuring @reinskywalker's real setup. Click through all five tabs to see how navigation, intercom, clubs, chat, and profile cosmetics fit together.",
    desktopInteractiveHint: "Interactive preview · Click tabs, scroll inside, try animated frames & tap badges",
    mobileStaticHint: "Tap any tab below to peek at each mobile screen",
    tryFrameLabel: "Try an Animated Frame",
    tapBadgeHint: "Tap any badge to peek inside",
    tapAnywhereToClose: "Tap anywhere to close",
    achievedOnPrefix: "Earned on",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Feed",
        eyebrow: "01 · Rider Feed & Shortcuts",
        title: "Weather, 3D ride replays & crew moments in one spot.",
        summary:
          "Check your local riding weather before grabbing your helmet, hop straight into 3D REVV.PLAY replays or your Digital Garage, and switch smoothly between Friends (Relevant) and Public (Recent) stories.",
        highlights: [
          "Local Rider Weather chip with rain risk and hourly forecasts at a glance",
          "Quick shortcuts to REVV.PLAY 3D Replay, REVV.STORY cards, Garage & Inventory",
          "Relevant (friends) and Recent (public) feeds with clear friend tags",
        ],
        tryHint: "Go ahead — tap the Weather chip, switch Relevant/Recent, or drop a like.",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Community",
        eyebrow: "02 · Clubs, Events & Leaderboard",
        title: "Find your local crew and make every weekend count.",
        summary:
          "Browse public and private motorcycle clubs, RSVP to weekend Sunmori rides, stay close with your friends list, and cheer on the top riders on the Leaderboard.",
        highlights: [
          "One-tap join for Public clubs and tidy approval queues for Private crews",
          "Club channels, voice rooms, custom roles, and Gold Crest club badges",
          "Live Leaderboard celebrating distance, streaks, and friendly competition",
        ],
        tryHint: "Switch between Friends, Clubs & Events, and Leaderboard — or tap Join Club.",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigate",
        eyebrow: "03 · REVV.NAVIGATE & Free Roam",
        title: "Motorcycle GPS, Free Roam gauges & Voice Intercom.",
        summary:
          "Pick stops right on the map or tap Saved Places like Home and Office, lead a group ride as Road Captain, or flip over to Free Roam for live speed, lean angle, and nearby riders.",
        highlights: [
          "Road Captain tools: start, pause, resume, and keep everyone on the same route",
          "Clear Voice Intercom tuned to cut exhaust noise on Open Mic, PTT & Bluetooth headsets",
          "Free Roam speedometer, lean-angle readout, 2–5 km Radar & Stealth Mode",
        ],
        tryHint: "Flip between REVV.NAVIGATE and FREE ROAM, or tap the GPS Radar button.",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Chat",
        eyebrow: "04 · Direct & Club Messaging",
        title: "Coordinate meetups and catch up without switching apps.",
        summary:
          "Keep one-on-one messages and club channels neatly organized, choose whether Everyone or Friends Only can reach you, and get instant alerts when the crew is rolling out.",
        highlights: [
          "Clean split between Direct Messages and Club Channels so nothing gets buried",
          "Simple privacy controls for who can message you or comment on your bikes",
          "Fast meetup check-ins right before you launch a live Ride Session",
        ],
        tryHint: "Click any chat row inside the phone to open a live thread preview.",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profile",
        eyebrow: "05 · Rider Profile, Cosmetics & Garage",
        title: "Your riding story, animated frames & digital stable.",
        summary:
          "Show your verified rider badge, swap animated avatar frames, share earned badges with tap-to-inspect popups, and keep your mileage and bike service notes close at hand.",
        highlights: [
          "Animated Avatar Frames & Verified check synced across mobile and web",
          "Tap any badge in your showcase to see its story and when you earned it",
          "Digital Garage with primary and secondary bikes, odometer & oil reminders",
        ],
        tryHint: "Try swapping @reinskywalker's animated frame or tapping any badge!",
      },
    },
    capabilitiesEyebrow: "What REVV can do",
    capabilitiesTitle: "Built from the saddle up — whether you ride solo or with 60 friends.",
    capabilitiesSubtitle:
      "Thoughtfully tuned for real-world riding: gloved hands, bright sunlight, tunnels, throaty exhausts, and surprise rainstorms.",
    capabilities: [
      {
        key: "intercom",
        badge: "Clear DSP Audio",
        title: "Exhaust-Proof Voice Intercom",
        body: "Smart 135 Hz high-pass filtering, noise suppression, Bluetooth helmet support, and Road Captain priority keep your crew sounding crystal clear at highway speed.",
      },
      {
        key: "navigation",
        badge: "Convoy Sync",
        title: "Road Captain Navigation & Pause/Resume",
        body: "Share waypoints with every rider, get helpful Left-Behind nudges, and pause at coffee stops without splitting anyone's trip log or mileage.",
      },
      {
        key: "replay",
        badge: "REVV.PLAY & STORY",
        title: "3D Ride Replays & Story Cards",
        body: "Turn every ride into a smooth 3D map flyover complete with speed curves, max lean angles, and vertical story cards ready to share with friends.",
      },
      {
        key: "radar",
        badge: "Free Roam Cockpit",
        title: "Nearby Rider Radar & Stealth Mode",
        body: "Spot nearby riders within 2–5 km, filter the map by bike brand, ride straight to a moving friend, or keep your location hidden anytime with Stealth Mode.",
      },
      {
        key: "garage",
        badge: "Digital Garage",
        title: "Service Logs & Care Reminders",
        body: "Track oil changes, tires, brakes, and upgrades for your bikes with friendly kilometer-based reminders synced straight from your rides.",
      },
      {
        key: "community",
        badge: "Clubs & Cosmetics",
        title: "Clubs, Events, Badges & Animated Frames",
        body: "Start or join clubs of up to 500 riders, plan weekend rides, unlock 100 achievements, and personalize your profile with animated frames and badge showcases.",
      },
    ],
    securityEyebrow: "Security, Privacy & Compliance",
    securityTitle: "Your rides, your voice, and your data stay yours.",
    securitySubtitle:
      "Unlike apps that quietly trade your location or leave group audio exposed, REVV encrypts your personal data and voice intercom end-to-end — engineered in line with Indonesia's UU PDP (Komdigi), EU GDPR, and ISO/IEC 27001 security controls.",
    securityBadges: [
      "TLS 1.3 + Encrypted at Rest",
      "AES-128-GCM Encrypted Voice",
      "UU PDP (Komdigi) & GDPR Ready",
      "ISO/IEC 27001 Control Aligned",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "End-to-End Protection",
        title: "Encrypted in Transit & at Rest",
        body: "Every API call runs over HTTPS/TLS 1.3 while sensitive rider fields and credentials are protected at rest with modern cryptography and redacted server logs.",
      },
      {
        key: "voice",
        badge: "AES-128-GCM Audio",
        title: "Encrypted Voice Intercom",
        body: "Group ride voice packets are encrypted with per-session AES-128-GCM keys — so only riders inside your active ride room can hear your conversation.",
      },
      {
        key: "compliance",
        badge: "UU PDP · GDPR · EULA",
        title: "Built Around Komdigi UU PDP & GDPR",
        body: "Clear EULA, explicit privacy choices from day one, guest-locked web profiles, zero third-party location resale, and a full 30-day account deletion right.",
      },
      {
        key: "iso27001",
        badge: "ISO/IEC 27001 Ready",
        title: "Engineered for ISO/IEC 27001 Standards",
        body: "Structured access control, JWT revocation, rate limiting, data minimization, and security audit trails built to support ISO/IEC 27001 security controls.",
      },
    ],
    securityCta: "See more",
    newsEyebrow: "Motorcycle stories",
    newsTitle: "Fresh notes from the garage desk.",
    newsBody: "Bike care tips, road safety, and real riding stories — written by riders, for riders.",
    newsCta: "Read stories",
    ctaTitle: "Ready to roll?",
    ctaBody: "Claim your rider ID and join the neighborhood. Passwordless, friendly, and built for the open road.",
    ctaSignIn: "Rider Sign In",
    ctaLeaderboard: "View Leaderboard",
    phoneUi: {
      weatherCity: "North Jakarta",
      weatherCond: "Clear & warm",
      weatherFeelsLike: "Feels 31°C",
      weatherRainRisk: "Rain 10%",
      weatherWind: "9 km/h N",
      feedRelevant: "Relevant",
      feedRecent: "Recent",
      feedTripBar: "Sunmori Puncak Pass · 64.2 km",
      feedNotFriend: "Not friends",
      feedAdd: "+ Add",
      feedRequested: "Sent",
      feedPost1Caption: "Early morning warm-up with AO TENSHI before Sunmori meetup. Clear skies all the way up!",
      feedPost2Caption: "Fresh tires scrubbed in on the coastal loop. Ready for Sunday convoy.",
      commTitle: "COMMUNITY",
      commFriends: "FRIENDS",
      commClubs: "CLUBS & EVENTS",
      commLeaderboard: "LEADERBOARD",
      commSearch: "Search clubs, riders, events...",
      commJoined: "MEMBER · Joined",
      commJoin: "JOIN CLUB",
      commJoinedToast: "Joined Jakarta Night Riders!",
      navSearchHint: "Where to? Cafe, circuit, or city...",
      navHome: "Home",
      navOffice: "Office",
      navRideSession: "RIDE SESSION · 4",
      navStart: "START",
      navVoiceLive: "Voice Intercom Live · Exhaust DSP",
      navFreeRoamSpeed: "KM/H",
      navLeanAngle: "MAX LEAN",
      navRadarOn: "RADAR ON · 2 KM",
      navRadarOff: "SHARE GPS RADAR",
      navNearbyCount: "3 Riders Nearby",
      chatTitle: "CHAT",
      chatDirect: "Direct Messages",
      chatClubs: "Club Channels",
      chatBack: "Back",
      chatTypingHint: "Message @vermillion_zx...",
      profileOverview: "RIDER OVERVIEW",
      profileTotalDist: "Total Distance",
      profileTopSpeed: "Top Speed",
      profilePrimaryBike: "Primary Bike",
      profileAchievements: "Achievements",
      profileBadgeShowcase: "BADGE SHOWCASE",
      profileGarage: "DIGITAL GARAGE",
      profileNextService: "Oil service in 420 km",
      profilePrimaryTag: "PRIMARY",
      profileSecondaryTag: "GARAGE",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBT Pioneer",
        description: "Awarded to early Closed Beta riders who road-tested REVV navigation, voice intercom, and telemetry from day one.",
        achievedDate: "12 Oct 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description: "Exclusive animated prestige emblem celebrating riders who support REVV development and community infrastructure.",
        achievedDate: "04 Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description: "Led multi-rider convoy sessions from start to finish with synced waypoints and live squad intercom.",
        achievedDate: "19 Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description: "Logged clean high-confidence corner lean angles above 30° during mountain canyon stages.",
        achievedDate: "28 Nov 2026",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },

  id: {
    heroBadgeLabel: "OPEN BETA",
    heroBadgeSub: "Tersedia di Android & Portal Web",
    heroEyebrow: "Teman Riding & Komunitas Motor",
    heroStep: "01 / 03 · Riding Bareng",
    heroTitle: "Setiap jalan punya cerita.",
    heroSubtitle:
      "Mulai riding, ngobrol bebas gangguan knalpot lewat voice intercom, bagikan rute langsung ke rombongan, dan catat semua perjalananmu.",
    heroCtaPrimary: "Buka Rider Cockpit",
    heroCtaSecondary: "Leaderboard",
    pillars: [
      {
        number: "01",
        title: "Riding Bareng",
        body: "Buat Ride Session, sinkronkan rute multi-stop ke seluruh rombongan, dan tetap terhubung di satu channel voice intercom tahan knalpot.",
      },
      {
        number: "02",
        title: "Navigasi",
        body: "HUD turn-by-turn khusus motor & mode Free Roam. Pause saat ngopi dan lanjutkan tanpa memecah jarak tempuh, lean angle, atau ride log.",
      },
      {
        number: "03",
        title: "Komunitas",
        body: "Gabung klub motor resmi, RSVP event Sunmori, kejar peringkat Leaderboard, dan hias profil dengan frame & badge animasi.",
      },
    ],
    garageTag: "Garasi Digital & Telemetri",
    garageTitle: "Rawat motormu seperti mekanik pro.",
    garageBody:
      "Simpan catatan servis lengkap untuk setiap motor di garasimu. Pantau jadwal ganti oli, kampas rem, rantai, dan usia ban dengan pengingat otomatis sebelum hari touring.",
    garageCta: "Jelajahi Garasi",
    navTag: "Navigasi Roda Dua",
    navTitle: "Dirancang khusus untuk kokpit motor.",
    navBody:
      "HUD malam berkontras tinggi, rute banyak titik singgah, kontrol penuh Road Captain, dan pause/resume ngopi tanpa bikin statistik trip terpotong.",
    showcaseEyebrow: "Di dalam aplikasi mobile",
    showcaseTitle: "Intip kokpit REVV lebih dekat.",
    showcaseSubtitle:
      "Replikasi 1:1 dari tampilan aplikasi mobile REVV memakai profil @reinskywalker. Jelajahi kelima tab untuk melihat bagaimana navigasi, voice intercom, komunitas, chat, dan kosmetik profil bekerja.",
    desktopInteractiveHint: "Preview interaktif · Klik tab, scroll di dalam layar, coba frame animasi & tap badge",
    mobileStaticHint: "Ketuk tab di bawah untuk melihat tiap layar aplikasi",
    tryFrameLabel: "Coba Frame Animasi",
    tapBadgeHint: "Ketuk badge untuk detail",
    tapAnywhereToClose: "Ketuk di mana saja untuk menutup",
    achievedOnPrefix: "Diraih pada",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Feed",
        eyebrow: "01 · Rider Feed & Alat Utama",
        title: "Cuaca riding, replay 3D & cerita tongkrongan dalam satu layar.",
        summary:
          "Cek cuaca kota sebelum gas, akses cepat REVV.PLAY 3D Replay atau Garasi Digital, dan jelajahi postingan dengan filter Teman (Relevant) atau Publik (Recent).",
        highlights: [
          "Chip Cuaca Rider tingkat kota lengkap dengan risiko hujan & prakiraan per jam",
          "Akses cepat REVV.PLAY 3D Replay, kartu REVV.STORY, Garasi & Inventory",
          "Filter Feed Relevant (teman) & Recent (publik) dengan penanda pertemanan",
        ],
        tryHint: "Coba klik chip Cuaca, ganti Relevant/Recent, atau tap Like pada postingan.",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Komunitas",
        eyebrow: "02 · Klub, Event & Leaderboard",
        title: "Temukan klub terdekat dan gas bareng tiap akhir pekan.",
        summary:
          "Jelajahi klub motor publik maupun privat, RSVP agenda touring, kelola daftar teman, dan pantau peringkat jarak tempuh di Leaderboard.",
        highlights: [
          "Gabung instan untuk klub Publik atau persetujuan founder untuk klub Privat",
          "Channel diskusi klub, ruang voice, custom role, dan lencana Gold Crest",
          "Leaderboard rider langsung berdasarkan jarak, top speed & konsistensi",
        ],
        tryHint: "Coba pindah tab Friends, Clubs & Events, Leaderboard — atau klik Join Club.",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigasi",
        eyebrow: "03 · REVV.NAVIGATE & Free Roam",
        title: "GPS turn-by-turn, telemetri Free Roam & Voice Intercom.",
        summary:
          "Atur rute multi-stop lewat pin peta langsung & Saved Places (Rumah, Kantor, kafe favorit), pimpin konvoi sebagai Road Captain, atau pindah ke Free Roam untuk speedometer, lean angle & radar rider.",
        highlights: [
          "Kontrol Road Captain: start, pause, resume & sinkron rute otomatis ke follower",
          "Voice Intercom tahan suara knalpot dengan Open Mic, PTT & headset helm BT",
          "Mode Free Roam dengan lean angle, Radar 2–5 km, filter merek & Stealth Mode",
        ],
        tryHint: "Coba switch antara REVV.NAVIGATE dan FREE ROAM atau aktifkan Radar GPS.",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Chat",
        eyebrow: "04 · Pesan Pribadi & Channel Klub",
        title: "Koordinasi tikum dan ngobrol santai langsung di REVV.",
        summary:
          "Pesan langsung (DM) dan channel klub dipisah rapi lengkap dengan pengaturan privasi (Semua Orang vs Khusus Teman) serta notifikasi push real-time.",
        highlights: [
          "Inbox terpisah antara Direct Message dan Club Channels agar tetap rapi",
          "Pengaturan privasi pesan langsung & komentar garasi yang fleksibel",
          "Koordinasi titik kumpul cepat sebelum masuk ke Ride Session bersama",
        ],
        tryHint: "Coba klik salah satu percakapan di layar HP untuk membuka preview chat.",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profil",
        eyebrow: "05 · Profil Rider, Kosmetik & Garasi",
        title: "Identitas riding, frame animasi & catatan garasi lengkap.",
        summary:
          "Tampilkan centang Verified, frame avatar animasi ala prestise, Badge Showcase dengan popup detail transparan, statistik total perjalanan, dan daftar motor beserta pengingat servis.",
        highlights: [
          "Animated Avatar Frame & lencana Verified yang sinkron antara mobile & web",
          "Badge Showcase interaktif: ketuk badge untuk melihat judul, deskripsi & tanggal diraih",
          "Garasi Digital lengkap dengan motor utama, odometer & jadwal ganti oli",
        ],
        tryHint: "Coba ganti frame animasi @reinskywalker atau ketuk badge untuk lihat popup-nya!",
      },
    },
    capabilitiesEyebrow: "Apa saja yang bisa dilakukan REVV?",
    capabilitiesTitle: "Dibuat khusus untuk rider — dari komuter harian sampai touring 60 motor.",
    capabilitiesSubtitle:
      "Setiap fitur dirancang untuk kondisi jalan nyata: sarung tangan, terik matahari, terowongan, knalpot racing, dan hujan mendadak.",
    capabilities: [
      {
        key: "intercom",
        badge: "Custom DSP Audio",
        title: "Voice Intercom Tahan Suara Knalpot",
        body: "Filter high-pass 135 Hz, peredam bising spektral, routing intercom helm Bluetooth, dan kontrol Road Captain menjaga suara tetap jernih di RPM tinggi.",
      },
      {
        key: "navigation",
        badge: "Sinkron Konvoi",
        title: "Navigasi Road Captain & Pause/Resume",
        body: "Sinkron titik rute ke seluruh follower, alert tertinggal pintar, dan pause saat istirahat ngopi tanpa memecah catatan jarak leg tiap rider.",
      },
      {
        key: "replay",
        badge: "REVV.PLAY & STORY",
        title: "Replay Rute 3D & Kartu Telemetri",
        body: "Ubah setiap perjalanan terekam menjadi video peta 3D lengkap dengan grafik kecepatan, sudut kemiringan (lean angle), dan kartu story siap bagikan.",
      },
      {
        key: "radar",
        badge: "Kokpit Free Roam",
        title: "Radar Rider Sekitar & Stealth Mode",
        body: "Lihat rider lain dalam radius 2–5 km, filter berdasarkan merek motor, navigasi langsung ke teman yang bergerak, atau sembunyikan posisi dengan Stealth Mode.",
      },
      {
        key: "garage",
        badge: "Garasi Digital",
        title: "Log Servis & Pengingat Perawatan",
        body: "Catat ganti oli, ban, rem, dan modifikasi untuk semua motormu dengan pengingat otomatis berdasarkan kilometer perjalanan yang terekam.",
      },
      {
        key: "community",
        badge: "Klub & Kosmetik",
        title: "Klub, Event, Badge & Frame Animasi",
        body: "Buat atau gabung klub hingga 500 rider, jadwalkan Sunmori/touring, buka 100 pencapaian, dan pamerkan frame animasi serta badge di profilmu.",
      },
    ],
    securityEyebrow: "Keamanan, Privasi & Kepatuhan",
    securityTitle: "Perjalanan, suara intercom, dan datamu tetap milikmu.",
    securitySubtitle:
      "Berbeda dari aplikasi lain yang memperdagangkan data lokasi atau membiarkan audio terbuka, REVV mengenkripsi data pribadi dan voice intercom secara menyeluruh — dirancang patuh terhadap UU PDP Komdigi, GDPR, EULA transparan, serta siap mendukung kontrol ISO/IEC 27001.",
    securityBadges: [
      "TLS 1.3 + Enkripsi Data",
      "Voice AES-128-GCM Terenkripsi",
      "Patuh UU PDP (Komdigi) & GDPR",
      "Selaras Kontrol ISO/IEC 27001",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Perlindungan Menyeluruh",
        title: "Terenkripsi Saat Dikirim & Disimpan",
        body: "Seluruh komunikasi API berjalan di atas HTTPS/TLS 1.3, sementara data sensitif dan kredensial rider dilindungi dengan enkripsi modern dan log server teredaksi.",
      },
      {
        key: "voice",
        badge: "Audio AES-128-GCM",
        title: "Voice Intercom Terenkripsi",
        body: "Paket suara rombongan dienkripsi dengan kunci sesi AES-128-GCM — sehingga hanya rider di dalam ruang konvoi aktifmu yang bisa mendengarnya.",
      },
      {
        key: "compliance",
        badge: "UU PDP · GDPR · EULA",
        title: "Mengikuti UU PDP Komdigi & GDPR",
        body: "EULA yang jelas, persetujuan privasi sejak awal daftar, profil web otomatis terkunci untuk tamu, tanpa jual-beli data lokasi, serta hak hapus akun penuh 30 hari.",
      },
      {
        key: "iso27001",
        badge: "Siap ISO/IEC 27001",
        title: "Dirancang Mendukung Standar ISO/IEC 27001",
        body: "Kontrol akses ketat, pencabutan sesi JWT, pembatasan laju permintaan, minimisasi data, dan jejak audit keamanan yang disusun selaras kontrol ISO/IEC 27001.",
      },
    ],
    securityCta: "Lihat selengkapnya",
    newsEyebrow: "Berita & artikel motor",
    newsTitle: "Cerita dari meja bengkel.",
    newsBody: "Perawatan motor, keselamatan berkendara, dan cerita jalanan — ditulis untuk sesama rider.",
    newsCta: "Baca berita",
    ctaTitle: "Siap gaskeun?",
    ctaBody: "Ambil Rider ID kamu dan gabung komunitas. Login cepat tanpa ribet — langsung turun ke jalan.",
    ctaSignIn: "Masuk Rider",
    ctaLeaderboard: "Lihat Leaderboard",
    phoneUi: {
      weatherCity: "Jakarta Utara",
      weatherCond: "Cerah & hangat",
      weatherFeelsLike: "Terasa 31°C",
      weatherRainRisk: "Hujan 10%",
      weatherWind: "9 km/j U",
      feedRelevant: "Teman",
      feedRecent: "Terbaru",
      feedTripBar: "Sunmori Puncak Pass · 64.2 km",
      feedNotFriend: "Belum berteman",
      feedAdd: "+ Tambah",
      feedRequested: "Terkirim",
      feedPost1Caption: "Panasin AO TENSHI pagi-pagi sebelum tikum Sunmori. Cuaca cerah mantap sampai atas!",
      feedPost2Caption: "Scrub ban baru muter jalur pantai. Siap gas konvoi Minggu pagi.",
      commTitle: "KOMUNITAS",
      commFriends: "TEMAN",
      commClubs: "KLUB & EVENT",
      commLeaderboard: "LEADERBOARD",
      commSearch: "Cari klub, rider, event...",
      commJoined: "MEMBER · Bergabung",
      commJoin: "GABUNG KLUB",
      commJoinedToast: "Berhasil bergabung ke Jakarta Night Riders!",
      navSearchHint: "Mau ke mana? Kafe, sirkuit, kota...",
      navHome: "Rumah",
      navOffice: "Kantor",
      navRideSession: "RIDE SESSION · 4",
      navStart: "MULAI",
      navVoiceLive: "Voice Intercom Aktif · DSP Knalpot",
      navFreeRoamSpeed: "KM/J",
      navLeanAngle: "MAX LEAN",
      navRadarOn: "RADAR AKTIF · 2 KM",
      navRadarOff: "BAGIKAN RADAR GPS",
      navNearbyCount: "3 Rider di Sekitar",
      chatTitle: "CHAT",
      chatDirect: "Pesan Langsung",
      chatClubs: "Channel Klub",
      chatBack: "Kembali",
      chatTypingHint: "Tulis pesan ke @vermillion_zx...",
      profileOverview: "RINGKASAN RIDER",
      profileTotalDist: "Total Jarak",
      profileTopSpeed: "Top Speed",
      profilePrimaryBike: "Motor Utama",
      profileAchievements: "Pencapaian",
      profileBadgeShowcase: "PAJANGAN BADGE",
      profileGarage: "GARASI DIGITAL",
      profileNextService: "Ganti oli 420 km lagi",
      profilePrimaryTag: "UTAMA",
      profileSecondaryTag: "GARASI",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBT Pioneer",
        description: "Diberikan kepada rider Closed Beta awal yang ikut menguji navigasi REVV, voice intercom, dan telemetri sejak hari pertama.",
        achievedDate: "12 Okt 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description: "Emblem animasi eksklusif bagi rider yang mendukung pengembangan REVV dan infrastruktur komunitas.",
        achievedDate: "04 Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description: "Memimpin sesi konvoi beberapa motor dari start hingga finis dengan rute tersinkron dan voice intercom aktif.",
        achievedDate: "19 Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description: "Mencatat sudut kemiringan tikungan di atas 30° dengan akurasi tinggi saat melintasi jalur pegunungan.",
        achievedDate: "28 Nov 2026",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },

  ja: {
    heroBadgeLabel: "オープンβ",
    heroBadgeSub: "Android & Webポータルで公開中",
    heroEyebrow: "身近なバイク仲間とつながるライディングアプリ",
    heroStep: "01 / 03 · 仲間と走る",
    heroTitle: "すべての道に物語がある。",
    heroSubtitle:
      "排気音に負けないボイスインカム、リアルタイムのルート共有、そしてツーリングの記録まで。街乗りからマスツーリングまで仲間と一つに。",
    heroCtaPrimary: "コックピットを開く",
    heroCtaSecondary: "リーダーボード",
    pillars: [
      {
        number: "01",
        title: "仲間と走る",
        body: "ライドセッションを開始し、複数経由地のルートを全員へ同期。集合から解散まで排気音対策インカムで快適に通話できます。",
      },
      {
        number: "02",
        title: "ナビゲーション",
        body: "二輪専用のターンバイターンHUDとフリーロームモード。休憩で一時停止しても走行距離やバンク角の記録が途切れません。",
      },
      {
        number: "03",
        title: "コミュニティ",
        body: "バイククラブへの参加やイベント出欠、リーダーボードでの競争、アニメーションフレームやバッジで愛車と自分を表現。",
      },
    ],
    garageTag: "デジタルガレージ & テレメトリ",
    garageTitle: "愛車の整備もプロ並みに管理。",
    garageBody:
      "所有するすべてのバイクの整備記録を一元管理。オイル交換、ブレーキパッド、チェーン、タイヤの交換時期を走行距離に合わせて自動リマインドします。",
    garageCta: "ガレージを見る",
    navTag: "二輪専用ナビゲーション",
    navTitle: "バイクのコックピットのために設計。",
    navBody:
      "高コントラストの夜間HUD、ワインディング向けマルチ経由地ルート、ロードキャプテン統括機能、休憩時の一時停止・再開に対応。",
    showcaseEyebrow: "モバイルアプリの内部",
    showcaseTitle: "コックピットを間近で体験。",
    showcaseSubtitle:
      "@reinskywalker の実データをもとにREVVモバイルアプリを1:1で再現。5つのタブを切り替えて、ナビ・インカム・クラブ・チャット・アニメーション装飾を体感できます。",
    desktopInteractiveHint: "インタラクティブ体験 · タブ切替・画面スクロール・フレーム変更・バッジ詳細を試せます",
    mobileStaticHint: "下のタブをタップして各モバイル画面をプレビュー",
    tryFrameLabel: "フレーム切替",
    tapBadgeHint: "バッジをタップして詳細表示",
    tapAnywhereToClose: "どこかタップして閉じる",
    achievedOnPrefix: "獲得日:",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "フィード",
        eyebrow: "01 · ライダーフィード & ツール",
        title: "天気・3Dリプレイ・仲間の投稿を一目で。",
        summary:
          "出発前に現地のライディング天気を確認し、REVV.PLAYの3Dリプレイやガレージへワンタップアクセス。フレンド限定（関連）と全体（最新）を切り替えられます。",
        highlights: [
          "降水確率・風速・時間別予報が確認できるライダー天気チップ",
          "REVV.PLAY 3Dリプレイ、REVV.STORY、ガレージ、インベントリへの高速導線",
          "フレンド投稿と公開投稿を切り替えられるフィード＆フレンド識別表示",
        ],
        tryHint: "天気チップのクリック、タブ切替、投稿への「いいね」を試してみてください。",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "コミュニティ",
        eyebrow: "02 · クラブ・イベント・ランキング",
        title: "近所のライダー仲間を見つけて週末ツーリングへ。",
        summary:
          "公開・非公開のバイククラブを検索して参加、ツーリングイベントへの出欠管理、走行距離リーダーボードで仲間と競い合えます。",
        highlights: [
          "公開クラブは即参加、承認制プライベートクラブにも対応",
          "クラブ専用チャンネル、ボイスルーム、カスタムロール、ゴールドクレスト",
          "総走行距離や最高速度で順位を競うリアルタイム・リーダーボード",
        ],
        tryHint: "フレンド・クラブ＆イベント・リーダーボードの切替やクラブ参加を試せます。",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "ナビ",
        eyebrow: "03 · REVV.NAVIGATE & フリーローム",
        title: "二輪GPSナビ、フリーローム計器＆ボイスインカム。",
        summary:
          "地図ピン指定や登録スポット（自宅・職場など）でルート作成。ロードキャプテンとしてマスツーリングを先導したり、フリーロームでバンク角や周辺レーダーを表示できます。",
        highlights: [
          "ロードキャプテンによる開始・一時停止・再開・経由地の一括同期",
          "排気音対策DSP搭載ボイスインカム（常時通話・PTT・ヘルメットBT対応）",
          "フリーローム速度計、バンク角表示、2〜5kmレーダー＆ステルスモード",
        ],
        tryHint: "REVV.NAVIGATEとFREE ROAMの切替やGPSレーダーのON/OFFを試してみてください。",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "チャット",
        eyebrow: "04 · ダイレクト & クラブチャット",
        title: "集合場所の相談もアプリ内で完結。",
        summary:
          "個人DMとクラブチャンネルをわかりやすく分離。受信範囲のプライバシー設定（全員／フレンドのみ）と即時プッシュ通知を備えています。",
        highlights: [
          "ダイレクトメッセージとクラブチャンネルの見やすい2分割構成",
          "DM受信範囲やガレージコメント許可などの細かいプライバシー管理",
          "ライドセッション合流前のスムーズな待ち合わせ連絡",
        ],
        tryHint: "画面内のスレッドをクリックすると会話プレビューが開きます。",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "プロフィール",
        eyebrow: "05 · プロフィール・装飾・ガレージ",
        title: "ライダーの個性、動くフレーム＆デジタルガレージ。",
        summary:
          "認証バッジ、光り輝くアニメーションフレーム、タップで詳細が開くバッジショーケース、累計走行データ、愛車のメンテナンス履歴をまとめて表示します。",
        highlights: [
          "アプリとWebで完全同期するアニメーションアバターフレーム＆認証マーク",
          "タップで半透明ポップアップが開くバッジショーケース（獲得日・説明付き）",
          "メイン＆サブバイク、オドメーター、次回オイル交換リマインダー",
        ],
        tryHint: "@reinskywalker のフレームを切り替えたり、バッジをタップしてみてください！",
      },
    },
    capabilitiesEyebrow: "REVVでできること",
    capabilitiesTitle: "ソロ通勤から60台のマスツーリングまで、現場目線で設計。",
    capabilitiesSubtitle:
      "グローブ操作、トンネル、社外マフラーの爆音、急な雨など、実際のライディング環境に合わせて細部までチューニングしています。",
    capabilities: [
      {
        key: "intercom",
        badge: "独自DSP音声",
        title: "排気音に負けないボイスインカム",
        body: "135Hzハイパスフィルタとスペクトル雑音抑制、ヘルメットBluetooth最適化、キャプテン優先制御で高速走行中もクリアに通話。",
      },
      {
        key: "navigation",
        badge: "隊列同期",
        title: "ロードキャプテン統括 & 一時停止/再開",
        body: "経由地を全員に同期し、はぐれアラートで安心。休憩で一時停止しても各ライダーの走行距離ログは分断されません。",
      },
      {
        key: "replay",
        badge: "REVV.PLAY & STORY",
        title: "3D走行リプレイ & テレメトリカード",
        body: "記録したルートを速度グラフ・最大バンク角付きの3Dフライオーバー映像やSNS向けストーリーカードに変換できます。",
      },
      {
        key: "radar",
        badge: "フリーローム",
        title: "周辺ライダーレーダー & ステルスモード",
        body: "半径2〜5kmの仲間を検知し、バイクメーカー別フィルタや移動中ライダーへのナビ、ステルス走行も自在に切り替え。",
      },
      {
        key: "garage",
        badge: "デジタルガレージ",
        title: "整備ログ & メンテナンス通知",
        body: "オイル・タイヤ・ブレーキ・カスタム履歴を記録。走行ログと連動した距離ベースのリマインダーで整備忘れを防ぎます。",
      },
      {
        key: "community",
        badge: "クラブ & コスメ",
        title: "最大500人クラブ・イベント・動くフレーム",
        body: "クラブ作成やイベント企画、100種類の実績解除、アニメーションフレームとバッジショーケースで自分だけのプロフィールを構築。",
      },
    ],
    securityEyebrow: "セキュリティ・プライバシー・法令遵守",
    securityTitle: "あなたの走行ログも声もデータも、しっかり守る。",
    securitySubtitle:
      "位置情報を裏で売買するアプリとは違い、REVVは個人情報とボイスインカムを暗号化で保護。インドネシアUU PDP（Komdigi）、EU GDPR、明確なEULAに準拠し、ISO/IEC 27001のセキュリティ管理策にも対応できる設計です。",
    securityBadges: [
      "TLS 1.3 + 保存時暗号化",
      "AES-128-GCM 暗号化ボイス",
      "UU PDP（Komdigi）& GDPR準拠",
      "ISO/IEC 27001 管理策対応",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "多層暗号化",
        title: "通信時・保存時の暗号化保護",
        body: "すべてのAPI通信はHTTPS/TLS 1.3で保護され、機密データや認証情報は強力な暗号化と機密マスキング済みログで管理されます。",
      },
      {
        key: "voice",
        badge: "AES-128-GCM 音声",
        title: "暗号化されたボイスインカム",
        body: "グループ走行の音声パケットはセッション固有のAES-128-GCM鍵で暗号化。参加中のルームメンバー以外には一切聞こえません。",
      },
      {
        key: "compliance",
        badge: "UU PDP · GDPR · EULA",
        title: "UU PDP・GDPR・EULAに沿った設計",
        body: "分かりやすいEULA、初回からの明示的なプライバシー選択、未ログイン閲覧時のプロフィール自動保護、30日アカウント削除権を備えています。",
      },
      {
        key: "iso27001",
        badge: "ISO/IEC 27001 対応設計",
        title: "ISO/IEC 27001 基準を支える運用体制",
        body: "最小権限アクセス制御、JWT失効管理、レート制限、データ最小化、監査ログを体系化し、ISO/IEC 27001管理策に適合するよう構築しています。",
      },
    ],
    securityCta: "詳しく見る",
    newsEyebrow: "バイクニュース",
    newsTitle: "ガレージデスクからの記事。",
    newsBody: "メンテナンス、安全運転、ライディングの知恵をライダー目線でお届けします。",
    newsCta: "ニュースを読む",
    ctaTitle: "走る準備はできた？",
    ctaBody: "ライダーIDを取得して仲間に加わろう。パスワード不要、シンプルに道へ。",
    ctaSignIn: "サインイン",
    ctaLeaderboard: "リーダーボードを見る",
    phoneUi: {
      weatherCity: "北ジャカルタ",
      weatherCond: "晴れ・快適",
      weatherFeelsLike: "体感 31°C",
      weatherRainRisk: "降水 10%",
      weatherWind: "北 9 km/h",
      feedRelevant: "フレンド",
      feedRecent: "最新",
      feedTripBar: "朝駆けプンチャック峠 · 64.2 km",
      feedNotFriend: "未フレンド",
      feedAdd: "+ 追加",
      feedRequested: "申請済",
      feedPost1Caption: "朝ツーリング集合前に AO TENSHI の暖気完了。頂上まで快晴予報！",
      feedPost2Caption: "海沿いループで新品タイヤの皮むき完了。日曜のマスツー準備OK。",
      commTitle: "コミュニティ",
      commFriends: "フレンド",
      commClubs: "クラブ & イベント",
      commLeaderboard: "ランキング",
      commSearch: "クラブ・ライダー・イベントを検索...",
      commJoined: "メンバー · 参加中",
      commJoin: "参加する",
      commJoinedToast: "Jakarta Night Ridersに参加しました！",
      navSearchHint: "目的地を検索（カフェ・峠・サーキット）...",
      navHome: "自宅",
      navOffice: "職場",
      navRideSession: "ライドセッション · 4",
      navStart: "開始",
      navVoiceLive: "インカム通話中 · 排気音DSP",
      navFreeRoamSpeed: "KM/H",
      navLeanAngle: "最大バンク角",
      navRadarOn: "レーダーON · 2 KM",
      navRadarOff: "GPSレーダー共有",
      navNearbyCount: "周辺に3人のライダー",
      chatTitle: "チャット",
      chatDirect: "ダイレクトメッセージ",
      chatClubs: "クラブチャンネル",
      chatBack: "戻る",
      chatTypingHint: "@vermillion_zx へメッセージ...",
      profileOverview: "ライダー概要",
      profileTotalDist: "累計距離",
      profileTopSpeed: "最高速度",
      profilePrimaryBike: "メインバイク",
      profileAchievements: "実績",
      profileBadgeShowcase: "バッジショーケース",
      profileGarage: "デジタルガレージ",
      profileNextService: "オイル交換まで 420 km",
      profilePrimaryTag: "メイン",
      profileSecondaryTag: "ガレージ",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBT パイオニア",
        description: "初期クローズドβからREVVのナビ・インカム・テレメトリを実走テストした先駆ライダーの証。",
        achievedDate: "2026年10月12日",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "パトロン・スパーク",
        description: "REVVの開発とコミュニティ基盤を支えるサポーターに贈られるアニメーションエンブレム。",
        achievedDate: "2026年11月4日",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "ロードキャプテン",
        description: "同期ルートとボイスインカムを使って複数台のマスツーリングを完走へ導いた実績。",
        achievedDate: "2026年11月19日",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "エイペックス・カーバー",
        description: "ワインディング区間で30°以上の安定したコーナリングバンク角を記録。",
        achievedDate: "2026年11月28日",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },

  de: {
    heroBadgeLabel: "OPEN BETA",
    heroBadgeSub: "Live für Android & Web-Portal",
    heroEyebrow: "Dein Motorrad-Begleiter für die Nachbarschaft",
    heroStep: "01 / 03 · Gemeinsam Fahren",
    heroTitle: "Jede Straße hat ihre Geschichte.",
    heroSubtitle:
      "Starte Ausfahrten, sprich klar trotz lautem Auspuff über Intercom, teile Live-Routen und halte deine ganze Crew synchron — egal wohin die Straße führt.",
    heroCtaPrimary: "Rider Cockpit öffnen",
    heroCtaSecondary: "Rangliste",
    pillars: [
      {
        number: "01",
        title: "Gemeinsam Fahren",
        body: "Starte eine Ride Session, synchronisiere Mehrstopp-Routen mit der Crew und bleib über auspuffresistentes Voice-Intercom verbunden.",
      },
      {
        number: "02",
        title: "Navigieren",
        body: "Zweirad-HUD & Free-Roam-Cockpit. Pausiere beim Kaffeestopp und fahre weiter, ohne Distanz, Schräglage oder Tourdaten zu zerreißen.",
      },
      {
        number: "03",
        title: "Dazugehören",
        body: "Tritt echten Motorradclubs bei, melde dich für Ausfahrten an, klettere im Leaderboard und zeige animierte Rahmen & Abzeichen.",
      },
    ],
    garageTag: "Digitale Garage & Telemetrie",
    garageTitle: "Pflege deine Maschine wie ein Profi.",
    garageBody:
      "Führe ein lückenloses Wartungsbuch für jedes Bike in deiner Garage. Behalte Ölwechsel, Bremsbeläge, Kette und Reifenkilometer mit automatischen Erinnerungen im Blick.",
    garageCta: "Garage entdecken",
    navTag: "Zweirad-Navigation",
    navTitle: "Gemacht für Motorrad-Cockpits.",
    navBody:
      "Kontrastreiches Nacht-HUD, kurvenreiche Mehrstopp-Routen, Road-Captain-Steuerung und Pause/Fortsetzen ohne zerstückelte Tour-Statistiken.",
    showcaseEyebrow: "Einblick in die Mobile-App",
    showcaseTitle: "Das Cockpit, ganz nah.",
    showcaseSubtitle:
      "1:1 nachgebaut aus der echten REVV-App mit @reinskywalkers Fahrerprofil. Erkunde alle fünf Tabs und erlebe Navigation, Intercom, Clubs, Chat und animierte Kosmetik.",
    desktopInteractiveHint: "Interaktive Vorschau · Tabs klicken, im Handy scrollen, Rahmen & Badges testen",
    mobileStaticHint: "Tippe unten auf einen Tab für die Vorschau jedes Bildschirms",
    tryFrameLabel: "Animierten Rahmen testen",
    tapBadgeHint: "Badge antippen für Details",
    tapAnywhereToClose: "Zum Schließen beliebig tippen",
    achievedOnPrefix: "Erreicht am",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Feed",
        eyebrow: "01 · Rider-Feed & Werkzeuge",
        title: "Wetter, 3D-Replays & Crew-Storys auf einen Blick.",
        summary:
          "Prüfe lokales Fahrwetter vor dem Start, springe direkt in 3D REVV.PLAY-Replays oder deine Garage und filtere Beiträge nach Freunden (Relevant) oder Öffentlich (Neueste).",
        highlights: [
          "Lokaler Rider-Wetter-Chip mit Regenrisiko & stündlicher Prognose",
          "Schnellkacheln für REVV.PLAY 3D-Replay, REVV.STORY, Garage & Inventar",
          "Relevant- (Freunde) & Neueste-Feed (Öffentlich) mit Freundes-Indikator",
        ],
        tryHint: "Klicke auf den Wetter-Chip, wechsle Relevant/Neueste oder like einen Beitrag.",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Community",
        eyebrow: "02 · Clubs, Events & Rangliste",
        title: "Finde deine Crew und fahre jedes Wochenende zusammen.",
        summary:
          "Entdecke verifizierte öffentliche & private Motorradclubs, melde dich zu Ausfahrten an, verwalte Freunde und prüfe die Gesamtdistanz im Leaderboard.",
        highlights: [
          "Sofortbeitritt bei öffentlichen Clubs oder Freigabe bei privaten Crews",
          "Club-Kanäle, Sprachräume, eigene Rollen und Gold-Crest-Auszeichnung",
          "Live-Rangliste für Gesamtkilometer, Topspeed & aktive Serien",
        ],
        tryHint: "Wechsle zwischen Freunde, Clubs & Events und Rangliste — oder tritt einem Club bei.",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigation",
        eyebrow: "03 · REVV.NAVIGATE & Free Roam",
        title: "Turn-by-Turn-GPS, Free-Roam-Telemetrie & Voice-Intercom.",
        summary:
          "Plane Mehrstopp-Routen mit Karten-Pin & gespeicherten Orten (Zuhause, Arbeit), führe Konvois als Road Captain an oder wechsle zu Free Roam mit Schräglage & Radar.",
        highlights: [
          "Road-Captain-Kontrolle: Start, Pause, Fortsetzen & Routensync für alle Follower",
          "Auspuffresistentes Voice-Intercom mit Open-Mic, PTT & Bluetooth-Helm-Audio",
          "Free-Roam-Tacho, Schräglagen-Anzeige, 2–5 km Radar & Stealth-Modus",
        ],
        tryHint: "Wechsle zwischen REVV.NAVIGATE und FREE ROAM oder aktiviere das GPS-Radar.",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Chat",
        eyebrow: "04 · Direkt- & Club-Nachrichten",
        title: "Treffpunkte planen und fachsimpeln — direkt in REVV.",
        summary:
          "Saubere Trennung zwischen Direktnachrichten und Club-Kanälen mit Datenschutz-Einstellungen (Alle vs. Nur Freunde) und sofortigen Push-Benachrichtigungen.",
        highlights: [
          "Übersichtliche Trennung von Direktnachrichten und Club-Kanälen",
          "Feine Privatsphäre-Steuerung für DMs und Garagen-Kommentare",
          "Schnelle Absprache am Treffpunkt vor der gemeinsamen Ride Session",
        ],
        tryHint: "Klicke auf einen Chat im Handy, um den Nachrichtenverlauf anzuzeigen.",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profil",
        eyebrow: "05 · Fahrerprofil, Kosmetik & Garage",
        title: "Deine Fahrer-Identität, animierte Rahmen & digitale Garage.",
        summary:
          "Zeige deinen verifizierten Haken, animierte Avatar-Rahmen, dein Badge-Showcase mit transparentem Detail-Popup, Fahrstatistiken und Wartungspläne.",
        highlights: [
          "Animierte Avatar-Rahmen & Verifiziert-Haken synchron in App & Web",
          "Interaktives Badge-Showcase mit Titel, Beschreibung & Erreichungsdatum",
          "Digitale Garage mit Haupt-/Zweitbike, Kilometerstand & Ölservice-Hinweis",
        ],
        tryHint: "Wechsle @reinskywalkers animierten Rahmen oder tippe auf ein Badge!",
      },
    },
    capabilitiesEyebrow: "Was REVV alles kann",
    capabilitiesTitle: "Vom Sattel aus entwickelt — für Solo-Pendler bis 60-Bike-Konvois.",
    capabilitiesSubtitle:
      "Jedes Detail ist für echte Straßenbedingungen optimiert: Handschuhe, Sonne, Tunnel, laute Auspuffanlagen und plötzlicher Regen.",
    capabilities: [
      {
        key: "intercom",
        badge: "Custom DSP Audio",
        title: "Auspuffresistentes Voice-Intercom",
        body: "135-Hz-Hochpassfilter, spektrale Rauschunterdrückung, Bluetooth-Helm-Routing und Road-Captain-Priorität halten Stimmen selbst bei Autobahndrehzahl klar.",
      },
      {
        key: "navigation",
        badge: "Konvoi-Sync",
        title: "Road-Captain-Navigation & Pause/Resume",
        body: "Synchronisiere Wegpunkte an alle Follower, erhalte smarte Zurückgeblieben-Warnungen und pausiere am Café ohne zerstückelte Tour-Logs.",
      },
      {
        key: "replay",
        badge: "REVV.PLAY & STORY",
        title: "3D-Touren-Replays & Telemetrie-Karten",
        body: "Verwandle jede Fahrt in einen 3D-Kartenflug mit Live-Geschwindigkeitskurve, maximaler Schräglage und teilbaren Story-Karten.",
      },
      {
        key: "radar",
        badge: "Free-Roam-Cockpit",
        title: "Umgebungs-Radar & Stealth-Modus",
        body: "Entdecke Biker im Umkreis von 2–5 km, filtere nach Motorradmarke, navigiere zu fahrenden Freunden oder fahre unsichtbar im Stealth-Modus.",
      },
      {
        key: "garage",
        badge: "Digitale Garage",
        title: "Service-Logs & Wartungserinnerungen",
        body: "Dokumentiere Ölwechsel, Reifen, Bremsen und Umbauten mit automatischen Kilometer-Erinnerungen direkt aus deinen aufgezeichneten Fahrten.",
      },
      {
        key: "community",
        badge: "Clubs & Kosmetik",
        title: "Clubs, Events, Badges & Animierte Rahmen",
        body: "Gründe oder tritt Clubs bis 500 Fahrer bei, plane Touren, schalte 100 Erfolge frei und zeige animierte Rahmen & Badges in deinem Profil.",
      },
    ],
    securityEyebrow: "Sicherheit, Datenschutz & Compliance",
    securityTitle: "Deine Routen, deine Stimme und deine Daten gehören dir.",
    securitySubtitle:
      "Anders als Apps, die Standortdaten verkaufen oder Gruppen-Audio ungeschützt lassen, verschlüsselt REVV deine Daten und dein Voice-Intercom durchgängig — ausgerichtet an UU PDP (Komdigi), EU-DSGVO (GDPR), klarer EULA und ISO/IEC 27001.",
    securityBadges: [
      "TLS 1.3 + Speicher-Verschlüsselung",
      "AES-128-GCM Voice-Intercom",
      "UU PDP (Komdigi) & DSGVO",
      "ISO/IEC 27001-konform gedacht",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Rundum-Schutz",
        title: "Verschlüsselt bei Übertragung & Speicherung",
        body: "Jede API-Anfrage läuft über HTTPS/TLS 1.3, während sensible Fahrerdaten und Zugangsdaten modern verschlüsselt und Server-Logs bereinigt werden.",
      },
      {
        key: "voice",
        badge: "AES-128-GCM Audio",
        title: "Verschlüsseltes Voice-Intercom",
        body: "Sprachpakete im Konvoi werden mit sitzungsspezifischen AES-128-GCM-Schlüsseln verschlüsselt — nur aktive Gruppenmitglieder hören mit.",
      },
      {
        key: "compliance",
        badge: "UU PDP · DSGVO · EULA",
        title: "Gebaut nach UU PDP (Komdigi) & DSGVO",
        body: "Klare EULA, bewusste Privatsphäre-Wahl ab dem ersten Start, Gastsperre für Web-Profile, kein Standort-Datenhandel und 30-Tage-Kontolöschung.",
      },
      {
        key: "iso27001",
        badge: "ISO/IEC 27001 Ready",
        title: "Strukturiert für ISO/IEC 27001-Kontrollen",
        body: "Zugriffskontrolle, JWT-Widerruf, Rate-Limiting, Datenminimierung und Sicherheits-Audit-Logs orientieren sich an ISO/IEC 27001.",
      },
    ],
    securityCta: "Mehr erfahren",
    newsEyebrow: "Motorrad-News",
    newsTitle: "Geschichten aus der Werkstatt.",
    newsBody: "Wartung, Sicherheit und Fahrtechnik — von Bikern für Biker geschrieben.",
    newsCta: "Zu den News",
    ctaTitle: "Bereit zum Losfahren?",
    ctaBody: "Sichere dir deine Rider-ID und tritt der Crew bei. Passwortlos, direkt — einfach auf die Straße.",
    ctaSignIn: "Anmelden",
    ctaLeaderboard: "Rangliste ansehen",
    phoneUi: {
      weatherCity: "Nord-Jakarta",
      weatherCond: "Klar & warm",
      weatherFeelsLike: "Gefühlt 31°C",
      weatherRainRisk: "Regen 10%",
      weatherWind: "9 km/h N",
      feedRelevant: "Freunde",
      feedRecent: "Neueste",
      feedTripBar: "Sonntags-Passfahrt · 64,2 km",
      feedNotFriend: "Kein Freund",
      feedAdd: "+ Add",
      feedRequested: "Gesendet",
      feedPost1Caption: "Morgendliches Warmlaufen mit AO TENSHI vor dem Treffpunkt. Freie Sicht bis zum Pass!",
      feedPost2Caption: "Neue Reifen auf der Küstenrunde angefahren. Bereit für den Sonntagskonvoi.",
      commTitle: "COMMUNITY",
      commFriends: "FREUNDE",
      commClubs: "CLUBS & EVENTS",
      commLeaderboard: "RANGLISTE",
      commSearch: "Clubs, Fahrer, Events suchen...",
      commJoined: "MITGLIED · Beigetreten",
      commJoin: "BEITRETEN",
      commJoinedToast: "Jakarta Night Riders beigetreten!",
      navSearchHint: "Wohin? Café, Strecke oder Stadt...",
      navHome: "Zuhause",
      navOffice: "Arbeit",
      navRideSession: "RIDE SESSION · 4",
      navStart: "START",
      navVoiceLive: "Intercom Aktiv · Auspuff-DSP",
      navFreeRoamSpeed: "KM/H",
      navLeanAngle: "MAX SCHRÄGLAGE",
      navRadarOn: "RADAR AN · 2 KM",
      navRadarOff: "GPS-RADAR TEILEN",
      navNearbyCount: "3 Fahrer in der Nähe",
      chatTitle: "CHAT",
      chatDirect: "Direktnachrichten",
      chatClubs: "Club-Kanäle",
      chatBack: "Zurück",
      chatTypingHint: "Nachricht an @vermillion_zx...",
      profileOverview: "FAHRER-ÜBERSICHT",
      profileTotalDist: "Gesamtdistanz",
      profileTopSpeed: "Topspeed",
      profilePrimaryBike: "Hauptbike",
      profileAchievements: "Erfolge",
      profileBadgeShowcase: "BADGE-SHOWCASE",
      profileGarage: "DIGITALE GARAGE",
      profileNextService: "Ölservice in 420 km",
      profilePrimaryTag: "HAUPTBIKE",
      profileSecondaryTag: "GARAGE",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBT-Pionier",
        description: "Verliehen an frühe Closed-Beta-Fahrer, die REVV-Navigation, Intercom und Telemetrie ab Tag eins getestet haben.",
        achievedDate: "12. Okt. 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron-Funke",
        description: "Exklusives animiertes Prestige-Emblem für Fahrer, die REVV und die Community-Infrastruktur unterstützen.",
        achievedDate: "04. Nov. 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description: "Führte Konvoi-Sessions mit synchronisierten Wegpunkten und Live-Intercom sicher ans Ziel.",
        achievedDate: "19. Nov. 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description: "Zeichnete präzise Schräglagenwinkel über 30° auf kurvigen Bergpass-Etappen auf.",
        achievedDate: "28. Nov. 2026",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },
};
