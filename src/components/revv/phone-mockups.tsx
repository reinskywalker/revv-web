import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Award,
  Bell,
  Briefcase,
  Check,
  ChevronRight,
  CloudSun,
  Compass,
  EyeOff,
  Gauge,
  Heart,
  HelpCircle,
  Home,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Mic,
  Navigation,
  Package,
  Play,
  Radar,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  Users,
  Wifi,
  Wrench,
} from "lucide-react";
import bikeDetail from "@/assets/bike-detail.jpg";
import heroNightRide from "@/assets/hero-night-ride.jpg";
import heroRiders from "@/assets/hero-riders.webp";
import routeMapDark from "@/assets/route-map-dark.jpg";
import { RevvAvatar, VerifiedCheckBadge } from "@/components/revv/RevvAvatar";
import {
  LANDING_COPY,
  SHOWCASE_PROFILE,
  type LandingCopy,
  type ShowcaseBadgeItem,
  type ShowcaseTabId,
} from "@/components/revv/cockpit-showcase-i18n";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/lib/utils";

type ShowcaseFrameCode = "patron_wave_2m" | "apex_gold_6m" | "carbon_track_shop" | "phantom_wisp_flame";

const TAB_ORDER: ShowcaseTabId[] = ["feed", "community", "navigate", "chat", "profile"];

function ShowcaseBadgeMedallion({
  badge,
  size = 38,
}: {
  badge: ShowcaseBadgeItem;
  size?: number;
}) {
  if (badge.kind === "cbt") {
    return (
      <div
        style={{ width: size, height: size }}
        className="relative inline-flex shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className="absolute -inset-0.5 rounded-full opacity-75 blur-[3px] animate-revv-frame-pulse"
          style={{
            background: "radial-gradient(circle, rgba(251,191,36,0.85), rgba(245,158,11,0.15))",
          }}
        />
        <span
          className="relative flex size-full flex-col items-center justify-center rounded-full border-2 border-amber-300/90 shadow-inner"
          style={{
            background: "radial-gradient(circle at 35% 25%, #fef08a 0%, #f59e0b 55%, #78350f 100%)",
          }}
        >
          <Award className="size-[46%] text-amber-950" strokeWidth={2.5} />
          <span className="-mt-0.5 text-[6px] font-black tracking-tight text-amber-950">
            CBT
          </span>
        </span>
      </div>
    );
  }

  if (badge.kind === "sparkle") {
    return (
      <div
        style={{ width: size, height: size }}
        className="relative inline-flex shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className="absolute -inset-0.5 rounded-full opacity-80 blur-[3px] animate-revv-frame-pulse"
          style={{
            background: "radial-gradient(circle, rgba(255,51,68,0.85), rgba(249,115,22,0.2))",
          }}
        />
        <span
          className="relative flex size-full items-center justify-center rounded-full border-2 border-orange-300/90"
          style={{
            background: "radial-gradient(circle at 30% 25%, #ff6b6b 0%, #e11d48 52%, #1e1b4b 100%)",
          }}
        >
          <Sparkles className="size-[52%] text-amber-100 animate-revv-sparkle" strokeWidth={2.2} />
        </span>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-[#1B2130] p-1 shadow-sm"
    >
      {badge.imageSrc ? (
        <img
          src={badge.imageSrc}
          alt={badge.title}
          loading="lazy"
          className="size-full object-contain"
        />
      ) : (
        <Award className="size-4 text-primary" />
      )}
    </div>
  );
}

/* ==========================================================================
   PHONE SHELL (REALISTIC BEZEL + STATUS BAR + 5-TAB BOTTOM NAV)
   ========================================================================== */

function PhoneBezel({
  activeTab,
  onSelectTab,
  copy,
  interactive,
  overlay,
  children,
}: {
  activeTab: ShowcaseTabId;
  onSelectTab: (tab: ShowcaseTabId) => void;
  copy: LandingCopy;
  interactive: boolean;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  const navLeft: Array<{ id: ShowcaseTabId; icon: typeof Home; label: string }> = [
    { id: "feed", icon: Home, label: copy.tabs.feed.navLabel },
    { id: "community", icon: Compass, label: copy.tabs.community.navLabel },
  ];
  const navRight: Array<{ id: ShowcaseTabId; icon: typeof Home; label: string; unread?: number }> =
    [
      { id: "chat", icon: MessageSquare, label: copy.tabs.chat.navLabel, unread: 2 },
      { id: "profile", icon: User, label: copy.tabs.profile.navLabel },
    ];

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[336px] rounded-[2.85rem] border-[3px] p-2.5 shadow-[0_35px_90px_-28px_rgba(0,0,0,0.55)] transition-colors",
        isLight
          ? "border-[#CBD5E1] bg-[#E2E8F0]"
          : "border-[#2C3446] bg-[#0B0D12] shadow-[0_35px_90px_-28px_rgba(0,0,0,0.85)]",
      )}
    >
      {isLight && (
        <style>{`
          .revv-phone-light .bg-\\[\\#171C26\\],
          .revv-phone-light .bg-\\[\\#141925\\],
          .revv-phone-light .bg-\\[\\#151A24\\],
          .revv-phone-light .bg-\\[\\#1B2130\\] { background-color: #FFFFFF !important; }
          .revv-phone-light .bg-\\[\\#11151E\\],
          .revv-phone-light .bg-\\[\\#121620\\],
          .revv-phone-light .bg-\\[\\#0E121A\\] { background-color: #F1F5F9 !important; }
          .revv-phone-light .border-\\[\\#252D3D\\],
          .revv-phone-light .border-\\[\\#232B3B\\],
          .revv-phone-light .border-\\[\\#232A38\\] { border-color: #E2E8F0 !important; }
          .revv-phone-light .text-white { color: #0F172A !important; }
          .revv-phone-light .bg-\\[\\#FF3344\\],
          .revv-phone-light .bg-\\[\\#FF3344\\] .text-white,
          .revv-phone-light .bg-emerald-500 .text-white { color: #FFFFFF !important; }
          .revv-phone-light .text-\\[\\#9BA5B8\\],
          .revv-phone-light .text-\\[\\#8E99AD\\],
          .revv-phone-light .text-\\[\\#CBD5E1\\] { color: #475569 !important; }
        `}</style>
      )}
      {/* Side hardware buttons */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-[5px] top-28 h-14 w-[3px] rounded-r",
          isLight ? "bg-[#94A3B8]" : "bg-[#313A4D]",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -left-[5px] top-24 h-10 w-[3px] rounded-l",
          isLight ? "bg-[#94A3B8]" : "bg-[#313A4D]",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -left-[5px] top-36 h-10 w-[3px] rounded-l",
          isLight ? "bg-[#94A3B8]" : "bg-[#313A4D]",
        )}
      />

      {/* Inner screen */}
      <div
        className={cn(
          "relative flex h-[640px] flex-col overflow-hidden rounded-[2.2rem] transition-colors",
          isLight
            ? "revv-phone-light bg-[#F8FAFC] text-[#0F172A]"
            : "bg-[#101319] text-[#F4F6FA]",
        )}
        style={{
          backgroundImage: isLight
            ? "radial-gradient(ellipse at 50% 0%, rgba(255,51,68,0.09) 0%, transparent 45%), radial-gradient(rgba(15,23,42,0.06) 1px, transparent 1px)"
            : "radial-gradient(ellipse at 50% 0%, rgba(255,51,68,0.16) 0%, transparent 45%), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 15px 15px",
        }}
      >
        {/* Top Android status bar + camera punch-hole */}
        <div
          className={cn(
            "relative z-20 flex shrink-0 items-center justify-between px-5 pt-2.5 pb-1.5 text-[10px] font-semibold",
            isLight ? "text-slate-900" : "text-white/90",
          )}
        >
          <span className="tracking-tight">21:03</span>
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 rounded-full border border-white/10 bg-[#050608] shadow-inner"
          />
          <div className="flex items-center gap-1.5">
            <span className={cn("text-[9px]", isLight ? "text-slate-600" : "text-white/75")}>
              5G
            </span>
            <Wifi className={cn("size-3", isLight ? "text-slate-700" : "text-white/85")} />
            <span className="rounded-[4px] bg-[#22C55E] px-1 py-0.2 text-[8.5px] font-bold text-black">
              88
            </span>
          </div>
        </div>

        {/* Main Screen Viewport */}
        <div
          className={cn(
            "relative min-h-0 flex-1",
            interactive
              ? "overflow-y-auto revv-no-scrollbar"
              : "overflow-hidden pointer-events-none select-none",
          )}
        >
          {children}
        </div>

        {/* Bottom 5-Tab Navigation Bar (exact mobile layout) */}
        <div
          className={cn(
            "relative z-20 flex shrink-0 items-center border-t px-1.5 pt-1.5 pb-3 backdrop-blur-md",
            isLight
              ? "border-slate-200 bg-white/95"
              : "border-[#232A38] bg-[#121620]/98",
            !interactive && "pointer-events-none",
          )}
        >
          {navLeft.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => interactive && onSelectTab(item.id)}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 transition-colors",
                  active
                    ? "text-[#FF3344]"
                    : isLight
                      ? "text-slate-500 hover:text-slate-900"
                      : "text-[#8B95A7] hover:text-white",
                )}
              >
                <Icon className="size-4" strokeWidth={active ? 2.4 : 2} />
                <span className="max-w-[58px] truncate text-[9px] font-bold tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Central Crimson Navigate CTA */}
          <button
            type="button"
            onClick={() => interactive && onSelectTab("navigate")}
            aria-label={copy.tabs.navigate.navLabel}
            className={cn(
              "mx-1 -mt-4 flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF3344] text-white shadow-[0_8px_22px_-4px_rgba(255,51,68,0.75)] ring-4 transition-transform",
              isLight ? "ring-white" : "ring-[#121620]",
              interactive && "hover:scale-105 active:scale-95",
              activeTab === "navigate" && "ring-[#FF3344]/35",
            )}
          >
            <Navigation className="size-5 fill-white/15 text-white" strokeWidth={2.4} />
          </button>

          {navRight.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => interactive && onSelectTab(item.id)}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 transition-colors",
                  active
                    ? "text-[#FF3344]"
                    : isLight
                      ? "text-slate-500 hover:text-slate-900"
                      : "text-[#8B95A7] hover:text-white",
                )}
              >
                <span className="relative">
                  <Icon className="size-4" strokeWidth={active ? 2.4 : 2} />
                  {item.unread ? (
                    <span className="absolute -top-1 -right-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#FF3344] px-1 text-[8px] font-black text-white">
                      {item.unread}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-[58px] truncate text-[9px] font-bold tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Home indicator */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-1 left-1/2 z-30 h-1 w-24 -translate-x-1/2 rounded-full",
            isLight ? "bg-slate-900/20" : "bg-white/25",
          )}
        />

        {/* In-phone translucent overlays (e.g. Badge Detail Popup) */}
        {overlay}
      </div>
    </div>
  );
}

