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
          "Easy-to-read navigation and crisp group voice made for wind, rain, and helmet headsets — just hop on and go.",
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
    navTitle: "Built for two wheels, ready for every turn.",
    navBody:
      "Maps you can read at a glance, easy group stops, and pause-and-resume breaks that keep your whole ride together in one clean log.",
    showcaseEyebrow: "Inside the app",
    showcaseTitle: "The cockpit, up close.",
    showcaseSubtitle:
      "Take a quick tour of the REVV app — from checking the weather and rolling out with your squad to custom speedometers and your rider profile.",
    tapBadgeHint: "Tap any screen to explore",
    tapAnywhereToClose: "Tap anywhere to close",
    achievedOnPrefix: "Earned on",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Home",
        eyebrow: "01 · Home & Rider Feed",
        title: "Weather, shortcuts & crew moments.",
        summary:
          "Check the local forecast before grabbing your helmet, jump straight into 3D replays or your garage, and scroll through rides from your friends.",
        highlights: [
          "Live local weather & rain check right at the top",
          "One-tap shortcuts to REVV.PLAY, REVV.STORY, Garage & Shop",
          "Switch easily between Friends, Clubs, and Explore",
        ],
        tryHint: "",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Squad Voice",
        eyebrow: "02 · Trip Session & Squad Alerts",
        title: "See who's in voice & keep the pack tight.",
        summary:
          "Know at a glance who's talking in your group ride, see who's nearby, and get a friendly heads-up if someone falls behind.",
        highlights: [
          "Live voice lobby showing everyone riding with you",
          "Automatic Squad Gap Alerts when a friend drops back",
          "Live pins on the map so nobody gets left behind",
        ],
        tryHint: "",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigate",
        eyebrow: "03 · Turn-by-Turn & Route Planner",
        title: "Big directions & multi-stop convoys.",
        summary:
          "Plan multi-stop coffee runs in seconds, follow clear turn-by-turn prompts, and chat with your squad right from the map.",
        highlights: [
          "Big, easy-to-read turns, ETA, and remaining distance",
          "Multi-stop route planner with Saved Places & Ride Logs",
          "Road Captain controls to start, pause, or wrap up together",
        ],
        tryHint: "",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Free Roam",
        eyebrow: "04 · Free Roam Cockpit",
        title: "Custom speedometer, lean angle & mini map.",
        summary:
          "Just riding without a fixed destination? Flip on Free Roam for a custom dial, live lean angle, and a compact map right below.",
        highlights: [
          "Custom speedometer skins, needles, and fonts",
          "Live lean-angle gauge with one-tap calibration",
          "Distance, elapsed time, accel, and pace at a glance",
        ],
        tryHint: "",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profile",
        eyebrow: "05 · Rider Profile & Badges",
        title: "Your riding story, frames & badges.",
        summary:
          "Show off your total kilometers, favorite badges, and animated profile frames — all synced across mobile and web.",
        highlights: [
          "Animated avatar frames & verified rider badge",
          "Featured badge showcase & total ride stats",
          "Your Digital Garage & REVV.BACKPACK right inside",
        ],
        tryHint: "",
      },
    },
    capabilitiesEyebrow: "What REVV can do",
    capabilitiesTitle: "Built from the saddle up — whether you ride solo or with 60 friends.",
    capabilitiesSubtitle:
      "Made for real riding days: bright sun, loud pipes, twisty roads, and sudden rain.",
    capabilities: [
      {
        key: "intercom",
        badge: "Clear Voice",
        title: "Talk clearly past loud exhausts",
        body: "Smart noise filtering keeps wind and pipe rumble out so your crew sounds clear on Bluetooth headsets or your phone.",
      },
      {
        key: "navigation",
        badge: "Group Rides",
        title: "Stay together, pause anytime",
        body: "Share stops with the whole squad, get a nudge if someone falls behind, and pause for coffee without breaking your ride log.",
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
        body: "Spot friends riding nearby, or flip on Stealth Mode whenever you want a quiet solo ride.",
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
      "Everything you share in REVV stays protected. We never sell your location or personal info, and you're always in charge of who sees what.",
    securityBadges: [
      "Private by Default",
      "Voice Never Recorded",
      "Zero Data Selling",
      "Delete Anytime",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Locked Tight",
        title: "Safe from start to finish",
        body: "Your sign-in, chats, and ride logs stay private and protected every time you open the app.",
      },
      {
        key: "voice",
        badge: "Live Only",
        title: "Voice chat stays in the moment",
        body: "Group voice only plays live for the riders in your room — nothing is ever recorded or saved.",
      },
      {
        key: "compliance",
        badge: "You Decide",
        title: "Simple privacy controls",
        body: "Go invisible with Stealth Mode, hide your profile from public rankings, or delete your account anytime in Settings.",
      },
      {
        key: "iso27001",
        badge: "Tidy & Clean",
        title: "No clutter, no creepiness",
        body: "Accidental pocket taps don't clog your logbook, and old photos you swap out are cleanly removed.",
      },
    ],
    securityCta: "See more",
    newsEyebrow: "Motorcycle stories",
    newsTitle: "Fresh notes from the garage desk.",
    newsBody:
      "Bike care tips, road safety, and real riding stories — written by riders, for riders.",
    newsCta: "Read stories",
    ctaTitle: "Ready to roll?",
    ctaBody:
      "Claim your rider ID and join the neighborhood. Passwordless, friendly, and built for the open road.",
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
      feedPost1Caption:
        "Early morning warm-up with AO TENSHI before Sunmori meetup. Clear skies all the way up!",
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
        title: "Pioneer Rider",
        description:
          "Awarded to early riders who road-tested REVV navigation, voice chat, and ride logs from day one.",
        achievedDate: "12 Oct 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description:
          "Special prestige emblem celebrating riders who support REVV development and community.",
        achievedDate: "04 Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description:
          "Led multi-rider group rides from start to finish with synced stops and live squad voice chat.",
        achievedDate: "19 Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description:
          "Completed mountain canyon rides with smooth cornering logged in your trip replay.",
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
    navTitle: "Dibuat khusus buat motor, enak dilihat di setiap tikungan.",
    navBody:
      "Peta yang jelas sekilas pandang, pengaturan rombongan yang simpel, serta tombol jeda saat istirahat agar perjalanan tetap tercatat utuh.",
    showcaseEyebrow: "Intip isi aplikasi",
    showcaseTitle: "Tampilan cockpit lebih dekat.",
    showcaseSubtitle:
      "Lihat langsung tampilan aplikasi REVV — mulai dari cek cuaca sebelum berangkat, obrolan suara bareng rombongan, sampai speedometer custom dan profil rider kamu.",
    tapBadgeHint: "Ketuk layar untuk melihat",
    tapAnywhereToClose: "Ketuk di mana saja untuk tutup",
    achievedOnPrefix: "Diraih pada",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Beranda",
        eyebrow: "01 · Beranda & Feed Rider",
        title: "Info cuaca, shortcut & cerita teman.",
        summary:
          "Cek cuaca sebelum pakai helm, langsung masuk ke replay 3D atau garasi, dan lihat momen riding dari teman-temanmu.",
        highlights: [
          "Kartu cuaca & peluang hujan langsung di halaman depan",
          "Jalan pintas ke REVV.PLAY, REVV.STORY, Garasi & Shop",
          "Pilih feed Teman, Klub, atau Jelajah dengan mudah",
        ],
        tryHint: "",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Suara Grup",
        eyebrow: "02 · Sesi Riding & Info Rombongan",
        title: "Pantau rombongan & ngobrol tanpa putus.",
        summary:
          "Lihat siapa saja yang lagi ngobrol di grup, cek posisi teman di peta, dan dapatkan peringatan kalau ada yang tertinggal jauh.",
        highlights: [
          "Ruang suara grup yang menampilkan semua peserta riding",
          "Peringatan otomatis kalau ada teman tertinggal di belakang",
          "Pin posisi teman langsung di peta biar rombongan tetap rapi",
        ],
        tryHint: "",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigasi",
        eyebrow: "03 · Navigasi & Rencana Rute",
        title: "Petunjuk arah jelas & multi-titik henti.",
        summary:
          "Susun rute ngopi multi-titik dalam hitungan detik, ikuti arah belokan yang besar dan jelas, sambil tetap terhubung di suara grup.",
        highlights: [
          "Penunjuk belokan besar, estimasi tiba & sisa jarak",
          "Perencana rute multi-titik dengan Tempat Tersimpan & Riwayat",
          "Kontrol Road Captain untuk mulai, jeda, dan selesai bareng",
        ],
        tryHint: "",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Free Roam",
        eyebrow: "04 · Cockpit Free Roam",
        title: "Speedometer custom, lean angle & peta mini.",
        summary:
          "Lagi pengen jalan santai tanpa tujuan tetap? Nyalakan Free Roam dengan dial speedometer keren, sudut miring, dan peta mini di bawahnya.",
        highlights: [
          "Pilihan skin speedometer, jarum, dan font sesukamu",
          "Indikator sudut kemiringan motor dengan kalibrasi sekali tap",
          "Jarak, waktu jalan, akselerasi & pace dalam satu layar",
        ],
        tryHint: "",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profil",
        eyebrow: "05 · Profil Rider & Badge",
        title: "Jejak perjalanan, frame & koleksi badge.",
        summary:
          "Pajang total kilometer, badge favorit, dan frame animasi keren yang otomatis sinkron antara aplikasi dan web.",
        highlights: [
          "Frame avatar animasi & tanda rider terverifikasi",
          "Etalase badge unggulan & ringkasan total riding",
          "Garasi Digital & REVV.BACKPACK langsung dari profil",
        ],
        tryHint: "",
      },
    },
    capabilitiesEyebrow: "Fitur REVV",
    capabilitiesTitle: "Dibuat dari atas sadel — entah riding sendiri atau bareng 60 teman.",
    capabilitiesSubtitle:
      "Dirancang untuk jalanan nyata: terik matahari, knalpot ngebas, tikungan seru, sampai hujan mendadak.",
    capabilities: [
      {
        key: "intercom",
        badge: "Suara Jernih",
        title: "Ngobrol jelas walau knalpot keras",
        body: "Peredam bising pintar menyaring suara angin dan knalpot supaya suara teman tetap jernih di intercom atau HP.",
      },
      {
        key: "navigation",
        badge: "Rombongan",
        title: "Tetap kompak, bebas jeda kapan saja",
        body: "Bagikan rute ke semua teman, dapat notif kalau ada yang tertinggal, dan jeda saat ngopi tanpa memotong catatan perjalanan.",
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
        body: "Temukan teman yang sedang riding di dekatmu, atau aktifkan Stealth Mode saat ingin riding santai sendirian.",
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
      "Semua yang kamu bagikan di REVV selalu dijaga keamanannya. Kami tidak pernah menjual data lokasi atau pribadimu, dan kamu bebas mengatur apa yang terlihat.",
    securityBadges: [
      "Aman dari Awal",
      "Suara Tidak Direkam",
      "Tidak Jual Data",
      "Hapus Kapan Saja",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Terjaga Rapat",
        title: "Aman dari awal sampai akhir",
        body: "Login, obrolan, dan catatan perjalananmu selalu terlindungi setiap kali kamu membuka aplikasi.",
      },
      {
        key: "voice",
        badge: "Live Saja",
        title: "Obrolan suara tidak direkam",
        body: "Suara grup hanya terdengar langsung saat riding berlangsung dan tidak pernah disimpan.",
      },
      {
        key: "compliance",
        badge: "Kendali Penuh",
        title: "Pengaturan privasi sederhana",
        body: "Sembunyikan lokasi lewat Stealth Mode, sembunyikan peringkatmu, atau hapus akunmu kapan saja dari Pengaturan.",
      },
      {
        key: "iso27001",
        badge: "Rapi & Bersih",
        title: "Tanpa riwayat mengganggu",
        body: "Salah pencet sebentar di saku tidak bikin catatan berantakan, dan foto lama yang kamu ganti langsung dibersihkan.",
      },
    ],
    securityCta: "Lihat selengkapnya",
    newsEyebrow: "Cerita roda dua",
    newsTitle: "Catatan terbaru dari meja garasi.",
    newsBody:
      "Tips rawat motor, keselamatan berkendara, dan kisah perjalanan nyata — ditulis oleh rider untuk rider.",
    newsCta: "Baca cerita",
    ctaTitle: "Siap gas?",
    ctaBody:
      "Klaim ID rider-mu dan gabung bersama komunitas. Tanpa ribet, ramah, dan siap menemani setiap kilometer.",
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
      feedPost1Caption:
        "Pemanasan pagi bareng AO TENSHI sebelum kumpul Sunmori. Langit cerah sampai puncak!",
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
        title: "Perintis REVV",
        description:
          "Diberikan kepada rider awal yang ikut menguji navigasi, suara grup, dan catatan trip REVV sejak hari pertama.",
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
        description:
          "Memimpin perjalanan rombongan dari awal hingga finis dengan rute tersinkron dan suara grup aktif.",
        achievedDate: "19 Nov 2026",
        kind: "image",
        imageSrc: "/badges/emblem_road_captain.webp",
      },
      {
        code: "knee_down",
        title: "Apex Carver",
        description:
          "Menyelesaikan rute tikungan pegunungan dan terekam rapi di replay perjalananmu.",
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
    navTitle: "バイクのためのナビ、どのコーナーも迷わない。",
    navBody:
      "走っていてもパッと見やすい地図、シンプルな休憩機能。カフェで一息ついても、ひとつのきれいな記録として残ります。",
    showcaseEyebrow: "アプリをのぞく",
    showcaseTitle: "コックピットを間近で。",
    showcaseSubtitle:
      "REVVアプリのリアルな画面をチェック。天気の確認やグループ通話から、カスタムメーターやプロフィールまでひと目でわかります。",
    tapBadgeHint: "タップして画面を見る",
    tapAnywhereToClose: "画面をタップして閉じる",
    achievedOnPrefix: "獲得日",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "ホーム",
        eyebrow: "01 · ホーム＆フィード",
        title: "天気・ショートカット・仲間の投稿。",
        summary:
          "出発前に天気をチェックして、3Dリプレイやガレージへすぐ移動。仲間のライド投稿もまとめて見られます。",
        highlights: [
          "出発前に天気と降水チェックをひと目で確認",
          "REVV.PLAY・REVV.STORY・ガレージ・ショップへすぐアクセス",
          "フレンド・クラブ・探索をかんたん切り替え",
        ],
        tryHint: "",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "グループ通話",
        eyebrow: "02 · グループセッション＆アラート",
        title: "誰が話しているか、どこにいるか一目瞭然。",
        summary:
          "一緒に走っているメンバーの通話状況や現在地をマップで共有。離れてしまった仲間がいればお知らせします。",
        highlights: [
          "参加中のライダーと通話状態がわかるライブ画面",
          "仲間が離れたら知らせてくれる距離アラート",
          "マップ上のライブピンではぐれる心配なし",
        ],
        tryHint: "",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "ナビ",
        eyebrow: "03 · ターンバイターン＆ルート計画",
        title: "大きな案内表示と複数経由地プランナー。",
        summary:
          "カフェや展望台をつないだルートを数秒で作成。走行中は大きな案内とグループ通話を同時に使えます。",
        highlights: [
          "走行中でも見やすい大きな案内と到着予想・残距離",
          "保存した場所や走行履歴から選べるルート作成",
          "ロードキャプテンが開始・休憩をまとめて操作",
        ],
        tryHint: "",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "フリーローム",
        eyebrow: "04 · フリーロームコックピット",
        title: "カスタムメーター・バンク角・ミニマップ。",
        summary:
          "目的地を決めずに走る時はフリーローム。お気に入りのメーターデザインとバンク角ゲージで走りがもっと楽しくなります。",
        highlights: [
          "好みに合わせて変えられるメータースキンと針",
          "ワンタップ補正付きのリアルタイムバンク角ゲージ",
          "距離・経過時間・加減速をひと目で確認",
        ],
        tryHint: "",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "プロフィール",
        eyebrow: "05 · ライダープロフィール＆バッジ",
        title: "走りの実績・フレーム・バッジコレクション。",
        summary:
          "これまでの走行距離やお気に入りのバッジ、アニメーションフレームを飾って自分だけのプロフィールに。",
        highlights: [
          "動くアバターフレームと認証済みバッジ",
          "お気に入りバッジと走行サマリー表示",
          "デジタルガレージやREVV.BACKPACKへすぐ移動",
        ],
        tryHint: "",
      },
    },
    capabilitiesEyebrow: "REVVでできること",
    capabilitiesTitle: "ソロでも、60人のマスツーでも。走る人のために。",
    capabilitiesSubtitle:
      "強い日差し、排気音、ワインディング、突然の雨など、リアルなバイク環境に合わせて作られています。",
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
        body: "ルートを全員と共有し、はぐれた仲間をお知らせ。カフェ休憩で一時停止しても記録はひとつにまとまります。",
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
        body: "近くを走る仲間を見つけたり、ひとりで静かに走りたい時はステルスモードで位置を隠せます。",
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
      "REVVで共有する情報はしっかり保護されます。位置情報や個人データを販売することは決してなく、公開範囲はいつでも自分で決められます。",
    securityBadges: ["しっかり保護", "通話の録音なし", "データ販売ゼロ", "いつでも削除可能"],
    securityPillars: [
      {
        key: "encryption",
        badge: "安心設計",
        title: "最初から最後まで安全に",
        body: "ログインやチャット、走行記録はすべて安全に保護された状態でやり取りされます。",
      },
      {
        key: "voice",
        badge: "ライブのみ",
        title: "通話はルーム内だけ",
        body: "グループ通話は参加中のメンバーだけにリアルタイムで届き、録音・保存されることはありません。",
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
        title: "余計な記録なし",
        body: "ポケットでの誤操作による短い記録は自動で整理され、差し替えた古い画像もきれいに削除されます。",
      },
    ],
    securityCta: "詳しく見る",
    newsEyebrow: "バイクストーリー",
    newsTitle: "ガレージデスクからの最新ノート。",
    newsBody:
      "メンテナンスのコツ、安全運転、リアルなツーリング体験記をライダー目線でお届けします。",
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
        title: "パイオニアライダー",
        description: "初期からナビ・通話・走行ログをテストした先駆ライダーに贈られます。",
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
          "Leicht lesbare Navigation und klarer Gruppenfunk für Wind, Regen und Helm-Headsets — einfach aufsteigen und losfahren.",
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
    navTitle: "Gemacht für zwei Räder, klar in jeder Kurve.",
    navBody:
      "Übersichtliche Karten auf einen Blick, einfache Gruppenstopps und Pausenfunktion, die deine gesamte Tour in einem Protokoll hält.",
    showcaseEyebrow: "Blick in die App",
    showcaseTitle: "Das Cockpit aus der Nähe.",
    showcaseSubtitle:
      "Schau dir die echte REVV-App an — vom Wettercheck vor dem Losfahren über Gruppenfunk bis zum individuellen Tacho und deinem Fahrerprofil.",
    tapBadgeHint: "Tippe auf einen Bildschirm",
    tapAnywhereToClose: "Zum Schließen beliebig tippen",
    achievedOnPrefix: "Verdient am",
    tabs: {
      feed: {
        id: "feed",
        number: "01",
        navLabel: "Start",
        eyebrow: "01 · Startseite & Feed",
        title: "Wetter, Schnellzugriffe & Crew-Momente.",
        summary:
          "Prüfe das Fahrwetter vor dem Helmaufsetzen, spring direkt in 3D-Replays oder deine Garage und schau dir Touren deiner Freunde an.",
        highlights: [
          "Lokales Wetter & Regen-Check direkt oben",
          "Schnellzugriff auf REVV.PLAY, REVV.STORY, Garage & Shop",
          "Einfach zwischen Freunden, Clubs und Entdecken wechseln",
        ],
        tryHint: "",
      },
      community: {
        id: "community",
        number: "02",
        navLabel: "Gruppenfunk",
        eyebrow: "02 · Gruppenfahrt & Abstands-Alerts",
        title: "Sieh wer spricht und halt die Gruppe zusammen.",
        summary:
          "Sieh auf einen Blick, wer im Gruppenfunk aktiv ist, wo deine Freunde fahren und erhalte eine Meldung, wenn jemand zurückfällt.",
        highlights: [
          "Live-Sprachraum mit allen Mitfahrern auf einen Blick",
          "Automatischer Hinweis, wenn ein Freund zurückfällt",
          "Live-Pins auf der Karte, damit niemand verloren geht",
        ],
        tryHint: "",
      },
      navigate: {
        id: "navigate",
        number: "03",
        navLabel: "Navigieren",
        eyebrow: "03 · Navigation & Routenplaner",
        title: "Große Hinweise & Multi-Stopp-Planung.",
        summary:
          "Plane Kaffeestopps in Sekunden, folge klaren Abbiegehinweisen und bleib direkt über die Karte im Sprachfunk verbunden.",
        highlights: [
          "Große, klare Abbiegehinweise, Ankunftszeit & Reststrecke",
          "Multi-Stopp-Planer mit gespeicherten Orten & Fahrtenbuch",
          "Road-Captain-Steuerung zum gemeinsamen Starten & Pausieren",
        ],
        tryHint: "",
      },
      chat: {
        id: "chat",
        number: "04",
        navLabel: "Free Roam",
        eyebrow: "04 · Free-Roam-Cockpit",
        title: "Eigener Tacho, Schräglage & Minikarte.",
        summary:
          "Einfach drauflosfahren ohne festes Ziel? Aktiviere Free Roam mit individuellem Tacho, Schräglagen-Anzeige und kompakter Karte.",
        highlights: [
          "Individuelle Tacho-Skins, Zeiger und Schriftarten",
          "Live-Schräglagenmesser mit Ein-Tipp-Kalibrierung",
          "Distanz, Fahrzeit, Beschleunigung & Tempo auf einen Blick",
        ],
        tryHint: "",
      },
      profile: {
        id: "profile",
        number: "05",
        navLabel: "Profil",
        eyebrow: "05 · Fahrerprofil & Abzeichen",
        title: "Deine Touren, Rahmen & Abzeichen.",
        summary:
          "Zeige deine gefahrenen Kilometer, Lieblingsabzeichen und animierte Profilrahmen — synchron auf Handy und Web.",
        highlights: [
          "Animierte Profilrahmen & verifiziertes Fahrer-Abzeichen",
          "Ausgewählte Abzeichen & Fahrten-Übersicht",
          "Direkter Zugang zu Garage & REVV.BACKPACK",
        ],
        tryHint: "",
      },
    },
    capabilitiesEyebrow: "Was REVV kann",
    capabilitiesTitle: "Vom Sattel aus gedacht — ob allein oder mit 60 Freunden.",
    capabilitiesSubtitle:
      "Gemacht für echte Fahrtage: helle Sonne, laute Auspuffe, kurvige Straßen und plötzlicher Regen.",
    capabilities: [
      {
        key: "intercom",
        badge: "Klare Stimme",
        title: "Klar sprechen trotz lautem Auspuff",
        body: "Intelligente Geräuschfilter halten Wind und Auspufflärm fern, damit deine Crew am Headset oder Handy klar bleibt.",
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
        body: "Sieh Freunde in deiner Nähe oder aktiviere den Stealth-Modus, wenn du lieber allein unterwegs bist.",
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
      "Alles, was du in REVV teilst, bleibt geschützt. Wir verkaufen niemals deinen Standort oder deine Daten — und du entscheidest, was sichtbar ist.",
    securityBadges: [
      "Sicher geschützt",
      "Keine Sprachaufzeichnung",
      "Kein Datenverkauf",
      "Jederzeit löschbar",
    ],
    securityPillars: [
      {
        key: "encryption",
        badge: "Gut geschützt",
        title: "Sicher von Anfang bis Ende",
        body: "Anmeldung, Chats und Tour-Logs bleiben geschützt, wann immer du die App nutzt.",
      },
      {
        key: "voice",
        badge: "Nur Live",
        title: "Sprachfunk bleibt im Moment",
        body: "Gruppengespräche laufen nur live für die Fahrer in deinem Raum und werden niemals aufgezeichnet.",
      },
      {
        key: "compliance",
        badge: "Deine Wahl",
        title: "Einfache Privatsphäre-Regeln",
        body: "Verberge deinen Standort im Stealth-Modus, blende dich aus Rankings aus oder lösche dein Konto jederzeit in den Einstellungen.",
      },
      {
        key: "iso27001",
        badge: "Sauber & Aufgeräumt",
        title: "Kein unnötiger Ballast",
        body: "Versehentliches Tippen in der Tasche müllt dein Fahrtenbuch nicht zu, und ersetzte Fotos werden sauber entfernt.",
      },
    ],
    securityCta: "Mehr erfahren",
    newsEyebrow: "Motorrad-Geschichten",
    newsTitle: "Frisches aus der Garagen-Redaktion.",
    newsBody: "Pflegetipps, Fahrsicherheit und echte Tourenberichte — von Fahrern für Fahrer.",
    newsCta: "Berichte lesen",
    ctaTitle: "Bereit zum Losrollen?",
    ctaBody:
      "Sichere dir deine Fahrer-ID und komm in die Community. Ohne Passwort, freundlich und bereit für die Straße.",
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
      feedPost1Caption:
        "Frühes Aufwärmen mit AO TENSHI vor dem Sunmori-Treffen. Klarer Himmel bis ganz nach oben!",
      feedPost2Caption:
        "Frische Reifen auf der Küstenrunde eingefahren. Bereit für die Sonntags-Ausfahrt.",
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
        title: "Pionier-Fahrer",
        description:
          "Für frühe Fahrer, die Navigation, Sprachfunk und Tour-Logs von Tag eins an getestet haben.",
        achievedDate: "12. Okt 2026",
        kind: "cbt",
      },
      {
        code: "cosmic_sparkle",
        title: "Patron Spark",
        description:
          "Besonderes Emblem für Fahrer, die die Entwicklung und Community von REVV unterstützen.",
        achievedDate: "04. Nov 2026",
        kind: "sparkle",
      },
      {
        code: "road_captain",
        title: "Road Captain",
        description:
          "Hat Gruppenfahrten vom Start bis zum Ziel mit synchronisierten Stopps und Sprachfunk angeführt.",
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
