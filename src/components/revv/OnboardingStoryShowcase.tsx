import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { HeroSlideCopy } from "./cockpit-showcase-i18n";

interface OnboardingStoryShowcaseProps {
  slides: [HeroSlideCopy, HeroSlideCopy, HeroSlideCopy];
  slideIdx: number;
  slideVisible: boolean;
  onSelectSlide: (idx: number) => void;
  ctaPrimary: string;
  ctaSecondary: string;
  continueLabel: string;
  locale: string;
}

function formatNextOilDate(locale: string): string {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  try {
    return d.toLocaleDateString(
      locale === "id" ? "id-ID" : locale === "ja" ? "ja-JP" : locale === "de" ? "de-DE" : "en-GB",
      { day: "numeric", month: "short", year: "numeric" },
    );
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function OnboardingStoryShowcase({
  slides,
  slideIdx,
  slideVisible,
  onSelectSlide,
  ctaPrimary,
  ctaSecondary,
  continueLabel,
  locale,
}: OnboardingStoryShowcaseProps) {
  const activeSlide = slides[slideIdx] ?? slides[0];
  const nextOilDate = useMemo(() => formatNextOilDate(locale), [locale]);

  const labels = useMemo(() => {
    if (locale === "id") {
      return {
        liveRoute: "JALUR RUTE AKTIF",
        liveCrew: "SQUAD AKTIF",
        nextOil: "GANTI OLI BERIKUTNYA",
        peakLean: "MIRING MAKSIMAL",
      };
    }
    if (locale === "ja") {
      return {
        liveRoute: "ライブルート",
        liveCrew: "ライブクルー",
        nextOil: "次回オイル交換",
        peakLean: "最大バンク角",
      };
    }
    if (locale === "de") {
      return {
        liveRoute: "LIVE-ROUTE",
        liveCrew: "LIVE-CREW",
        nextOil: "NÄCHSTER ÖLWECHSEL",
        peakLean: "MAX. SCHRÄGLAGE",
      };
    }
    return {
      liveRoute: "LIVE ROUTE PATH",
      liveCrew: "LIVE CREW",
      nextOil: "NEXT OIL CHANGE",
      peakLean: "PEAK LEAN",
    };
  }, [locale]);

  const glowColor =
    slideIdx === 0
      ? "rgba(239,68,68,0.18)"
      : slideIdx === 1
        ? "rgba(34,197,94,0.18)"
        : "rgba(56,189,248,0.18)";

  return (
    <section className="bg-background py-10 sm:py-16">
      <style>{`
        @keyframes revvStoryProgressFill {
          from { width: 0%; }
          to { width: 100%; }
        }
        @keyframes revvRouteDash {
          from { stroke-dashoffset: 320; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes revvRadarSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes revvPulseDot {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.45); opacity: 0.35; }
        }
        @keyframes revvLeanSwing {
          0%, 100% { transform: rotate(-16deg); }
          50% { transform: rotate(-31deg); }
        }
      `}</style>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0A0C10] shadow-2xl"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.065) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          {/* Ambient radial glow per slide matching mobile onboarding */}
          <div
            className="pointer-events-none absolute -top-20 right-0 h-[420px] w-[420px] rounded-full transition-colors duration-500 sm:h-[520px] sm:w-[520px]"
            style={{
              background: `radial-gradient(circle, ${glowColor} 0%, transparent 68%)`,
            }}
          />

          <div className="relative z-10 grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10">
            {/* Upper/Right Visual Telemetry Stage (matches mobile flex: 56) */}
            <div className="order-1 flex flex-col justify-between lg:order-2 lg:col-span-6">
              <div className="relative mx-auto flex h-[280px] w-full max-w-[440px] flex-col items-center justify-center sm:h-[320px]">
                {/* Top mini wordmark bar matching mobile overlay header */}
                <div className="absolute inset-x-0 top-0 flex items-center justify-between text-[11px] font-bold tracking-widest text-white/60">
                  <span className="font-display text-base font-black tracking-wider text-white">
                    REVV<span className="text-[#EF4444]">.</span>
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-white/75">
                    0{slideIdx + 1} / 03
                  </span>
                </div>

                {/* Slide 0: Live Route Telemetry Painter */}
                {slideIdx === 0 && (
                  <svg
                    viewBox="0 0 360 220"
                    className="h-52 w-full sm:h-60"
                    role="img"
                    aria-label="Live route telemetry path"
                  >
                    {/* Perspective road grid */}
                    <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                      <line x1="20" y1="190" x2="115" y2="55" />
                      <line x1="100" y1="190" x2="155" y2="55" />
                      <line x1="180" y1="190" x2="180" y2="55" />
                      <line x1="260" y1="190" x2="205" y2="55" />
                      <line x1="340" y1="190" x2="245" y2="55" />
                      <line x1="40" y1="160" x2="320" y2="160" />
                      <line x1="72" y1="125" x2="288" y2="125" />
                      <line x1="102" y1="90" x2="258" y2="90" />
                    </g>
                    {/* Glow trail */}
                    <path
                      d="M 88 182 C 110 140, 210 155, 195 112 C 180 72, 232 68, 255 58"
                      fill="none"
                      stroke="rgba(239,68,68,0.28)"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    {/* Animated route path */}
                    <path
                      d="M 88 182 C 110 140, 210 155, 195 112 C 180 72, 232 68, 255 58"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray="320"
                      style={{ animation: "revvRouteDash 2400ms ease-in-out infinite alternate" }}
                    />
                    {/* Start anchor */}
                    <circle cx="88" cy="182" r="5" fill="#FFFFFF" />
                    <circle cx="88" cy="182" r="9" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
                    {/* Leading rider beacon */}
                    <circle cx="255" cy="58" r="14" fill="rgba(239,68,68,0.25)" style={{ transformOrigin: "255px 58px", animation: "revvPulseDot 1.6s ease-in-out infinite" }} />
                    <circle cx="255" cy="58" r="6" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
                  </svg>
                )}

                {/* Slide 1: Live Crew Radar Painter */}
                {slideIdx === 1 && (
                  <svg
                    viewBox="0 0 360 220"
                    className="h-52 w-full sm:h-60"
                    role="img"
                    aria-label="Live crew radar"
                  >
                    <g fill="none" stroke="rgba(34,197,94,0.22)" strokeWidth="1">
                      <circle cx="180" cy="112" r="34" />
                      <circle cx="180" cy="112" r="64" />
                      <circle cx="180" cy="112" r="94" />
                      <line x1="86" y1="112" x2="274" y2="112" />
                      <line x1="180" y1="18" x2="180" y2="206" />
                    </g>
                    {/* Sweeping sonar cone */}
                    <g style={{ transformOrigin: "180px 112px", animation: "revvRadarSpin 3600ms linear infinite" }}>
                      <path
                        d="M 180 112 L 180 18 A 94 94 0 0 1 262 66 Z"
                        fill="rgba(34,197,94,0.18)"
                      />
                      <line x1="180" y1="112" x2="180" y2="18" stroke="#22C55E" strokeWidth="2" />
                    </g>
                    {/* Linked squad nodes */}
                    <g stroke="rgba(34,197,94,0.35)" strokeWidth="1.2" strokeDasharray="3 3">
                      <line x1="180" y1="112" x2="132" y2="74" />
                      <line x1="180" y1="112" x2="232" y2="78" />
                      <line x1="180" y1="112" x2="246" y2="146" />
                      <line x1="180" y1="112" x2="120" y2="152" />
                    </g>
                    <g fill="#22C55E">
                      <circle cx="132" cy="74" r="5" />
                      <circle cx="232" cy="78" r="5" />
                      <circle cx="246" cy="146" r="5" />
                      <circle cx="120" cy="152" r="5" />
                    </g>
                    {/* Central self beacon */}
                    <circle cx="180" cy="112" r="14" fill="rgba(239,68,68,0.28)" style={{ transformOrigin: "180px 112px", animation: "revvPulseDot 1.35s ease-in-out infinite" }} />
                    <circle cx="180" cy="112" r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
                  </svg>
                )}

                {/* Slide 2: Lean Angle & Garage Health Gauge */}
                {slideIdx === 2 && (
                  <svg
                    viewBox="0 0 360 220"
                    className="h-52 w-full sm:h-60"
                    role="img"
                    aria-label="Lean angle and garage service gauge"
                  >
                    {/* Outer semicircular track */}
                    <path
                      d="M 86 168 A 94 94 0 0 1 274 168"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    {/* Sky-blue active lean arc */}
                    <path
                      d="M 86 168 A 94 94 0 0 1 132 87"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    {/* Inner amber oil/service health arc */}
                    <path
                      d="M 118 168 A 62 62 0 0 1 242 168"
                      fill="none"
                      stroke="rgba(245,158,11,0.22)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 118 168 A 62 62 0 0 1 224 126"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    {/* Tilting needle */}
                    <g style={{ transformOrigin: "180px 168px", animation: "revvLeanSwing 2600ms ease-in-out infinite" }}>
                      <line x1="180" y1="168" x2="180" y2="86" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
                      <circle cx="180" cy="86" r="4" fill="#FFFFFF" />
                    </g>
                    <circle cx="180" cy="168" r="7" fill="#FFFFFF" />
                    <text x="180" y="198" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700" letterSpacing="2">
                      LEAN • SERVICE HEALTH
                    </text>
                  </svg>
                )}

                {/* Bottom floating glass telemetry pills matching mobile */}
                <div className="mt-2 flex w-full flex-wrap items-center justify-center gap-2.5 sm:justify-between">
                  {slideIdx === 0 && (
                    <>
                      <div className="rounded-[14px] border border-white/15 bg-[#11151E]/90 px-3.5 py-2 backdrop-blur-md">
                        <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EF4444]">
                          <span className="size-1.5 rounded-full bg-[#EF4444]" />
                          {labels.liveRoute}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-bold text-white">
                          49.0 km • 54 km/h
                        </div>
                      </div>
                      <div className="hidden rounded-[14px] border border-white/15 bg-[#11151E]/90 px-3 py-2 sm:block">
                        <svg viewBox="0 0 96 28" className="h-6 w-20">
                          <path
                            d="M 4 22 C 20 8, 36 24, 52 12 C 66 2, 78 16, 92 6"
                            fill="none"
                            stroke="#EF4444"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </>
                  )}
                  {slideIdx === 1 && (
                    <div className="rounded-[14px] border border-white/15 bg-[#11151E]/90 px-3.5 py-2 backdrop-blur-md">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#22C55E]">
                        <span className="size-2 rounded-full bg-[#22C55E]" />
                        {labels.liveCrew}
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-bold text-white">
                        @reinskywalker + 5
                      </div>
                    </div>
                  )}
                  {slideIdx === 2 && (
                    <>
                      <div className="rounded-[14px] border border-white/15 bg-[#11151E]/90 px-3.5 py-2 backdrop-blur-md">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
                          {labels.nextOil}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-bold text-white">
                          {nextOilDate}
                        </div>
                      </div>
                      <div className="rounded-[14px] border border-white/15 bg-[#11151E]/90 px-3.5 py-2 backdrop-blur-md">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#38BDF8]">
                          {labels.peakLean}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-bold text-white">L 31°</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom/Left Copy & CTA Panel (matches mobile flex: 44) */}
            <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-6">
              <div className="flex gap-2" role="tablist" aria-label="Onboarding highlights">
                {slides.map((slide, idx) => {
                  const active = idx === slideIdx;
                  const completed = idx < slideIdx;
                  return (
                    <button
                      key={slide.step}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={slide.step}
                      onClick={() => onSelectSlide(idx)}
                      className="group flex-1 py-2 text-left focus:outline-none"
                    >
                      <span className="relative block h-1 w-full overflow-hidden rounded-full bg-[#282D38] transition-colors group-hover:bg-white/20">
                        {completed && <span className="absolute inset-0 rounded-full bg-[#EF4444]" />}
                        {active && (
                          <span
                            key={`progress-${slideIdx}`}
                            className="absolute inset-y-0 left-0 rounded-full bg-[#EF4444]"
                            style={{ animation: "revvStoryProgressFill 4000ms linear forwards" }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                className={`mt-4 transition-opacity duration-300 ${
                  slideVisible ? "opacity-100" : "opacity-0"
                }`}
              >
                <p className="font-mono text-xs font-extrabold uppercase tracking-[0.14em] text-[#EF4444]">
                  {activeSlide.step}
                </p>
                <h2 className="font-display mt-3 text-[clamp(2rem,4.6vw,3.4rem)] font-black uppercase leading-[1.06] tracking-tight text-white">
                  {activeSlide.title}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                  {activeSlide.subtitle}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                {slideIdx < 2 ? (
                  <button
                    type="button"
                    onClick={() => onSelectSlide(slideIdx + 1)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-[#EF4444] px-7 font-display text-sm font-black uppercase tracking-wider text-white transition hover:bg-[#dc2626]"
                  >
                    {continueLabel}
                    <ArrowRight className="size-4" />
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-[#EF4444] px-7 font-display text-sm font-black uppercase tracking-wider text-white transition hover:bg-[#dc2626]"
                  >
                    {ctaPrimary}
                    <ArrowRight className="size-4" />
                  </Link>
                )}
                <Link
                  to="/leaderboard"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border border-white/15 bg-white/5 px-6 font-display text-sm font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
                >
                  {ctaSecondary}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