/* ==========================================================================
   SCREEN 01: FEED TAB
   ========================================================================== */

function FeedScreen({
  copy,
  frameCode,
  interactive,
}: {
  copy: LandingCopy;
  frameCode: ShowcaseFrameCode;
  interactive: boolean;
}) {
  const [showWeather, setShowWeather] = useState(false);
  const [showReplayMini, setShowReplayMini] = useState(false);
  const [feedFilter, setFeedFilter] = useState<"relevant" | "recent">("relevant");
  const [likedPost1, setLikedPost1] = useState(true);
  const [addedFriend, setAddedFriend] = useState(false);
  const ui = copy.phoneUi;

  return (
    <div className="space-y-2.5 px-3 pt-1.5 pb-5">
      {/* Header: REVV. + Weather Chip + Notifications */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-0.5">
          <span className="font-display text-base font-black tracking-tight text-white">REVV</span>
          <span className="inline-block size-1.5 rounded-[2px] bg-[#FF3344]" />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => interactive && setShowWeather((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-[#283142] bg-[#171C26]/95 px-2.5 py-1 text-[10px] font-bold text-white transition-colors",
              interactive && "hover:border-[#FF3344]/60",
              showWeather && "border-[#FF3344]/70 bg-[#1E2534]",
            )}
          >
            <CloudSun className="size-3.5 text-amber-300" />
            <span>29°</span>
            <span className="max-w-[78px] truncate text-[9px] font-medium text-[#9BA5B8]">
              {ui.weatherCity}
            </span>
          </button>
          <span className="relative flex size-7 items-center justify-center rounded-full border border-[#283142] bg-[#171C26]">
            <Bell className="size-3.5 text-white/85" />
            <span className="absolute -top-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full bg-[#FF3344] text-[8px] font-black text-white">
              3
            </span>
          </span>
        </div>
      </div>

      {/* Expandable Rider Weather Forecast Popover */}
      {showWeather && (
        <div className="rounded-2xl border border-[#2C3548] bg-[#171C26]/95 p-2.5 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-[#FF3344]">{ui.weatherCity}</p>
              <p className="text-xs font-extrabold text-white">29°C · {ui.weatherCond}</p>
            </div>
            <CloudSun className="size-7 text-amber-300" />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg bg-[#10141D] px-1.5 py-1 text-[9px] font-semibold text-[#C6CEDD]">
              {ui.weatherFeelsLike}
            </div>
            <div className="rounded-lg bg-[#10141D] px-1.5 py-1 text-[9px] font-semibold text-sky-300">
              {ui.weatherRainRisk}
            </div>
            <div className="rounded-lg bg-[#10141D] px-1.5 py-1 text-[9px] font-semibold text-[#C6CEDD]">
              {ui.weatherWind}
            </div>
          </div>
        </div>
      )}

      {/* 4 Quick Feature Tiles matching mobile FeedTab */}
      <div className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => interactive && setShowReplayMini((v) => !v)}
          className={cn(
            "flex flex-col items-center justify-center gap-1 rounded-xl border bg-[#171C26] px-1 py-2 text-center transition-colors",
            showReplayMini ? "border-[#FF3344]" : "border-[#252D3D] hover:border-[#FF3344]/60",
          )}
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-[#FF3344]/15 text-[#FF3344]">
            <Play className="size-3.5 fill-current" />
          </span>
          <span className="font-display text-[8px] font-black tracking-tight text-white">
            REVV.PLAY
          </span>
        </button>
        {[
          { label: "REVV.STORY", icon: Sparkles, tint: "bg-amber-500/15 text-amber-300" },
          { label: "GARAGE", icon: Wrench, tint: "bg-sky-500/15 text-sky-300" },
          { label: "BACKPACK", icon: Package, tint: "bg-purple-500/15 text-purple-300" },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.label}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#252D3D] bg-[#171C26] px-1 py-2 text-center"
            >
              <span className={cn("flex size-7 items-center justify-center rounded-lg", tile.tint)}>
                <Icon className="size-3.5" />
              </span>
              <span className="font-display text-[8px] font-black tracking-tight text-white">
                {tile.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Optional Mini REVV.PLAY 3D Replay Preview */}
      {showReplayMini && (
        <div className="relative overflow-hidden rounded-2xl border border-[#FF3344]/50 bg-[#141822] p-2.5">
          <div className="flex items-center justify-between text-[9px] font-black tracking-wider text-white">
            <span>REVV · PLAY 3D</span>
            <span className="text-[#4ADE80]">43 KM/H · MAX 136</span>
          </div>
          <svg viewBox="0 0 260 64" className="mt-1.5 h-14 w-full" aria-hidden="true">
            <path
              d="M 16 52 C 58 48, 72 18, 122 28 C 165 36, 184 12, 242 16"
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 16 52 C 58 48, 72 18, 122 28 C 154 34, 174 22, 198 18"
              fill="none"
              stroke="#FF3344"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="16" cy="52" r="4" fill="#22C55E" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="198" cy="18" r="5" fill="#FF3344" stroke="#ffffff" strokeWidth="2" />
          </svg>
        </div>
      )}

      {/* Trip History Bar */}
      <div className="flex items-center justify-between rounded-xl border border-[#252D3D] bg-[#171C26] px-2.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[#FF3344]/15 text-[#FF3344]">
            <Navigation className="size-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[8px] font-bold uppercase tracking-wider text-[#8C97AB]">
              TRIP HISTORY
            </p>
            <p className="truncate text-[10.5px] font-extrabold text-white">{ui.feedTripBar}</p>
          </div>
        </div>
        <ChevronRight className="size-3.5 shrink-0 text-[#8C97AB]" />
      </div>

      {/* Rider Feed Header + Relevant / Recent Toggle */}
      <div className="flex items-center justify-between pt-0.5">
        <p className="font-display text-[11px] font-black uppercase tracking-wide text-white">
          RIDER FEED
        </p>
        <div className="inline-flex rounded-lg border border-[#262E3F] bg-[#161B25] p-0.5 text-[9px] font-bold">
          {(["relevant", "recent"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => interactive && setFeedFilter(mode)}
              className={cn(
                "rounded-md px-2 py-0.5 transition-colors",
                feedFilter === mode
                  ? "bg-[#FF3344] text-white"
                  : "text-[#909BB0] hover:text-white",
              )}
            >
              {mode === "relevant" ? ui.feedRelevant : ui.feedRecent}
            </button>
          ))}
        </div>
      </div>

      {/* Post 1: @reinskywalker with animated frame & bike */}
      <div className="overflow-hidden rounded-2xl border border-[#252D3D] bg-[#171C26]">
        <div className="flex items-center gap-2 px-2.5 py-2">
          <RevvAvatar
            src={heroRiders}
            name={SHOWCASE_PROFILE.displayName}
            frameCode={frameCode}
            size={28}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <p className="truncate text-[11px] font-extrabold text-white">
                {SHOWCASE_PROFILE.displayName}
              </p>
              <VerifiedCheckBadge size={12} />
            </div>
            <p className="text-[9px] text-[#FF5C6A]">
              @{SHOWCASE_PROFILE.username} · 12m
            </p>
          </div>
          <span className="rounded-md bg-[#11151E] px-1.5 py-0.5 text-[8px] font-bold text-[#9AA5B9]">
            YZF-R25
          </span>
        </div>
        <p className="px-2.5 pb-2 text-[10.5px] leading-snug text-[#D6DCE8]">
          {ui.feedPost1Caption}
        </p>
        <img
          src={bikeDetail}
          alt="Yamaha YZF-R25 AO TENSHI"
          loading="lazy"
          className="h-32 w-full object-cover"
        />
        <div className="flex items-center gap-4 px-3 py-2 text-[10px] font-bold text-[#9BA5B8]">
          <button
            type="button"
            onClick={() => interactive && setLikedPost1((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 transition-colors",
              likedPost1 ? "text-[#FF3344]" : "hover:text-white",
            )}
          >
            <Heart className={cn("size-3.5", likedPost1 && "fill-current")} />
            <span>{likedPost1 ? 42 : 41}</span>
          </button>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="size-3.5" />
            <span>9</span>
          </span>
        </div>
      </div>

      {/* Post 2: Public Rider (shows Not Friends pill + Add button when in Recent or scrolling) */}
      <div className="overflow-hidden rounded-2xl border border-[#252D3D] bg-[#171C26] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <RevvAvatar
              src={heroNightRide}
              name="Vermillion"
              frameCode="verified_patron"
              size={26}
            />
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-extrabold text-white">Vermillion</p>
              <p className="text-[8.5px] text-[#9BA5B8]">@vermillion_zx · Z250</p>
            </div>
          </div>
          {feedFilter === "recent" && (
            <button
              type="button"
              onClick={() => interactive && setAddedFriend(true)}
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-extrabold transition-colors",
                addedFriend
                  ? "border border-[#2D3648] bg-[#11151E] text-[#9BA5B8]"
                  : "bg-[#FF3344]/15 text-[#FF5C6A] border border-[#FF3344]/40 hover:bg-[#FF3344] hover:text-white",
              )}
            >
              {addedFriend ? ui.feedRequested : ui.feedAdd}
            </button>
          )}
        </div>
        <p className="mt-1.5 text-[10px] leading-snug text-[#C7D0E0]">{ui.feedPost2Caption}</p>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCREEN 02: COMMUNITY (FRIENDS / CLUBS & EVENTS / LEADERBOARD)
   ========================================================================== */

function CommunityScreen({
  copy,
  frameCode,
  interactive,
}: {
  copy: LandingCopy;
  frameCode: ShowcaseFrameCode;
  interactive: boolean;
}) {
  const [subTab, setSubTab] = useState<"friends" | "clubs" | "leaderboard">("clubs");
  const [joinedNightClub, setJoinedNightClub] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const ui = copy.phoneUi;

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  return (
    <div className="space-y-2.5 px-3 pt-1.5 pb-5">
      <p className="font-display text-sm font-black uppercase tracking-tight text-white">
        {ui.commTitle}
      </p>

      {/* 3 Sub-tabs matching Community screenshot */}
      <div className="grid grid-cols-3 border-b border-[#242C3D] text-center">
        {(
          [
            { id: "friends", label: ui.commFriends },
            { id: "clubs", label: ui.commClubs },
            { id: "leaderboard", label: ui.commLeaderboard },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => interactive && setSubTab(tab.id)}
            className={cn(
              "truncate border-b-2 pb-1.5 text-[9px] font-black uppercase tracking-wide transition-colors",
              subTab === tab.id
                ? "border-[#FF3344] text-[#FF3344]"
                : "border-transparent text-[#8B96AA] hover:text-white",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "clubs" && (
        <>
          <div className="flex items-center gap-1.5 rounded-xl border border-[#262E3F] bg-[#161B25] px-2.5 py-1.5 text-[10px] text-[#8B96AA]">
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">{ui.commSearch}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-[#FF3344] px-2 py-1 text-[8.5px] font-black text-white">
              ALL
            </span>
            <span className="rounded-lg border border-[#262E3F] bg-[#171C26] px-2 py-1 text-[8.5px] font-bold text-[#9CA6B9]">
              PUBLIC
            </span>
            <span className="rounded-lg border border-[#262E3F] bg-[#171C26] px-2 py-1 text-[8.5px] font-bold text-[#9CA6B9]">
              PRIVATE
            </span>
            <span className="rounded-lg border border-[#262E3F] bg-[#171C26] px-2 py-1 text-[8.5px] font-bold text-[#9CA6B9]">
              MY CLUBS
            </span>
          </div>

          {/* Club 1: Official REVV Indonesia (matching screenshot!) */}
          <div className="rounded-2xl border border-[#262F41] bg-[#171C26] p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#221A22] text-[#FF3344]">
                  <Users className="size-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="truncate text-[11px] font-extrabold text-white">REVV Indonesia</p>
                    <VerifiedCheckBadge size={12} />
                  </div>
                  <p className="text-[9px] text-[#909BB0]">412 Members · 4 Channels</p>
                </div>
              </div>
              <span className="shrink-0 rounded-lg border border-[#22C55E]/40 bg-[#0F2A1D] px-1.5 py-0.5 text-[8.5px] font-extrabold text-[#4ADE80]">
                {ui.commJoined}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="truncate text-[9.5px] text-[#A2ACC0]">
                Official REVV-managed community...
              </p>
              <span className="shrink-0 rounded-md bg-amber-400 px-1.5 py-0.5 text-[8px] font-black text-amber-950">
                GOLD CREST
              </span>
            </div>
          </div>

          {/* Club 2: Public Club with interactive Instant Join */}
          <div className="rounded-2xl border border-[#262F41] bg-[#171C26] p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                  <Compass className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold text-white">
                    Jakarta Night Riders
                  </p>
                  <p className="text-[9px] text-[#909BB0]">Public · 128 / 500 Members</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return;
                  if (!joinedNightClub) {
                    setJoinedNightClub(true);
                    setToastMsg(ui.commJoinedToast);
                  }
                }}
                className={cn(
                  "shrink-0 rounded-lg px-2 py-1 text-[8.5px] font-black transition-colors",
                  joinedNightClub
                    ? "border border-[#22C55E]/40 bg-[#0F2A1D] text-[#4ADE80]"
                    : "bg-[#FF3344] text-white hover:bg-[#E12A3B]",
                )}
              >
                {joinedNightClub ? ui.commJoined : ui.commJoin}
              </button>
            </div>
            <p className="mt-2 text-[9.5px] text-[#A2ACC0]">
              Friday night coffee runs, coastal loops & Sunmori convoys.
            </p>
          </div>

          {toastMsg && (
            <div className="rounded-xl bg-[#16A34A] px-3 py-1.5 text-center text-[10px] font-extrabold text-white shadow-md">
              {toastMsg}
            </div>
          )}
        </>
      )}

      {subTab === "friends" && (
        <div className="space-y-2">
          {[
            { name: "Vermillion", handle: "@vermillion_zx", bike: "Kawasaki Z250", online: true },
            { name: "Kurogane", handle: "@kurogane_r1", bike: "Yamaha R15M", online: true },
            { name: "Solstice", handle: "@solstice_v4", bike: "Ninja ZX-25R", online: false },
          ].map((friend) => (
            <div
              key={friend.handle}
              className="flex items-center justify-between rounded-2xl border border-[#262F41] bg-[#171C26] p-2.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="relative">
                  <RevvAvatar name={friend.name} size={30} />
                  {friend.online && (
                    <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-[#171C26] bg-[#22C55E]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold text-white">{friend.name}</p>
                  <p className="truncate text-[8.5px] text-[#95A0B4]">
                    {friend.handle} · {friend.bike}
                  </p>
                </div>
              </div>
              <span className="rounded-lg border border-[#2C3548] bg-[#11151E] px-2 py-1 text-[8.5px] font-bold text-[#D2D9E6]">
                Chat
              </span>
            </div>
          ))}
        </div>
      )}

      {subTab === "leaderboard" && (
        <div className="space-y-2">
          {[
            {
              rank: 1,
              name: SHOWCASE_PROFILE.displayName,
              handle: `@${SHOWCASE_PROFILE.username}`,
              km: "237.6 km",
              verified: true,
              frame: frameCode,
            },
            {
              rank: 2,
              name: "Solstice",
              handle: "@solstice_v4",
              km: "198.4 km",
              verified: false,
              frame: "apex_gold_6m" as const,
            },
            {
              rank: 3,
              name: "Vermillion",
              handle: "@vermillion_zx",
              km: "97.8 km",
              verified: false,
              frame: "verified_patron" as const,
            },
          ].map((entry) => (
            <div
              key={entry.handle}
              className={cn(
                "flex items-center justify-between rounded-2xl border p-2.5",
                entry.rank === 1
                  ? "border-amber-400/45 bg-amber-500/10"
                  : "border-[#262F41] bg-[#171C26]",
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-black",
                    entry.rank === 1
                      ? "bg-amber-400 text-amber-950"
                      : "bg-[#11151E] text-[#9CA6B9]",
                  )}
                >
                  #{entry.rank}
                </span>
                <RevvAvatar name={entry.name} frameCode={entry.frame} size={26} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="truncate text-[10.5px] font-extrabold text-white">{entry.name}</p>
                    {entry.verified && <VerifiedCheckBadge size={11} />}
                  </div>
                  <p className="truncate text-[8.5px] text-[#95A0B4]">{entry.handle}</p>
                </div>
              </div>
              <span className="shrink-0 text-[10px] font-black text-[#4ADE80]">
                {entry.km}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   SCREEN 03: NAVIGATE (REVV.NAVIGATE + FREE ROAM COCKPIT)
   ========================================================================== */

function NavigateScreen({
  copy,
  frameCode,
  interactive,
}: {
  copy: LandingCopy;
  frameCode: ShowcaseFrameCode;
  interactive: boolean;
}) {
  const [navMode, setNavMode] = useState<"navigate" | "freeroam">("navigate");
  const [radarActive, setRadarActive] = useState(true);
  const ui = copy.phoneUi;

  return (
    <div className="flex h-full flex-col">
      {/* Top Mode Switcher: REVV.NAVIGATE vs FREE ROAM */}
      <div className="z-10 flex shrink-0 items-center justify-center gap-1.5 border-b border-[#232B3A] bg-[#121620]/95 px-3 py-2">
        {(
          [
            { id: "navigate", label: "REVV.NAVIGATE" },
            { id: "freeroam", label: "FREE ROAM" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => interactive && setNavMode(tab.id)}
            className={cn(
              "flex-1 rounded-xl py-1.5 font-display text-[9.5px] font-black tracking-wide transition-colors",
              navMode === tab.id
                ? "bg-[#FF3344] text-white shadow-sm"
                : "border border-[#262E3F] bg-[#171C26] text-[#95A0B4] hover:text-white",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {navMode === "navigate" ? (
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden">
          <img
            src={routeMapDark}
            alt="REVV dark motorcycle navigation map"
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E121B]/75 via-transparent to-[#0E121B]/95" />

          {/* Glowing Crimson Route Polyline + @reinskywalker marker */}
          <svg
            viewBox="0 0 300 420"
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden="true"
          >
            <path
              d="M 88 308 L 116 276 L 106 202 L 154 156 L 214 148"
              fill="none"
              stroke="rgba(255,51,68,0.35)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 88 308 L 116 276 L 106 202 L 154 156 L 214 148"
              fill="none"
              stroke="#FF3344"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="214" cy="148" r="8" fill="#FF3344" stroke="#ffffff" strokeWidth="2.5" />
          </svg>

          {/* Floating Rider Pin */}
          <div className="pointer-events-none absolute bottom-[126px] left-[54px] flex flex-col items-center">
            <RevvAvatar
              src={heroRiders}
              name={SHOWCASE_PROFILE.displayName}
              frameCode={frameCode}
              size={24}
            />
            <span className="mt-0.5 rounded-full border border-[#FF3344]/60 bg-[#10141E]/95 px-1.5 py-0.5 text-[7.5px] font-bold text-white">
              @{SHOWCASE_PROFILE.username}
            </span>
          </div>

          {/* Top Floating Search + Saved Places */}
          <div className="relative z-10 space-y-1.5 p-2.5">
            <div className="flex items-center gap-1.5 rounded-2xl border border-[#2C3548] bg-[#141924]/95 px-2.5 py-2 text-[10px] text-[#9AA5B8] shadow-lg">
              <Search className="size-3.5 text-[#FF3344]" />
              <span className="truncate">{ui.navSearchHint}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2B3447] bg-[#141924]/92 px-2 py-0.5 text-[8.5px] font-bold text-white">
                <Home className="size-2.5 text-[#FF3344]" />
                {ui.navHome}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2B3447] bg-[#141924]/92 px-2 py-0.5 text-[8.5px] font-bold text-white">
                <Briefcase className="size-2.5 text-sky-300" />
                {ui.navOffice}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2B3447] bg-[#141924]/92 px-2 py-0.5 text-[8.5px] font-bold text-white">
                <MapPin className="size-2.5 text-amber-300" />
                Sentul
              </span>
            </div>
          </div>

          {/* Bottom Voice Intercom Pill + Destination Card */}
          <div className="relative z-10 space-y-2 p-2.5">
            <div className="flex items-center justify-between rounded-xl border border-[#22C55E]/40 bg-[#0D2118]/95 px-2.5 py-1.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#22C55E]/20 text-[#4ADE80]">
                  <Mic className="size-3" />
                </span>
                <span className="truncate text-[9px] font-extrabold text-[#86EFAC]">
                  {ui.navVoiceLive}
                </span>
              </div>
              <span className="shrink-0 rounded bg-[#22C55E]/20 px-1.5 py-0.5 text-[8px] font-black text-[#4ADE80]">
                RC
              </span>
            </div>

            <div className="rounded-2xl border border-[#2B3447] bg-[#141924]/96 p-3 shadow-xl">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-black text-white">Puncak Pass · Bogor</p>
                  <p className="mt-0.5 text-[9.5px] font-bold text-[#9AA5B8]">
                    60.1 KM · 1h 12m ETA
                  </p>
                </div>
                <span className="shrink-0 rounded-lg border border-[#2C3548] bg-[#1C2230] px-1.5 py-0.5 text-[8px] font-black text-[#4ADE80]">
                  {ui.navRideSession}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="flex size-7 items-center justify-center rounded-lg border border-[#2B3447] bg-[#1B212E] text-white">
                    <Gauge className="size-3.5" />
                  </span>
                  <span className="flex size-7 items-center justify-center rounded-lg border border-[#2B3447] bg-[#1B212E] text-white">
                    <Compass className="size-3.5" />
                  </span>
                </div>
                <span className="rounded-xl bg-[#FF3344] px-4 py-1.5 font-display text-[10px] font-black tracking-wider text-white shadow">
                  {ui.navStart}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* FREE ROAM COCKPIT (matching Speedometer + Vertical Rail + Mini Map) */
        <div className="flex flex-1 flex-col gap-2.5 p-3">
          {/* Speedometer Card with vertical right icon rail (Fullscreen, Radar, Stealth, Help) */}
          <div className="relative rounded-2xl border border-[#283142] bg-[#161B26] p-3">
            <div className="flex items-center justify-between">
              <div className="flex-1 text-center">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#8E99AD]">
                  FREE ROAM TELEMETRY
                </p>
                <p className="mt-1 font-display text-5xl font-black leading-none tracking-tight text-white">
                  84
                </p>
                <p className="mt-1 text-[9.5px] font-bold text-[#FF3344]">
                  {ui.navFreeRoamSpeed} · PEAK 136
                </p>
              </div>
              {/* Vertical rail inside speedometer card (matches our recent Free Roam UI!) */}
              <div className="flex flex-col gap-1.5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-[#2B3447] bg-[#10141E] text-white/85">
                  <Maximize2 className="size-3.5" />
                </span>
                <button
                  type="button"
                  onClick={() => interactive && setRadarActive((v) => !v)}
                  title={radarActive ? ui.navRadarOn : ui.navRadarOff}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-lg border transition-colors",
                    radarActive
                      ? "border-[#22C55E]/60 bg-[#0F2A1D] text-[#4ADE80]"
                      : "border-[#2B3447] bg-[#10141E] text-[#8E99AD]",
                  )}
                >
                  <Radar className="size-3.5" />
                </button>
                <span className="flex size-7 items-center justify-center rounded-lg border border-purple-400/35 bg-purple-500/10 text-purple-300">
                  <EyeOff className="size-3.5" />
                </span>
                <span className="flex size-7 items-center justify-center rounded-lg border border-[#2B3447] bg-[#10141E] text-white/75">
                  <HelpCircle className="size-3.5" />
                </span>
              </div>
            </div>

            {/* Lean Angle Bar */}
            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#10141E] px-2.5 py-1.5">
              <span className="text-[9px] font-bold text-[#9AA5B8]">
                {ui.navLeanAngle}
              </span>
              <span className="text-[10px] font-black text-amber-300">28° L · 31° R</span>
            </div>
          </div>

          {/* Radar Status Strip */}
          <div className="flex items-center justify-between rounded-xl border border-[#283142] bg-[#161B26] px-2.5 py-2">
            <div className="flex items-center gap-1.5">
              <Radio
                className={cn(
                  "size-3.5",
                  radarActive ? "text-[#4ADE80] animate-pulse" : "text-[#8B96AA]",
                )}
              />
              <span className="text-[9px] font-bold text-white">
                {radarActive ? ui.navRadarOn : ui.navRadarOff}
              </span>
            </div>
            {radarActive && (
              <span className="rounded-full bg-[#0F2A1D] px-2 py-0.5 text-[8.5px] font-bold text-[#4ADE80]">
                {ui.navNearbyCount}
              </span>
            )}
          </div>

          {/* Mini Heading-Up Map Card */}
          <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#283142]">
            <img
              src={routeMapDark}
              alt="Free Roam radar mini-map"
              loading="lazy"
              className="size-full object-cover opacity-85"
            />
            {radarActive && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="size-24 rounded-full border border-[#4ADE80]/40 bg-[#22C55E]/10 animate-ping" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="size-4 rounded-full border-2 border-white bg-[#FF3344] shadow-lg" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   SCREEN 04: CHAT TAB (DIRECT MESSAGES & CLUB CHANNELS)
   ========================================================================== */

function ChatScreen({
  copy,
  interactive,
}: {
  copy: LandingCopy;
  interactive: boolean;
}) {
  const [openThread, setOpenThread] = useState<string | null>(null);
  const ui = copy.phoneUi;

  const threads = [
    {
      id: "dm-vermillion",
      group: "direct",
      name: "Vermillion",
      sub: "@vermillion_zx",
      preview: "Are you at KFC Kemayoran already? Rolling in 5 mins!",
      time: "2m",
      unread: 2,
      messages: [
        { fromMe: false, text: "Are you at KFC Kemayoran already? Rolling in 5 mins!" },
        { fromMe: true, text: "Yep, here with @kurogane_r1. Hop straight into the Ride Session!" },
        { fromMe: false, text: "Awesome! Helmet intercom is paired and ready 🏍️" },
      ],
    },
    {
      id: "dm-kurogane",
      group: "direct",
      name: "Kurogane",
      sub: "@kurogane_r1",
      preview: "Saved the Senayan City loop, let's roll!",
      time: "18m",
      unread: 0,
      messages: [
        { fromMe: true, text: "Synced the route to everyone—check your Navigate tab." },
        { fromMe: false, text: "Saved the Senayan City loop, let's roll!" },
      ],
    },
    {
      id: "club-sunmori",
      group: "club",
      name: "#sunmori-puncak",
      sub: "REVV Indonesia",
      preview: "@reinskywalker: 06:00 briefing sharp, full tanks everyone!",
      time: "41m",
      unread: 0,
      messages: [
        { fromMe: true, text: "06:00 briefing sharp, full tanks everyone 🏍️" },
        { fromMe: false, text: "@solstice_v4: Copy that RC! ZX-25R fueled up." },
      ],
    },
  ];

  const activeThread = threads.find((t) => t.id === openThread);

  if (activeThread) {
    return (
      <div className="flex h-full flex-col px-3 pt-1.5 pb-4">
        <div className="flex items-center gap-2 border-b border-[#252D3D] pb-2">
          <button
            type="button"
            onClick={() => interactive && setOpenThread(null)}
            className="flex size-7 items-center justify-center rounded-lg border border-[#283142] bg-[#171C26] text-white"
          >
            <ArrowLeft className="size-3.5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-white">{activeThread.name}</p>
            <p className="text-[8.5px] text-[#4ADE80]">{activeThread.sub}</p>
          </div>
        </div>
        <div className="flex-1 space-y-2 py-3">
          {activeThread.messages.map((m, idx) => (
            <div key={idx} className={cn("flex", m.fromMe ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-2.5 py-2 text-[10px] leading-snug",
                  m.fromMe
                    ? "rounded-br-sm bg-[#FF3344] text-white"
                    : "rounded-bl-sm border border-[#283142] bg-[#181E2B] text-[#E6ECF7]",
                )}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-[#283142] bg-[#161B26] px-2.5 py-1.5 text-[10px] text-[#8E99AD]">
          <span className="flex-1 truncate">{ui.chatTypingHint}</span>
          <Send className="size-3.5 text-[#FF3344]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 px-3 pt-1.5 pb-5">
      <p className="font-display text-sm font-black uppercase tracking-tight text-white">
        {ui.chatTitle}
      </p>

      <div>
        <p className="mb-1.5 text-[8.5px] font-bold uppercase tracking-wider text-[#8C97AB]">
          {ui.chatDirect}
        </p>
        <div className="space-y-1.5">
          {threads
            .filter((t) => t.group === "direct")
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => interactive && setOpenThread(t.id)}
                className="flex w-full items-center gap-2.5 rounded-2xl border border-[#252E40] bg-[#171C26] p-2.5 text-left transition-colors hover:border-[#FF3344]/50"
              >
                <RevvAvatar name={t.name} size={30} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] font-extrabold text-white">{t.name}</p>
                    <span className="shrink-0 text-[8.5px] text-[#8C97AB]">{t.time}</span>
                  </div>
                  <p className="truncate text-[9.5px] text-[#A2ACC0]">{t.preview}</p>
                </div>
                {t.unread > 0 && (
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#FF3344] text-[8.5px] font-black text-white">
                    {t.unread}
                  </span>
                )}
              </button>
            ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[8.5px] font-bold uppercase tracking-wider text-[#8C97AB]">
          {ui.chatClubs}
        </p>
        <div className="space-y-1.5">
          {threads
            .filter((t) => t.group === "club")
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => interactive && setOpenThread(t.id)}
                className="flex w-full items-center gap-2.5 rounded-2xl border border-[#252E40] bg-[#171C26] p-2.5 text-left transition-colors hover:border-[#FF3344]/50"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#FF3344]/15 text-xs font-black text-[#FF3344]">
                  #
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] font-extrabold text-white">{t.name}</p>
                    <span className="shrink-0 text-[8.5px] text-[#8C97AB]">{t.time}</span>
                  </div>
                  <p className="truncate text-[9.5px] text-[#A2ACC0]">{t.preview}</p>
                </div>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SCREEN 05: PROFILE TAB (@reinskywalker + ANIMATED FRAME + BADGE SHOWCASE)
   ========================================================================== */

function ProfileScreen({
  copy,
  frameCode,
  interactive,
  onSelectBadge,
}: {
  copy: LandingCopy;
  frameCode: ShowcaseFrameCode;
  interactive: boolean;
  onSelectBadge: (badge: ShowcaseBadgeItem) => void;
}) {
  const ui = copy.phoneUi;

  return (
    <div className="space-y-2.5 px-3 pt-1.5 pb-5">
      {/* Main Blended Profile Banner Card (replicated 1:1 from @reinskywalker screenshot) */}
      <div className="overflow-hidden rounded-2xl border border-[#262F41] bg-[#161B25]">
        {/* Blended Banner */}
        <div className="relative h-24 w-full overflow-hidden">
          <img
            src={heroNightRide}
            alt="REVV Rider Banner"
            loading="lazy"
            className="size-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161B25] via-[#161B25]/35 to-transparent" />
          <span className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-full border border-white/20 bg-black/50 text-[#FF3344]">
            <ShieldCheck className="size-3.5" />
          </span>
        </div>

        <div className="-mt-9 px-3 pb-3">
          {/* Animated Squircle Avatar */}
          <RevvAvatar
            src={heroRiders}
            name={SHOWCASE_PROFILE.displayName}
            frameCode={frameCode}
            size={56}
          />

          <div className="mt-2 flex items-center gap-1.5">
            <p className="font-display text-sm font-black tracking-tight text-white">
              {SHOWCASE_PROFILE.displayName}
            </p>
            <VerifiedCheckBadge size={15} />
          </div>
          <p className="text-[10px] font-bold text-[#FF5C6A]">
            @{SHOWCASE_PROFILE.username}
          </p>
          <p className="mt-1 text-[10.5px] text-[#CFD6E4]">{SHOWCASE_PROFILE.bio}</p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#2A3346] bg-[#11151E] px-2 py-0.5 text-[9px] font-bold text-white">
              🇮🇩 {SHOWCASE_PROFILE.country}
            </span>
          </div>

          <div className="mt-1.5 space-y-0.5 text-[9.5px] text-[#9BA5B8]">
            <p className="flex items-center gap-1">
              <MapPin className="size-3 shrink-0 text-[#FF3344]" />
              <span className="truncate">{SHOWCASE_PROFILE.location}</span>
            </p>
            <p className="flex items-center gap-1">
              <Briefcase className="size-3 shrink-0 text-[#FF3344]" />
              <span>{SHOWCASE_PROFILE.roleLabel}</span>
            </p>
          </div>

          {/* Compact Badge Showcase (tap any badge -> translucent detail popup) */}
          <div className="mt-2.5 rounded-xl border border-[#283142] bg-[#11151E]/95 px-2.5 py-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[8.5px] font-black uppercase tracking-wider text-[#9BA5B8]">
                <Award className="size-3 text-[#FF3344]" />
                {ui.profileBadgeShowcase}
              </span>
              {interactive && (
                <span className="text-[8px] font-semibold text-[#FF5C6A]">{copy.tapBadgeHint}</span>
              )}
            </div>
            <div className="mt-2 flex items-center justify-around gap-1.5">
              {copy.badges.map((badge) => (
                <button
                  key={badge.code}
                  type="button"
                  onClick={() => interactive && onSelectBadge(badge)}
                  className={cn(
                    "rounded-full p-0.5 transition-transform",
                    interactive && "hover:scale-110 active:scale-95",
                  )}
                  title={badge.title}
                >
                  <ShowcaseBadgeMedallion badge={badge} size={34} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIDER OVERVIEW 2x2 Grid */}
      <div className="rounded-2xl border border-[#262F41] bg-[#161B25] p-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-[#9BA5B8]">
            {ui.profileOverview}
          </span>
          <span className="h-1 w-4 rounded-full bg-[#FF3344]" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: ui.profileTotalDist, value: SHOWCASE_PROFILE.totalDistanceKm },
            { label: ui.profileTopSpeed, value: "18" },
            { label: ui.profilePrimaryBike, value: SHOWCASE_PROFILE.primaryBike },
            {
              label: ui.profileAchievements,
              value: SHOWCASE_PROFILE.achievementsCount,
              sub: SHOWCASE_PROFILE.achievementsRank,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#232B3B] bg-[#11151E] px-2 py-1.5"
            >
              <p className="text-[8.5px] text-[#8E99AD]">{stat.label}</p>
              <p className="mt-0.5 truncate text-[11px] font-black text-white">{stat.value}</p>
              {stat.sub && <p className="text-[8px] font-semibold text-[#FF5C6A]">{stat.sub}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* DIGITAL GARAGE (@reinskywalker's bikes) */}
      <div className="rounded-2xl border border-[#262F41] bg-[#161B25] p-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-[#9BA5B8]">
            {ui.profileGarage}
          </span>
          <span className="text-[8.5px] font-bold text-[#FF3344]">2 BIKES</span>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 rounded-xl border border-[#FF3344]/35 bg-[#11151E] p-2">
            <img
              src={bikeDetail}
              alt={SHOWCASE_PROFILE.primaryBike}
              loading="lazy"
              className="size-9 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[10.5px] font-black text-white">
                  {SHOWCASE_PROFILE.primaryBikeNick}
                </p>
                <span className="rounded bg-[#FF3344]/20 px-1 py-0.2 text-[7.5px] font-black text-[#FF5C6A]">
                  {ui.profilePrimaryTag}
                </span>
              </div>
              <p className="truncate text-[9px] text-[#9AA5B8]">
                {SHOWCASE_PROFILE.primaryBike} · {SHOWCASE_PROFILE.primaryOdo}
              </p>
              <p className="mt-0.5 text-[8px] font-bold text-amber-300">
                {ui.profileNextService}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#232B3B] bg-[#11151E] p-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#1A202E] text-sky-300">
              <Wrench className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[10.5px] font-black text-white">
                  {SHOWCASE_PROFILE.secondaryBikeNick}
                </p>
                <span className="rounded bg-white/10 px-1 py-0.2 text-[7.5px] font-bold text-[#9AA5B8]">
                  {ui.profileSecondaryTag}
                </span>
              </div>
              <p className="truncate text-[9px] text-[#9AA5B8]">
                {SHOWCASE_PROFILE.secondaryBike}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MAIN EXPORT: INTERACTIVE COCKPIT SHOWCASE (DESKTOP INTERACTIVE / MOBILE STATIC)
   ========================================================================== */

export function CockpitShowcaseSection() {
  const { locale } = useI18n();
  const copy = LANDING_COPY[locale] ?? LANDING_COPY.en;

  const [activeTab, setActiveTab] = useState<ShowcaseTabId>("profile");
  const frameCode: ShowcaseFrameCode = "patron_wave_2m";
  const [selectedBadge, setSelectedBadge] = useState<ShowcaseBadgeItem | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const activeCopy = copy.tabs[activeTab];

  const renderScreen = (interactive: boolean) => {
    switch (activeTab) {
      case "feed":
        return <FeedScreen copy={copy} frameCode={frameCode} interactive={interactive} />;
      case "community":
        return <CommunityScreen copy={copy} frameCode={frameCode} interactive={interactive} />;
      case "navigate":
        return <NavigateScreen copy={copy} frameCode={frameCode} interactive={interactive} />;
      case "chat":
        return <ChatScreen copy={copy} interactive={interactive} />;
      case "profile":
        return (
          <ProfileScreen
            copy={copy}
            frameCode={frameCode}
            interactive={interactive}
            onSelectBadge={(badge) => setSelectedBadge(badge)}
          />
        );
    }
  };

  // Translucent Frosted Glass Badge Detail Popup (tap anywhere to close!)
  const badgeOverlay =
    selectedBadge && isDesktop ? (
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => setSelectedBadge(null)}
        className="absolute inset-0 z-40 flex cursor-pointer items-center justify-center bg-black/55 p-5 backdrop-blur-[2px]"
      >
        <div className="w-full max-w-[260px] rounded-3xl border border-white/20 bg-[#141925]/82 p-5 text-center shadow-2xl backdrop-blur-xl">
          <div className="flex justify-center">
            <ShowcaseBadgeMedallion badge={selectedBadge} size={74} />
          </div>
          <p className="mt-3 font-display text-base font-black text-white">
            {selectedBadge.title}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#CBD5E1]">
            {selectedBadge.description}
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[9.5px] font-bold text-[#FDE68A]">
            <Trophy className="size-3" />
            <span>
              {copy.achievedOnPrefix} {selectedBadge.achievedDate}
            </span>
          </div>
          <p className="mt-3 text-[9px] font-semibold tracking-wide text-white/55">
            {copy.tapAnywhereToClose}
          </p>
        </div>
      </div>
    ) : null;

  return (
    <section id="cockpit-showcase" className="panel border-t border-panel-border">
      <div className="mx-auto w-full max-w-6xl px-6 py-24">
        <div className="max-w-3xl">
          <p className="eyebrow-panel">{copy.showcaseEyebrow}</p>
          <h2 className="display-heading-panel mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
            {copy.showcaseTitle}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-panel-muted sm:text-lg">
            {copy.showcaseSubtitle}
          </p>
        </div>

        {/* Mobile Tab Switcher (outside static phone so mobile users never fight nested scroll) */}
        <div className="mt-8 flex flex-wrap gap-2 lg:hidden">
          {TAB_ORDER.map((tabId) => {
            const tab = copy.tabs[tabId];
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => {
                  setSelectedBadge(null);
                  setActiveTab(tabId);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-panel-border bg-panel-card text-panel-fg",
                )}
              >
                <span className="text-[10px] opacity-75">{tab.number}</span>
                <span>{tab.navLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid items-start gap-12 lg:mt-14 lg:grid-cols-[360px_1fr] lg:gap-14">
          {/* Left Column: Replicated Phone Frame */}
          <div className="flex flex-col items-center">
            <PhoneBezel
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setSelectedBadge(null);
                setActiveTab(tab);
              }}
              copy={copy}
              interactive={isDesktop}
              overlay={badgeOverlay}
            >
              {renderScreen(isDesktop)}
            </PhoneBezel>
          </div>

          {/* Right Column: Interactive 5-Tab Documentation & UX Guide */}
          <div className="space-y-3">
            {TAB_ORDER.map((tabId) => {
              const tab = copy.tabs[tabId];
              const isActive = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => {
                    setSelectedBadge(null);
                    setActiveTab(tabId);
                  }}
                  className={cn(
                    "w-full rounded-2xl border p-5 text-left transition-all",
                    isActive
                      ? "border-primary/70 bg-panel-card shadow-lg ring-1 ring-primary/25"
                      : "border-panel-border bg-panel-card/45 opacity-80 hover:border-panel-fg/30 hover:opacity-100",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-black",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "border border-panel-border bg-background text-panel-muted",
                        )}
                      >
                        {tab.number}
                      </span>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          {tab.eyebrow}
                        </p>
                        <h3 className="font-display text-base font-extrabold text-panel-fg sm:text-lg">
                          {tab.title}
                        </h3>
                      </div>
                    </div>
                    <ChevronRight
                      className={cn(
                        "size-5 shrink-0 text-panel-muted transition-transform",
                        isActive && "rotate-90 text-primary",
                      )}
                    />
                  </div>

                  {isActive && (
                    <div className="mt-4 space-y-4 border-t border-panel-border/80 pt-4">
                      <p className="text-sm leading-relaxed text-panel-muted sm:text-[0.95rem]">
                        {tab.summary}
                      </p>
                      <ul className="space-y-2">
                        {tab.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm font-medium text-panel-fg"
                          >
                            <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                              <Check className="size-3" strokeWidth={3} />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="hidden rounded-xl border border-primary/25 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary lg:block">
                        {tab.tryHint}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}

            {/* Mobile-only static summary note */}
            <p className="pt-1 text-xs text-panel-muted lg:hidden">{activeCopy.tryHint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
