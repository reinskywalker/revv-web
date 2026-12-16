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

export interface HeroSlideCopy {
  step: string;
  title: string;
  subtitle: string;
}

export interface LandingCopy {
  heroEyebrow: string;
  storeButtons: {
    googlePlaySub: string;
    googlePlayTitle: string;
    appStoreSub: string;
    appStoreTitle: string;
    comingSoon: string;
  };
  heroSlides: [HeroSlideCopy, HeroSlideCopy, HeroSlideCopy];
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
    profileBackpack: string;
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
    heroEyebrow: "Your Friendly Neighborhood Riding Companion",
    storeButtons: {
      googlePlaySub: "Get it on",
      googlePlayTitle: "Google Play",
      appStoreSub: "Download on the",
      appStoreTitle: "App Store",
      comingSoon: "Coming soon",
    },
    heroSlides: [
      {
        step: "01 / 03 · Ride Together",
        title: "Every road has a story.",
        subtitle:
          "Roll out with friends, talk clearly even past loud exhausts, share live routes in a tap, and keep your whole crew together from meetup to coffee stop.",
      },
      {
        step: "02 / 03 · Clear Voice & Map",
        title: "Stay connected on two wheels.",
        subtitle:
          "Easy-to-read navigation and crystal-clear group voice built for wind, rain, and helmet headsets — no messy setup needed.",
      },
      {
        step: "03 / 03 · Garage & Crew",
        title: "One home for your bikes and crew.",
        subtitle:
          "Keep track of oil changes, replay your favorite weekend rides in 3D, and meet local motorcycle clubs near you.",
      },
    ],
    heroCtaPrimary: "Open Your Cockpit",
    heroCtaSecondary: "Leaderboard",
    pillars: [
      {
        number: "01",
        title: "Ride Together",
        body: "Start a group ride in seconds, share stops with your friends, and stay on one clear voice channel from the first rev to the last coffee stop.",
      },
      {
        number: "02",
        title: "Navigate",
        body: "A clean riding screen made for real roads. Take a coffee break and jump right back in without losing your trip or splitting your mileage.",
      },
      {
        number: "03",
        title: "Belong",
        body: "Meet local motorcycle clubs, join weekend rides, climb the distance leaderboard, and personalize your profile with REVV.BACKPACK.",
      },
    ],
    garageTag: "Digital Garage & Care",
    garageTitle: "Take great care of every bike you own.",
    garageBody:
      "Keep all your maintenance notes in one tidy place. Track oil changes, brake pads, chain care, and tire mileage — with gentle reminders before your next big ride.",
    garageCta: "Open Your Garage",
    navTag: "Two-Wheel Navigation",
    navTitle: "Clear on the road, easy with gloves.",
    navBody:
      "Glanceable maps made for day and night rides, simple group stops, and pause-and-resume breaks that keep your whole journey in one clean log.",
    showcaseEyebrow: "Peek inside the app",
    showcaseTitle: "The cockpit, up close.",
    showcaseSubtitle:
      "Explore a live preview of the REVV mobile app. Tap through all five tabs to see how navigation, voice chat, clubs, messages, and your garage fit together.",
    tapBadgeHint: "Tap any badge to peek inside",
    tapAnywhereToClose: "Tap anywhere to close",
    achievedOnPrefix: "Earned on",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Feed",
        eyebrow: "01 · Rider Feed",
        title: "Weather, 3D ride replays & crew moments.",
        summary:
          "Check local riding weather before grabbing your helmet, watch 3D ride replays, and catch up with friends and public rider stories.",
        highlights: [
          "Local weather check with rain risk before you roll out",
          "Quick shortcuts to 3D Replays, Garage & REVV.BACKPACK",
          "Switch easily between Friends and Public feeds",
        ],
        tryHint: "Tap the Weather chip, switch feeds, or drop a like inside the phone.",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Community",
        eyebrow: "02 · Clubs & Events",
        title: "Find your crew and make weekends count.",
        summary:
          "Browse local clubs, RSVP to weekend Sunmori rides, stay close with friends, and see top distance riders on the Leaderboard.",
        highlights: [
          "Join public clubs in one tap or request to join private crews",
          "Club chat rooms, events, and custom rider roles",
          "Friendly distance & trip leaderboard",
        ],
        tryHint: "Switch between Friends, Clubs & Events, and Leaderboard inside the phone.",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigate",
        eyebrow: "03 · Navigation & Free Roam",
        title: "Motorcycle GPS, speedometer & voice chat.",
        summary:
          "Pick stops on the map, lead a group ride as Road Captain, or switch to Free Roam for your custom speedometer and nearby riders.",
        highlights: [
          "Pause and resume coffee stops without splitting your ride",
          "Clear group voice chat that cuts out exhaust and wind noise",
          "Custom speedometer skins, nearby radar & Stealth Mode",
        ],
        tryHint: "Flip between Route Navigation and Free Roam, or toggle Radar.",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Chat",
        eyebrow: "04 · Direct & Club Chat",
        title: "Plan meetups without switching apps.",
        summary:
          "Keep 1-on-1 chats and club channels neatly organized, and choose who can message you.",
        highlights: [
          "Clean split between Direct Messages and Club Channels",
          "Simple privacy controls for messages and comments",
          "Quick meetup check-ins right before you roll out",
        ],
        tryHint: "Tap any chat row inside the phone to preview a conversation.",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profile",
        eyebrow: "05 · Profile & REVV.BACKPACK",
        title: "Your riding story, badges & digital garage.",
        summary:
          "Show off earned badges, customize your look from REVV.BACKPACK, and keep your bike service notes and mileage right at hand.",
        highlights: [
          "REVV.BACKPACK for your frames, badges & speedometer skins",
          "Tap any badge to see its story and when you earned it",
          "Digital Garage with bike mileage & service reminders",
        ],
        tryHint: "Tap any badge inside the phone to see its details!",
      },
    },
    capabilitiesEyebrow: "What REVV can do",
    capabilitiesTitle: "Built from the saddle up — whether you ride solo or with 60 friends.",
    capabilitiesSubtitle:
      "Made for real riding days: gloved hands, bright sun, loud pipes, and sudden rain.",
    capabilities: [
      {
        key: "intercom",
        badge: "Clear Voice",
        title: "Talk clearly past loud exhausts",
        body: "Built-in noise reduction keeps wind and pipe rumble out so your crew sounds clear on Bluetooth headsets or your phone.",
      },
      {
        key: "navigation",
        badge: "Group Rides",
        title: "Stay together, pause anytime",
        body: "Share stops with the whole squad, see if someone falls behind, and pause for coffee without breaking your ride log.",
      },
      {
        key: "replay",
        badge: "3D Replays",
        title: "Relive every ride in 3D",
        body: "Turn any completed trip into a smooth 3D map replay and shareable story card in just a tap.",
      },
      {
        key: "radar",
        badge: "Free Roam",
        title: "See nearby riders or go stealth",
        body: "Spot friends riding nearby within 2–5 km, or flip on Stealth Mode whenever you want a quiet solo ride.",
      },
      {
        key: "garage",
        badge: "Digital Garage",
        title: "Never miss an oil change",
        body: "Track maintenance, tires, and upgrades for every bike, with helpful reminders synced from your kilometers.",
      },
      {
        key: "community",
        badge: "Clubs & Events",
        title: "Clubs, Sunday rides & badges",
        body: "Join local clubs, RSVP to weekend events, unlock achievements, and customize your cockpit look.",
      },
    ],
    securityEyebrow: "Privacy & Trust",
    securityTitle: "Your rides, your voice, and your data stay yours.",
    securitySubtitle:
      "Everything you share in REVV is encrypted and protected. We never sell your location or personal data, and you stay in full control of what others see.",
    securityBadges: [
      "Encrypted End-to-End",
      "Private Voice Rooms",
      "Zero Data Selling",
      "Delete Anytime",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Safe & Encrypted",
        title: "Protected from end to end",
        body: "Your sign-in, messages, and ride logs travel over encrypted connections and stay safely locked on our servers.",
      },
      {
        key: "voice",
        badge: "Live Only",
        title: "Voice chat stays in the room",
        body: "Group voice audio is encrypted for your active ride room only and is never recorded or saved.",
      },
      {
        key: "compliance",
        badge: "You Decide",
        title: "Simple privacy controls",
        body: "Hide your location with Stealth Mode, hide your profile from public rankings, or delete your account anytime in Settings.",
      },
      {
        key: "iso27001",
        badge: "Clean History",
        title: "No clutter, no tracking",
        body: "Tiny accidental trips under 0.3 km are cleaned up automatically, and old avatars you replace are removed.",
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
      navVoiceLive: "Voice Chat Live · Clear Audio",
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
      profileTopSpeed: "Total Rides",
      profilePrimaryBike: "Primary Bike",
      profileAchievements: "Achievements",
      profileBadgeShowcase: "BADGE SHOWCASE",
      profileBackpack: "REVV.BACKPACK",
      profileGarage: "DIGITAL GARAGE",
      profileNextService: "Oil service in 420 km",
      profilePrimaryTag: "PRIMARY",
      profileSecondaryTag: "GARAGE",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBT Pioneer",
        description: "Awarded to early Closed Beta riders who road-tested REVV navigation, voice chat, and ride logs from day one.",
        achievedDate: "12 Oct 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description: "Special prestige emblem celebrating riders who support REVV development and community.",
        achievedDate: "04 Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description: "Led multi-rider group rides from start to finish with synced stops and live squad voice chat.",
        achievedDate: "19 Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description: "Completed mountain canyon rides with smooth cornering logged in your trip replay.",
        achievedDate: "28 Nov 2026",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },

  id: {
    heroEyebrow: "Teman Riding Ramah di Jalan",
    storeButtons: {
      googlePlaySub: "Dapatkan di",
      googlePlayTitle: "Google Play",
      appStoreSub: "Unduh di",
      appStoreTitle: "App Store",
      comingSoon: "Segera hadir",
    },
    heroSlides: [
      {
        step: "01 / 03 · Riding Bareng",
        title: "Setiap jalan punya cerita.",
        subtitle:
          "Berangkat bareng teman, ngobrol jelas meski knalpot ngebas, bagi rute sekali tap, dan jaga rombongan tetap rapi sampai tempat ngopi.",
      },
      {
        step: "02 / 03 · Peta & Suara Jernih",
        title: "Tetap terhubung di atas motor.",
        subtitle:
          "Navigasi yang enak dilihat dan obrolan grup yang jernih menembus angin dan suara knalpot — tinggal pakai tanpa ribet.",
      },
      {
        step: "03 / 03 · Garasi & Komunitas",
        title: "Satu rumah untuk motor & circle kamu.",
        subtitle:
          "Catat jadwal ganti oli, putar ulang riding favoritmu dalam 3D, dan gabung klub motor di sekitarmu.",
      },
    ],
    heroCtaPrimary: "Buka Cockpit",
    heroCtaSecondary: "Leaderboard",
    pillars: [
      {
        number: "01",
        title: "Riding Bareng",
        body: "Mulai sesi riding bareng dalam hitungan detik, bagikan titik henti ke teman, dan ngobrol lancar dalam satu channel dari titik kumpul sampai tujuan.",
      },
      {
        number: "02",
        title: "Navigasi",
        body: "Tampilan peta yang bersih dan nyaman untuk motor. Mampir ngopi sebentar lalu lanjut jalan lagi tanpa bikin catatan jarakmu terpotong.",
      },
      {
        number: "03",
        title: "Komunitas",
        body: "Temukan klub motor lokal, RSVP agenda Sunmori, seru-seruan di papan peringkat jarak, dan hias profilmu lewat REVV.BACKPACK.",
      },
    ],
    garageTag: "Garasi Digital & Perawatan",
    garageTitle: "Rawat semua motor kesayanganmu.",
    garageBody:
      "Simpan semua catatan servis di satu tempat yang rapi. Pantau ganti oli, kampas rem, rantai, dan usia ban dengan pengingat ramah sebelum touring berikutnya.",
    garageCta: "Buka Garasi",
    navTag: "Navigasi Motor",
    navTitle: "Jelas di jalan, nyaman dipakai bersarung tangan.",
    navBody:
      "Peta siang dan malam yang mudah dibaca sekilas, pengaturan rombongan yang simpel, serta tombol jeda saat istirahat agar perjalanan tetap tercatat utuh.",
    showcaseEyebrow: "Intip isi aplikasi",
    showcaseTitle: "Tampilan cockpit lebih dekat.",
    showcaseSubtitle:
      "Lihat pratinjau aplikasi mobile REVV. Ketuk lima tab yang ada untuk melihat navigasi, obrolan suara, klub, chat, dan garasi.",
    tapBadgeHint: "Ketuk badge untuk melihat detailnya",
    tapAnywhereToClose: "Ketuk di mana saja untuk tutup",
    achievedOnPrefix: "Diraih pada",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Beranda",
        eyebrow: "01 · Beranda Rider",
        title: "Cuaca, replay 3D & cerita riding teman.",
        summary:
          "Cek cuaca sebelum pakai helm, putar ulang perjalanan dalam 3D, dan ikuti cerita teman maupun komunitas.",
        highlights: [
          "Info cuaca dan peluang hujan di lokasimu sebelum berangkat",
          "Jalan pintas ke Replay 3D, Garasi Digital & REVV.BACKPACK",
          "Pilih feed Teman (Relevan) atau Publik (Terbaru)",
        ],
        tryHint: "Coba ketuk kartu Cuaca, ganti tab feed, atau beri like di layar HP.",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Komunitas",
        eyebrow: "02 · Klub & Acara",
        title: "Temukan circle riding dan ramaikan akhir pekan.",
        summary:
          "Jelajahi klub motor, daftar acara Sunmori, pantau daftar teman, dan lihat peringkat jarak di Leaderboard.",
        highlights: [
          "Gabung klub publik sekali tap atau ajukan ke klub privat",
          "Channel chat klub, jadwal acara, dan peran anggota",
          "Papan peringkat jarak & total trip yang seru",
        ],
        tryHint: "Geser antar tab Teman, Klub & Acara, dan Leaderboard di layar HP.",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigasi",
        eyebrow: "03 · Navigasi & Free Roam",
        title: "GPS motor, speedometer & obrolan suara.",
        summary:
          "Pilih titik tujuan di peta, pimpin rombongan sebagai Road Captain, atau pakai mode Free Roam untuk lihat rider sekitar.",
        highlights: [
          "Jeda saat istirahat ngopi tanpa memecah riwayat trip",
          "Obrolan suara jernih yang meredam suara angin dan knalpot",
          "Tema speedometer keren, radar sekitar & Stealth Mode",
        ],
        tryHint: "Coba pindah antara Navigasi Rute dan Free Roam, atau nyalakan Radar.",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Chat",
        eyebrow: "04 · Chat Pribadi & Klub",
        title: "Atur titik kumpul tanpa pindah aplikasi.",
        summary:
          "Pisahkan chat pribadi dan channel klub dengan rapi, serta atur siapa saja yang bisa mengirimimu pesan.",
        highlights: [
          "Pemisahan rapi antara Pesan Pribadi dan Channel Klub",
          "Pengaturan privasi mudah untuk chat dan komentar",
          "Koordinasi titik kumpul cepat sebelum berangkat",
        ],
        tryHint: "Ketuk salah satu baris chat di layar HP untuk melihat percakapan.",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profil",
        eyebrow: "05 · Profil & REVV.BACKPACK",
        title: "Jejak riding, badge & garasi digitalmu.",
        summary:
          "Pajang badge pencapaianmu, ganti gaya tampilan dari REVV.BACKPACK, dan simpan catatan servis motor di satu tempat.",
        highlights: [
          "REVV.BACKPACK berisi frame, badge & skin speedometer milikmu",
          "Ketuk badge untuk melihat cerita dan tanggal diraihnya",
          "Garasi Digital dengan odometer & pengingat ganti oli",
        ],
        tryHint: "Ketuk badge mana saja di layar HP untuk melihat detailnya!",
      },
    },
    capabilitiesEyebrow: "Fitur REVV",
    capabilitiesTitle: "Dibuat dari atas sadel — entah riding sendiri atau bareng 60 teman.",
    capabilitiesSubtitle:
      "Dirancang untuk kondisi jalan nyata: tangan bersarung, terik matahari, knalpot ngebas, dan hujan mendadak.",
    capabilities: [
      {
        key: "intercom",
        badge: "Suara Jernih",
        title: "Ngobrol jelas walau knalpot keras",
        body: "Peredam bising otomatis menyaring suara angin dan knalpot supaya suara teman tetap terdengar jernih di intercom atau HP.",
      },
      {
        key: "navigation",
        badge: "Rombongan",
        title: "Tetap kompak, bebas jeda kapan saja",
        body: "Bagikan rute ke semua teman, pantau posisi rombongan, dan jeda saat ngopi tanpa bikin log perjalanan terpotong.",
      },
      {
        key: "replay",
        badge: "Replay 3D",
        title: "Putar ulang perjalanan dalam 3D",
        body: "Ubah setiap trip selesai menjadi video peta 3D yang mulus dan kartu cerita siap bagikan.",
      },
      {
        key: "radar",
        badge: "Free Roam",
        title: "Lihat rider sekitar atau mode senyap",
        body: "Temukan teman yang sedang riding di radius 2–5 km, atau aktifkan Stealth Mode saat ingin riding santai sendirian.",
      },
      {
        key: "garage",
        badge: "Garasi Digital",
        title: "Tidak lupa jadwal ganti oli",
        body: "Catat servis rutin, ban, dan part motormu dengan pengingat otomatis yang mengikuti jarak tempuh.",
      },
      {
        key: "community",
        badge: "Klub & Acara",
        title: "Klub, agenda Sunmori & badge",
        body: "Gabung klub lokal, ikut acara akhir pekan, buka pencapaian seru, dan kustomisasi tampilan cockpit kamu.",
      },
    ],
    securityEyebrow: "Privasi & Keamanan",
    securityTitle: "Perjalanan, suara, dan datamu tetap milikmu.",
    securitySubtitle:
      "Semua yang kamu bagikan di REVV dilindungi enkripsi. Kami tidak pernah menjual data lokasi atau pribadimu, dan kamu bebas mengatur apa yang terlihat.",
    securityBadges: [
      "Terenkripsi Penuh",
      "Ruang Suara Privat",
      "Tidak Jual Data",
      "Hapus Kapan Saja",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Aman & Terenkripsi",
        title: "Terlindungi dari ujung ke ujung",
        body: "Login, pesan, dan catatan perjalananmu dikirim lewat jalur terenkripsi dan disimpan dengan aman.",
      },
      {
        key: "voice",
        badge: "Live Saja",
        title: "Obrolan suara tidak direkam",
        body: "Suara intercom grup hanya mengalir secara langsung di ruang riding aktif dan tidak pernah disimpan.",
      },
      {
        key: "compliance",
        badge: "Kendali Penuh",
        title: "Pengaturan privasi sederhana",
        body: "Sembunyikan lokasi lewat Stealth Mode, sembunyikan peringkatmu, atau hapus akunmu kapan saja dari Pengaturan.",
      },
      {
        key: "iso27001",
        badge: "Riwayat Bersih",
        title: "Tanpa pelacakan berlebih",
        body: "Trip tak sengaja di bawah 0,3 km dibersihkan otomatis, dan foto lama yang kamu ganti langsung dihapus.",
      },
    ],
    securityCta: "Lihat selengkapnya",
    newsEyebrow: "Cerita roda dua",
    newsTitle: "Catatan terbaru dari meja garasi.",
    newsBody: "Tips rawat motor, keselamatan berkendara, dan kisah perjalanan nyata — ditulis oleh rider untuk rider.",
    newsCta: "Baca cerita",
    ctaTitle: "Siap gas?",
    ctaBody: "Klaim ID rider-mu dan gabung bersama komunitas. Tanpa ribet, ramah, dan siap menemani setiap kilometer.",
    ctaSignIn: "Masuk Rider",
    ctaLeaderboard: "Lihat Leaderboard",
    phoneUi: {
      weatherCity: "Jakarta Utara",
      weatherCond: "Cerah & hangat",
      weatherFeelsLike: "Terasa 31°C",
      weatherRainRisk: "Hujan 10%",
      weatherWind: "9 km/j U",
      feedRelevant: "Relevan",
      feedRecent: "Terbaru",
      feedTripBar: "Sunmori Puncak Pass · 64.2 km",
      feedNotFriend: "Belum berteman",
      feedAdd: "+ Tambah",
      feedRequested: "Terkirim",
      feedPost1Caption: "Pemanasan pagi bareng AO TENSHI sebelum kumpul Sunmori. Langit cerah sampai puncak!",
      feedPost2Caption: "Ban baru sudah scrub in di jalur pesisir. Siap konvoi Minggu pagi.",
      commTitle: "KOMUNITAS",
      commFriends: "TEMAN",
      commClubs: "KLUB & ACARA",
      commLeaderboard: "PERINGKAT",
      commSearch: "Cari klub, rider, acara...",
      commJoined: "ANGGOTA · Bergabung",
      commJoin: "GABUNG KLUB",
      commJoinedToast: "Bergabung ke Jakarta Night Riders!",
      navSearchHint: "Mau ke mana? Kafe, sirkuit, atau kota...",
      navHome: "Rumah",
      navOffice: "Kantor",
      navRideSession: "SESI RIDING · 4",
      navStart: "MULAI",
      navVoiceLive: "Suara Grup Aktif · Audio Jernih",
      navFreeRoamSpeed: "KM/J",
      navLeanAngle: "MIRING MAKS",
      navRadarOn: "RADAR AKTIF · 2 KM",
      navRadarOff: "BAGI RADAR GPS",
      navNearbyCount: "3 Rider di Sekitar",
      chatTitle: "CHAT",
      chatDirect: "Pesan Pribadi",
      chatClubs: "Channel Klub",
      chatBack: "Kembali",
      chatTypingHint: "Kirim pesan ke @vermillion_zx...",
      profileOverview: "RINGKASAN RIDER",
      profileTotalDist: "Total Jarak",
      profileTopSpeed: "Total Trip",
      profilePrimaryBike: "Motor Utama",
      profileAchievements: "Pencapaian",
      profileBadgeShowcase: "ETALASE BADGE",
      profileBackpack: "REVV.BACKPACK",
      profileGarage: "GARASI DIGITAL",
      profileNextService: "Ganti oli 420 km lagi",
      profilePrimaryTag: "UTAMA",
      profileSecondaryTag: "GARASI",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "Perintis CBT",
        description: "Diberikan kepada rider Closed Beta awal yang ikut menguji navigasi, suara grup, dan catatan trip REVV sejak hari pertama.",
        achievedDate: "12 Okt 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description: "Emblem spesial untuk rider yang mendukung pengembangan dan komunitas REVV.",
        achievedDate: "04 Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description: "Memimpin perjalanan rombongan dari awal hingga finis dengan rute tersinkron dan suara grup aktif.",
        achievedDate: "19 Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description: "Menyelesaikan rute tikungan pegunungan dan terekam rapi di replay perjalananmu.",
        achievedDate: "28 Nov 2026",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },

  ja: {
    heroEyebrow: "街の頼れるライディング相棒",
    storeButtons: {
      googlePlaySub: "Google Play",
      googlePlayTitle: "で手に入れよう",
      appStoreSub: "App Store",
      appStoreTitle: "からダウンロード",
      comingSoon: "近日公開",
    },
    heroSlides: [
      {
        step: "01 / 03 · みんなで走る",
        title: "すべての道に、物語がある。",
        subtitle:
          "仲間と走り出し、マフラー音を越えてクリアに会話。ワンタップでルートを共有し、集合からカフェ休憩までずっと一緒に。",
      },
      {
        step: "02 / 03 · 見やすい地図と通話",
        title: "走りに集中できるつながり。",
        subtitle:
          "風切り音や排気音に負けないグループ通話と、走行中でも見やすいナビ。難しい設定はいりません。",
      },
      {
        step: "03 / 03 · ガレージと仲間",
        title: "愛車と仲間がひとつに。",
        subtitle:
          "オイル交換の記録や週末ツーリングの3Dリプレイ、地元のバイククラブ探しまでこれひとつで。",
      },
    ],
    heroCtaPrimary: "コックピットを開く",
    heroCtaSecondary: "リーダーボード",
    pillars: [
      {
        number: "01",
        title: "みんなで走る",
        body: "数秒でグループライドを開始し、経由地を仲間と共有。出発からカフェ休憩までクリアな通話でつながります。",
      },
      {
        number: "02",
        title: "ナビゲーション",
        body: "バイクのために作られた見やすい画面。休憩で一時停止しても、走行距離やログが分断されることはありません。",
      },
      {
        number: "03",
        title: "コミュニティ",
        body: "地元のバイククラブに参加し、距離ランキングを楽しみ、REVV.BACKPACKで自分らしくプロフィールを彩ろう。",
      },
    ],
    garageTag: "デジタルガレージ",
    garageTitle: "すべての愛車をベストコンディションに。",
    garageBody:
      "整備メモをひとつにまとめて管理。オイル交換、ブレーキパッド、チェーンやタイヤの交換時期を走行距離に合わせてやさしくお知らせします。",
    garageCta: "ガレージを開く",
    navTag: "二輪専用ナビ",
    navTitle: "走っても見やすく、グローブのまま操作しやすい。",
    navBody:
      "昼も夜も見やすいマップ、シンプルなグループ休憩機能。カフェで一息ついても、ひとつのきれいな記録として残ります。",
    showcaseEyebrow: "アプリをのぞく",
    showcaseTitle: "コックピットを間近で。",
    showcaseSubtitle:
      "REVVモバイルアプリのプレビューです。5つのタブをタップして、ナビ・通話・クラブ・チャット・ガレージの連携をご覧ください。",
    tapBadgeHint: "バッジをタップして詳細を見る",
    tapAnywhereToClose: "画面をタップして閉じる",
    achievedOnPrefix: "獲得日",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "フィード",
        eyebrow: "01 · ライダーフィード",
        title: "天気・3Dリプレイ・仲間の投稿。",
        summary:
          "出発前に天気を確認し、3Dリプレイを楽しんだり、フレンドや公開フィードを気軽に切り替えられます。",
        highlights: [
          "走る前に降水確率と天気をひと目でチェック",
          "3Dリプレイ・ガレージ・REVV.BACKPACKへすぐ移動",
          "フレンドと公開タイムラインを簡単切り替え",
        ],
        tryHint: "スマホ内の天気チップやフィード切り替えをタップしてみてください。",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "コミュニティ",
        eyebrow: "02 · クラブ＆イベント",
        title: "走りの仲間と週末をもっと楽しく。",
        summary:
          "バイククラブを探したり、週末ツーリングに参加表明したり、距離ランキングで仲間と競い合えます。",
        highlights: [
          "公開クラブへワンタップ参加、限定クラブへの参加申請",
          "クラブチャット、イベント管理、メンバーロール",
          "走行距離とライド数を楽しむリーダーボード",
        ],
        tryHint: "スマホ内のフレンド・クラブ・ランキングタブを切り替えてみてください。",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "ナビ",
        eyebrow: "03 · ナビ＆フリーローム",
        title: "バイク用GPS・スピードメーター・通話。",
        summary:
          "地図上で目的地を選んだり、ロードキャプテンとして隊列をリードしたり、フリーロームで近くの仲間を見つけられます。",
        highlights: [
          "休憩しても走行ログが分断されない一時停止・再開機能",
          "風切り音や排気音を抑えるクリアなグループ通話",
          "カスタムメーター、周辺レーダー、ステルスモード",
        ],
        tryHint: "ルートナビとフリーロームの切り替えやレーダーをお試しください。",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "チャット",
        eyebrow: "04 · ダイレクト＆クラブチャット",
        title: "アプリを切り替えずに待ち合わせ。",
        summary:
          "1対1のメッセージとクラブチャンネルをすっきり整理し、メッセージを受け取る相手も自由に設定できます。",
        highlights: [
          "ダイレクトメッセージとクラブチャンネルを明確に分離",
          "メッセージやコメントのシンプルなプライバシー設定",
          "出発直前の集合連絡もスムーズ",
        ],
        tryHint: "スマホ内のチャット行をタップして会話をプレビューできます。",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "プロフィール",
        eyebrow: "05 · プロフィール＆REVV.BACKPACK",
        title: "走行記録・バッジ・デジタルガレージ。",
        summary:
          "獲得したバッジを飾り、REVV.BACKPACKから見た目をカスタマイズし、愛車の整備メモをいつでも確認できます。",
        highlights: [
          "フレーム・バッジ・メータースキンをまとめたREVV.BACKPACK",
          "バッジをタップして獲得ストーリーを表示",
          "走行距離やオイル交換リマインダー付きガレージ",
        ],
        tryHint: "スマホ内のバッジをタップしてみてください！",
      },
    },
    capabilitiesEyebrow: "REVVでできること",
    capabilitiesTitle: "ソロでも、60人のマスツーでも。走る人のために。",
    capabilitiesSubtitle:
      "グローブをつけた手、強い日差し、排気音、突然の雨など、リアルなバイク環境に合わせて作られています。",
    capabilities: [
      {
        key: "intercom",
        badge: "クリア通話",
        title: "排気音の中でもはっきり聞こえる",
        body: "ノイズ軽減機能で風切り音やエンジン音を抑え、インカムでもスマホでも仲間とクリアに話せます。",
      },
      {
        key: "navigation",
        badge: "グループ走行",
        title: "はぐれず、いつでも休憩OK",
        body: "ルートを全員と共有し、はぐれた仲間を確認。カフェ休憩で一時停止しても記録はひとつにまとまります。",
      },
      {
        key: "replay",
        badge: "3Dリプレイ",
        title: "走った道を3Dでふり返る",
        body: "完走したルートをなめらかな3Dマップとシェア用ストーリーカードに変換します。",
      },
      {
        key: "radar",
        badge: "フリーローム",
        title: "近くの仲間を見つける・隠す",
        body: "2〜5km圏内の仲間を見つけたり、ひとりで静かに走りたい時はステルスモードで位置を隠せます。",
      },
      {
        key: "garage",
        badge: "デジタルガレージ",
        title: "オイル交換を忘れない",
        body: "整備記録やタイヤ・パーツ管理を走行距離と連動してお知らせします。",
      },
      {
        key: "community",
        badge: "クラブ＆バッジ",
        title: "クラブ・週末イベント・バッジ",
        body: "地元のクラブに参加し、週末ライドを楽しみ、アチーブメントを集めましょう。",
      },
    ],
    securityEyebrow: "プライバシーと安心",
    securityTitle: "あなたの走り、声、データはあなたのもの。",
    securitySubtitle:
      "REVVで共有する情報はすべて暗号化で守られています。位置情報や個人データを販売することは決してなく、公開範囲はいつでも自分で決められます。",
    securityBadges: [
      "通信・保存を暗号化",
      "プライベート通話ルーム",
      "データ販売ゼロ",
      "いつでも削除可能",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "暗号化保護",
        title: "最初から最後まで安全に保護",
        body: "ログイン、メッセージ、走行ログはすべて暗号化された通信でやり取りされ、安全に保管されます。",
      },
      {
        key: "voice",
        badge: "録音なし",
        title: "通話はルーム内だけ",
        body: "グループ通話は参加中のルーム内のみでリアルタイムに流れ、サーバーに録音・保存されることはありません。",
      },
      {
        key: "compliance",
        badge: "自分で管理",
        title: "シンプルなプライバシー設定",
        body: "ステルスモードで位置を隠したり、ランキング非表示にしたり、設定からいつでもアカウントを削除できます。",
      },
      {
        key: "iso27001",
        badge: "クリーン履歴",
        title: "余計な追跡なし",
        body: "0.3km未満の誤記録は自動整理され、変更した古いプロフィール画像もきれいに削除されます。",
      },
    ],
    securityCta: "詳しく見る",
    newsEyebrow: "バイクストーリー",
    newsTitle: "ガレージデスクからの最新ノート。",
    newsBody: "メンテナンスのコツ、安全運転、リアルなツーリング体験記をライダー目線でお届けします。",
    newsCta: "記事を読む",
    ctaTitle: "走り出す準備はできた？",
    ctaBody: "ライダーIDを取得して仲間に加わろう。パスワード不要で、すぐに公道へ。",
    ctaSignIn: "サインイン",
    ctaLeaderboard: "リーダーボードを見る",
    phoneUi: {
      weatherCity: "北ジャカルタ",
      weatherCond: "晴れ・暖かい",
      weatherFeelsLike: "体感 31°C",
      weatherRainRisk: "降水 10%",
      weatherWind: "北風 9 km/h",
      feedRelevant: "おすすめ",
      feedRecent: "最新",
      feedTripBar: "プンチャック峠 · 64.2 km",
      feedNotFriend: "未フォロー",
      feedAdd: "+ 追加",
      feedRequested: "申請済み",
      feedPost1Caption: "サンモリ集合前の朝練。山頂まで快晴！",
      feedPost2Caption: "海岸ループでタイヤの皮むき完了。日曜ツーリング準備OK。",
      commTitle: "コミュニティ",
      commFriends: "フレンド",
      commClubs: "クラブ＆イベント",
      commLeaderboard: "ランキング",
      commSearch: "クラブ・ライダー・イベント検索...",
      commJoined: "参加中",
      commJoin: "クラブ参加",
      commJoinedToast: "Jakarta Night Riders に参加しました！",
      navSearchHint: "どこへ行く？カフェ・サーキット...",
      navHome: "自宅",
      navOffice: "職場",
      navRideSession: "ライド中 · 4人",
      navStart: "開始",
      navVoiceLive: "通話中 · クリア音声",
      navFreeRoamSpeed: "KM/H",
      navLeanAngle: "最大バンク",
      navRadarOn: "レーダーON · 2 KM",
      navRadarOff: "GPSレーダー共有",
      navNearbyCount: "近くに3人のライダー",
      chatTitle: "チャット",
      chatDirect: "ダイレクト",
      chatClubs: "クラブ",
      chatBack: "戻る",
      chatTypingHint: "@vermillion_zx へメッセージ...",
      profileOverview: "ライダー概要",
      profileTotalDist: "総走行距離",
      profileTopSpeed: "総ライド数",
      profilePrimaryBike: "メインバイク",
      profileAchievements: "実績",
      profileBadgeShowcase: "バッジショーケース",
      profileBackpack: "REVV.BACKPACK",
      profileGarage: "デジタルガレージ",
      profileNextService: "オイル交換まであと 420 km",
      profilePrimaryTag: "メイン",
      profileSecondaryTag: "ガレージ",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBTパイオニア",
        description: "初期クローズドベータでナビ・通話・走行ログをテストした先駆ライダーに贈られます。",
        achievedDate: "2026年10月12日",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "パトロンスパーク",
        description: "REVVの開発とコミュニティを支えるライダーに贈られる特別なエンブレムです。",
        achievedDate: "2026年11月4日",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "ロードキャプテン",
        description: "グループツーリングを出発からゴールまで同期ルートと通話で先導しました。",
        achievedDate: "2026年11月19日",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "アペックスカーバー",
        description: "ワインディングを走り切り、3Dリプレイに美しい軌跡を残しました。",
        achievedDate: "2026年11月28日",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },

  de: {
    heroEyebrow: "Dein freundlicher Begleiter für jede Ausfahrt",
    storeButtons: {
      googlePlaySub: "Jetzt bei",
      googlePlayTitle: "Google Play",
      appStoreSub: "Laden im",
      appStoreTitle: "App Store",
      comingSoon: "Demnächst",
    },
    heroSlides: [
      {
        step: "01 / 03 · Zusammen fahren",
        title: "Jede Straße hat ihre Geschichte.",
        subtitle:
          "Roll mit Freunden los, sprich klar trotz lautem Auspuff, teile Routen mit einem Tipp und haltet die ganze Gruppe bis zum Kaffeestopp zusammen.",
      },
      {
        step: "02 / 03 · Klare Karte & Sprache",
        title: "Immer verbunden auf zwei Rädern.",
        subtitle:
          "Leicht lesbare Navigation und klarer Gruppenfunk für Wind, Regen und Helm-Headsets — ganz ohne kompliziertes Einrichten.",
      },
      {
        step: "03 / 03 · Garage & Crew",
        title: "Ein Zuhause für deine Bikes und Crew.",
        subtitle:
          "Behalte Ölwechsel im Blick, erlebe Wochenendtouren als 3D-Replay und finde Motorradclubs in deiner Nähe.",
      },
    ],
    heroCtaPrimary: "Cockpit öffnen",
    heroCtaSecondary: "Bestenliste",
    pillars: [
      {
        number: "01",
        title: "Zusammen fahren",
        body: "Starte in Sekunden eine Gruppenfahrt, teile Stopps mit Freunden und bleib auf einem klaren Sprachkanal vom Start bis zum Café.",
      },
      {
        number: "02",
        title: "Navigieren",
        body: "Ein ruhiges Cockpit für echte Straßen. Mach eine Kaffeepause und fahr einfach weiter, ohne dass deine Tour geteilt wird.",
      },
      {
        number: "03",
        title: "Dazugehören",
        body: "Triff lokale Clubs, plane Sonntagsrunden, klettere in der Distanz-Bestenliste und gestalte dein Profil mit REVV.BACKPACK.",
      },
    ],
    garageTag: "Digitale Garage & Pflege",
    garageTitle: "Kümmer dich bestens um jedes Bike.",
    garageBody:
      "Alle Wartungsnotizen an einem sauberen Ort. Verfolge Ölwechsel, Bremsbeläge, Kette und Reifen — mit rechtzeitigen Erinnerungen vor der nächsten Tour.",
    garageCta: "Garage öffnen",
    navTag: "Zweirad-Navigation",
    navTitle: "Klar auf der Straße, leicht mit Handschuhen.",
    navBody:
      "Übersichtliche Karten für Tag und Nacht, einfache Gruppenstopps und Pausenfunktion, die deine gesamte Tour in einem Protokoll hält.",
    showcaseEyebrow: "Blick in die App",
    showcaseTitle: "Das Cockpit aus der Nähe.",
    showcaseSubtitle:
      "Entdecke die REVV Mobile-App in der Vorschau. Klicke durch alle fünf Tabs und sieh, wie Navigation, Sprachfunk, Clubs, Chat und Garage zusammenspielen.",
    tapBadgeHint: "Tippe auf ein Abzeichen für Details",
    tapAnywhereToClose: "Zum Schließen beliebig tippen",
    achievedOnPrefix: "Verdient am",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Feed",
        eyebrow: "01 · Fahrer-Feed",
        title: "Wetter, 3D-Replays & Crew-Momente.",
        summary:
          "Prüfe das Fahrwetter vor dem Helmaufsetzen, schau 3D-Tour-Replays und wechsle leicht zwischen Freunden und öffentlichen Beiträgen.",
        highlights: [
          "Lokales Fahrwetter mit Regenrisiko auf einen Blick",
          "Schnellzugriff auf 3D-Replay, Garage & REVV.BACKPACK",
          "Einfacher Wechsel zwischen Freunde- und Öffentlichem Feed",
        ],
        tryHint: "Tippe im Handy auf die Wetterkarte oder wechsle den Feed.",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Community",
        eyebrow: "02 · Clubs & Events",
        title: "Finde deine Crew für jedes Wochenende.",
        summary:
          "Entdecke Motorradclubs, melde dich zu Wochenendfahrten an und verfolge die Top-Fahrer nach Distanz.",
        highlights: [
          "Öffentliche Clubs mit einem Tipp betreten",
          "Club-Chaträume, Events und eigene Rollen",
          "Freundliche Bestenliste für Distanz & Touren",
        ],
        tryHint: "Wechsle im Handy zwischen Freunden, Clubs und Bestenliste.",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigieren",
        eyebrow: "03 · Navigation & Free Roam",
        title: "Motorrad-Navi, Tacho & Sprachfunk.",
        summary:
          "Wähle Stopps auf der Karte, führe eine Gruppe als Road Captain oder nutze Free Roam mit individuellem Tacho.",
        highlights: [
          "Kaffeepausen einlegen ohne das Tour-Protokoll zu teilen",
          "Klarer Gruppenfunk ohne störenden Wind- oder Auspufflärm",
          "Tacho-Skins, Fahrer-Radar & Stealth-Modus",
        ],
        tryHint: "Wechsle zwischen Routen-Navi und Free Roam oder tippe auf Radar.",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Chat",
        eyebrow: "04 · Direktnachrichten & Clubs",
        title: "Treffpunkte absprechen ohne App-Wechsel.",
        summary:
          "Halte Einzelchats und Clubkanäle sauber getrennt und bestimme selbst, wer dir schreiben darf.",
        highlights: [
          "Klare Trennung zwischen Direktnachrichten und Clubkanälen",
          "Einfache Privatsphäre-Regeln für Nachrichten & Kommentare",
          "Schnelle Absprachen direkt vor der Abfahrt",
        ],
        tryHint: "Tippe auf einen Chat im Handy, um eine Vorschau zu sehen.",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profil",
        eyebrow: "05 · Profil & REVV.BACKPACK",
        title: "Deine Touren, Abzeichen & Garage.",
        summary:
          "Zeige verdiente Abzeichen, passe deinen Look über REVV.BACKPACK an und behalte Kilometerstand sowie Wartung im Blick.",
        highlights: [
          "REVV.BACKPACK für Rahmen, Abzeichen & Tacho-Skins",
          "Tippe auf ein Abzeichen, um seine Geschichte zu sehen",
          "Digitale Garage mit Kilometerstand & Service-Erinnerungen",
        ],
        tryHint: "Tippe im Handy auf ein beliebiges Abzeichen!",
      },
    },
    capabilitiesEyebrow: "Was REVV kann",
    capabilitiesTitle: "Vom Sattel aus gedacht — ob allein oder mit 60 Freunden.",
    capabilitiesSubtitle:
      "Gemacht für echte Fahrtage: Handschuhe, helle Sonne, laute Auspuffe und plötzlicher Regen.",
    capabilities: [
      {
        key: "intercom",
        badge: "Klare Stimme",
        title: "Klar sprechen trotz lautem Auspuff",
        body: "Intelligente Geräuschunterdrückung hält Wind und Auspufflärm fern, damit deine Crew am Headset oder Handy klar bleibt.",
      },
      {
        key: "navigation",
        badge: "Gruppenfahrt",
        title: "Zusammen bleiben, jederzeit pausieren",
        body: "Teile Stopps mit allen, sieh wenn jemand zurückfällt und pausiere am Café ohne zerrissene Tour-Logs.",
      },
      {
        key: "replay",
        badge: "3D-Replay",
        title: "Jede Tour in 3D neu erleben",
        body: "Verwandle jede Fahrt in einen flüssigen 3D-Kartenflug samt Story-Karte zum Teilen.",
      },
      {
        key: "radar",
        badge: "Free Roam",
        title: "Fahrer in der Nähe oder inkognito",
        body: "Sieh Freunde im Umkreis von 2–5 km oder aktiviere den Stealth-Modus, wenn du lieber allein unterwegs bist.",
      },
      {
        key: "garage",
        badge: "Digitale Garage",
        title: "Keinen Ölwechsel mehr verpassen",
        body: "Verfolge Wartung, Reifen und Umbauten mit Erinnerungen passend zu deinen gefahrenen Kilometern.",
      },
      {
        key: "community",
        badge: "Clubs & Events",
        title: "Clubs, Sonntagsrunden & Abzeichen",
        body: "Tritt lokalen Clubs bei, plane Ausfahrten, sammle Erfolge und gestalte dein Cockpit individuell.",
      },
    ],
    securityEyebrow: "Privatsphäre & Vertrauen",
    securityTitle: "Deine Fahrten, deine Stimme und deine Daten bleiben dein.",
    securitySubtitle:
      "Alles, was du in REVV teilst, ist verschlüsselt und geschützt. Wir verkaufen niemals deinen Standort oder deine Daten — du entscheidest, was sichtbar ist.",
    securityBadges: [
      "Ende-zu-Ende verschlüsselt",
      "Private Sprachräume",
      "Kein Datenverkauf",
      "Jederzeit löschbar",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Sicher geschützt",
        title: "Sicher übertragen & gespeichert",
        body: "Anmeldung, Nachrichten und Tour-Logs laufen über verschlüsselte Verbindungen und bleiben sicher geschützt.",
      },
      {
        key: "voice",
        badge: "Nur Live",
        title: "Sprachfunk bleibt im Raum",
        body: "Gruppengespräche werden nur live im aktiven Raum übertragen und niemals aufgezeichnet oder gespeichert.",
      },
      {
        key: "compliance",
        badge: "Deine Wahl",
        title: "Einfache Privatsphäre-Regeln",
        body: "Verberge deinen Standort im Stealth-Modus, blende dich aus Rankings aus oder lösche dein Konto jederzeit in den Einstellungen.",
      },
      {
        key: "iso27001",
        badge: "Saubere Historie",
        title: "Kein unnötiges Tracking",
        body: "Versehentliche Kurzstrecken unter 0,3 km werden automatisch bereinigt und ersetzte Profilbilder gelöscht.",
      },
    ],
    securityCta: "Mehr erfahren",
    newsEyebrow: "Motorrad-Geschichten",
    newsTitle: "Frisches aus der Garagen-Redaktion.",
    newsBody: "Pflegetipps, Fahrsicherheit und echte Tourenberichte — von Fahrern für Fahrer.",
    newsCta: "Berichte lesen",
    ctaTitle: "Bereit zum Losrollen?",
    ctaBody: "Sichere dir deine Fahrer-ID und komm in die Community. Ohne Passwort, freundlich und bereit für die Straße.",
    ctaSignIn: "Anmelden",
    ctaLeaderboard: "Bestenliste ansehen",
    phoneUi: {
      weatherCity: "Nord-Jakarta",
      weatherCond: "Klar & warm",
      weatherFeelsLike: "Gefühlt 31°C",
      weatherRainRisk: "Regen 10%",
      weatherWind: "9 km/h N",
      feedRelevant: "Relevant",
      feedRecent: "Aktuell",
      feedTripBar: "Sunmori Puncak Pass · 64,2 km",
      feedNotFriend: "Kein Freund",
      feedAdd: "+ Hinzufügen",
      feedRequested: "Gesendet",
      feedPost1Caption: "Frühes Aufwärmen mit AO TENSHI vor dem Sunmori-Treffen. Klarer Himmel bis ganz nach oben!",
      feedPost2Caption: "Frische Reifen auf der Küstenrunde eingefahren. Bereit für die Sonntags-Ausfahrt.",
      commTitle: "COMMUNITY",
      commFriends: "FREUNDE",
      commClubs: "CLUBS & EVENTS",
      commLeaderboard: "BESTENLISTE",
      commSearch: "Clubs, Fahrer, Events suchen...",
      commJoined: "MITGLIED · Beigetreten",
      commJoin: "BEITRETEN",
      commJoinedToast: "Jakarta Night Riders beigetreten!",
      navSearchHint: "Wohin? Café, Strecke oder Stadt...",
      navHome: "Zuhause",
      navOffice: "Büro",
      navRideSession: "GRUPPENFAHRT · 4",
      navStart: "START",
      navVoiceLive: "Sprachfunk aktiv · Klarer Ton",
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
      profileTopSpeed: "Fahrten gesamt",
      profilePrimaryBike: "Haupt-Bike",
      profileAchievements: "Erfolge",
      profileBadgeShowcase: "ABZEICHEN",
      profileBackpack: "REVV.BACKPACK",
      profileGarage: "DIGITALE GARAGE",
      profileNextService: "Ölwechsel in 420 km",
      profilePrimaryTag: "HAUPT",
      profileSecondaryTag: "GARAGE",
    },
    badges: [
      {
        code: "cbt_founder",
        title: "CBT-Pionier",
        description: "Für frühe Closed-Beta-Fahrer, die Navigation, Sprachfunk und Tour-Logs von Tag eins an getestet haben.",
        achievedDate: "12. Okt 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description: "Besonderes Emblem für Fahrer, die die Entwicklung und Community von REVV unterstützen.",
        achievedDate: "04. Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description: "Hat Gruppenfahrten vom Start bis zum Ziel mit synchronisierten Stopps und Sprachfunk angeführt.",
        achievedDate: "19. Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description: "Bergstrecken gemeistert und sauber im 3D-Replay festgehalten.",
        achievedDate: "28. Nov 2026",
        kind: "image",
        imageSrc: "/badges/special_knee_down.webp",
      },
    ],
  },
};
