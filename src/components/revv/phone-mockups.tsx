import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { LANDING_COPY, type ShowcaseTabId } from "@/components/revv/cockpit-showcase-i18n";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TAB_ORDER: ShowcaseTabId[] = ["feed", "community", "navigate", "chat", "profile"];

const TAB_SCREENSHOTS: Record<
  ShowcaseTabId,
  Array<{ src: string; alt: string }>
> = {
  feed: [
    {
      src: "/showcase/27552c17-9d58-4251-94dc-f545df61b8f0.jpg",
      alt: "REVV Home Feed with weather, quick shortcuts, and rider posts",
    },
  ],
  community: [
    {
      src: "/showcase/6b762183-f4ac-41a6-8e60-faaa248a4911.jpg",
      alt: "REVV Trip Session Voice Lobby with squad riders",
    },
    {
      src: "/showcase/18056343-5198-4f15-9428-247cbb185a0c.jpg",
      alt: "REVV Live Convoy Map with Squad Gap Alert",
    },
  ],
  navigate: [
    {
      src: "/showcase/6653e663-8e41-4082-88d6-a17cce1fa5c6.jpg",
      alt: "REVV Turn-by-Turn Navigation and live squad voice intercom",
    },
    {
      src: "/showcase/c12da6e6-a67f-415b-902f-5515b5a06650.jpg",
      alt: "REVV Multi-Stop Route Planner and Convoy mode",
    },
  ],
  chat: [
    {
      src: "/showcase/564e1ce7-710c-48c8-b9dc-2ec0f683afe4.jpg",
      alt: "REVV Free Roam Speedometer and Lean Angle cockpit",
    },
  ],
  profile: [
    {
      src: "/showcase/fd2b0d01-2b89-42f0-be5f-f05251c5fa62.jpg",
      alt: "REVV Rider Profile with custom animated frame and overview stats",
    },
  ],
};

export function CockpitShowcaseSection() {
  const { locale } = useI18n();
  const copy = LANDING_COPY[locale] ?? LANDING_COPY.en;

  const [activeTab, setActiveTab] = useState<ShowcaseTabId>("navigate");
  const [shotIndex, setShotIndex] = useState(0);

  const shots = TAB_SCREENSHOTS[activeTab] ?? TAB_SCREENSHOTS.navigate;
  const activeShot = shots[shotIndex] ?? shots[0];

  const handleSelectTab = (tabId: ShowcaseTabId) => {
    setActiveTab(tabId);
    setShotIndex(0);
  };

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

        {/* Mobile Tab Switcher */}
        <div className="mt-8 flex flex-wrap gap-2 lg:hidden">
          {TAB_ORDER.map((tabId) => {
            const tab = copy.tabs[tabId];
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => handleSelectTab(tabId)}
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

        <div className="mt-10 grid items-start gap-12 lg:mt-14 lg:grid-cols-[340px_1fr] lg:gap-14">
          {/* Left Column: Authentic Mobile App Screenshot in Sleek Device Frame */}
          <div className="flex flex-col items-center">
            <div className="relative mx-auto w-full max-w-[320px] rounded-[2.6rem] border-[3px] border-[#2C3446] bg-[#0B0D12] p-2.5 shadow-[0_35px_90px_-28px_rgba(0,0,0,0.85)]">
              <div className="relative overflow-hidden rounded-[2rem] bg-[#0E1117]">
                {activeShot && (
                  <img
                    key={activeShot.src}
                    src={activeShot.src}
                    alt={activeShot.alt}
                    loading="lazy"
                    className="block w-full h-auto object-cover transition-opacity duration-300"
                  />
                )}
              </div>
            </div>

            {shots.length > 1 && (
              <div className="mt-4 flex items-center gap-2">
                {shots.map((shot, idx) => (
                  <button
                    key={shot.src}
                    type="button"
                    onClick={() => setShotIndex(idx)}
                    aria-label={`View screen ${idx + 1}`}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      idx === shotIndex
                        ? "w-7 bg-primary"
                        : "w-2.5 bg-panel-border hover:bg-primary/50",
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Casual Feature-Centric Tab Selector */}
          <div className="space-y-3">
            {TAB_ORDER.map((tabId) => {
              const tab = copy.tabs[tabId];
              const isActive = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => handleSelectTab(tabId)}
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
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
