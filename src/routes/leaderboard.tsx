import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Bike, Car, Compass, Crown, Flame, MapPin, RefreshCw, Search, Trophy } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { RevvAvatar, VerifiedCheckBadge } from "@/components/revv/RevvAvatar";
import {
  adminRefreshLeaderboard,
  fetchMyProfile,
  fetchPublicLeaderboard,
  type LeaderboardEntry,
  type LeaderboardPeriod,
  type LeaderboardResponse,
  type LeaderboardVehicleType,
  updateMyPreferences,
} from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatDuration as formatDurationHours } from "@/lib/date";
import { cn, isAdminRole } from "@/lib/utils";
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildPageSeo } from "@/lib/seo";

export const Route = createFileRoute("/leaderboard")({
  head: () =>
    buildPageSeo({
      title: "Global & Country Motorcycle Rider Leaderboard — REVV",
      description:
        "Top REVV motorcycle riders ranked by verified GPS ride distance, total trips, and active riding streaks across countries and globally.",
      path: "/leaderboard",
      keywords:
        "motorcycle leaderboard, rider distance ranking, GPS ride tracker leaderboard, REVV leaderboard, top riders",
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Leaderboard", path: "/leaderboard" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "REVV Rider Leaderboard",
          url: buildCanonicalUrl("/leaderboard"),
          description: "Verified GPS distance and ride count rankings for REVV riders.",
        },
      ],
    }),
  component: LeaderboardPage,
});

type SortMetric = "distance" | "trips";

function LeaderboardPage() {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAdminRole(user?.role);

  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metric, setMetric] = useState<SortMetric>("distance");
  const [period, setPeriod] = useState<LeaderboardPeriod>("all_time");
  const [vehicleType, setVehicleType] = useState<LeaderboardVehicleType>("motorbike");
  const [search, setSearch] = useState("");
  const [optIn, setOptIn] = useState(true);
  const [changesRemaining, setChangesRemaining] = useState(2);
  const [togglingOptIn, setTogglingOptIn] = useState(false);
  const [optInCooldown, setOptInCooldown] = useState(false);
  const [optInMessage, setOptInMessage] = useState<string | null>(null);
  const [confirmHideOpen, setConfirmHideOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (typeof user?.leaderboard_opt_in === "boolean") {
      setOptIn(user.leaderboard_opt_in);
      if (typeof user.leaderboard_opt_changes_remaining === "number") {
        setChangesRemaining(user.leaderboard_opt_changes_remaining);
      } else {
        setChangesRemaining(user.leaderboard_opt_in === false ? 1 : 2);
      }
      return;
    }
    let active = true;
    void fetchMyProfile()
      .then((profile) => {
        if (!active) return;
        if (typeof profile.leaderboard_opt_in === "boolean") {
          setOptIn(profile.leaderboard_opt_in);
        }
        if (typeof profile.leaderboard_opt_changes_remaining === "number") {
          setChangesRemaining(profile.leaderboard_opt_changes_remaining);
        } else {
          setChangesRemaining(profile.leaderboard_opt_in === false ? 1 : 2);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [
    isAuthenticated,
    user?.leaderboard_opt_in,
    user?.leaderboard_opt_changes_remaining,
  ]);

  const executeToggleOptIn = async (nextValue: boolean) => {
    if (!isAuthenticated || togglingOptIn || optInCooldown || changesRemaining <= 0) return;
    setTogglingOptIn(true);
    setOptInMessage(null);
    setError(null);
    try {
      const res = await updateMyPreferences({ leaderboard_opt_in: nextValue });
      setOptIn(nextValue);
      const rem = res["leaderboard_opt_changes_remaining"];
      if (typeof rem === "number") {
        setChangesRemaining(rem);
      } else {
        setChangesRemaining((prev) => Math.max(0, prev - 1));
      }
      setOptInCooldown(true);
      setTimeout(() => setOptInCooldown(false), 5000);
      if (!nextValue) {
        if (user?.id) {
          setData((prev) => {
            if (!prev) return prev;
            const filtered = prev.entries
              .filter((e) => e.user_id !== user.id)
              .map((e, idx) => ({ ...e, rank: idx + 1 }));
            return { ...prev, entries: filtered };
          });
        }
        setOptInMessage("You are now hidden from the public rider rankings across Web & Mobile.");
      } else {
        setOptInMessage(
          "You're back on the leaderboard! Your rank will appear after the 00:00 UTC daily update.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update ranking visibility.");
    } finally {
      setTogglingOptIn(false);
    }
  };

  const handleToggleOptIn = () => {
    if (!isAuthenticated || togglingOptIn || optInCooldown || changesRemaining <= 0) return;
    if (optIn) {
      setConfirmHideOpen(true);
      return;
    }
    void executeToggleOptIn(true);
  };

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPublicLeaderboard(period, vehicleType);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leaderboard.");
    } finally {
      setLoading(false);
    }
  }, [period, vehicleType]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const handleAdminForceRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setError(null);
    try {
      await adminRefreshLeaderboard();
      const fresh = await fetchPublicLeaderboard(period, vehicleType);
      setData(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh leaderboard cache.");
    } finally {
      setRefreshing(false);
    }
  };

  const sortedEntries = useMemo(() => {
    const list = [...(data?.entries ?? [])];
    list.sort((a, b) => {
      if (metric === "trips")
        return b.total_trips - a.total_trips || b.total_distance_km - a.total_distance_km;
      return b.total_distance_km - a.total_distance_km || b.total_trips - a.total_trips;
    });
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.display_name.toLowerCase().includes(q) ||
        item.username.toLowerCase().includes(q) ||
        (item.city || "").toLowerCase().includes(q) ||
        (item.primary_bike || "").toLowerCase().includes(q),
    );
  }, [data?.entries, metric, search]);

  const visibleEntries = sortedEntries.slice(0, 5);
  const topThree = visibleEntries.slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader />

      <main
        className={cn(
          "flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pb-20",
          isAuthenticated ? "pt-8" : "pt-28",
        )}
      >
        {/* Header Banner */}
        <div className="rounded-2xl border border-border bg-card/80 p-6 sm:p-8 shadow-xl">
          <div className="mb-4 inline-flex items-center gap-1 rounded-xl border border-border bg-secondary/50 p-1">
            <button
              type="button"
              onClick={() => setVehicleType("motorbike")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition",
                vehicleType === "motorbike"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Bike className="size-3.5" />
              Motorbikes
            </button>
            <button
              type="button"
              onClick={() => setVehicleType("car")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition",
                vehicleType === "car"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Car className="size-3.5" />
              Cars
            </button>
          </div>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <Trophy className="size-3.5" />
                <span>Updated Daily at 00:00 UTC</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight">
                REVV Top 5 Riders
              </h1>
              <p className="text-sm text-muted-foreground max-w-2xl">
                Featuring the Top 5 riders across verified rides (0.3 km or longer). Rankings
                refresh automatically every night at 00:00 UTC.
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2 text-xs text-muted-foreground">
              {data && (
                <>
                  <span>
                    LAST UPDATED: <strong className="text-foreground">{data.snapshot_date}</strong>
                  </span>
                  <span>
                    NEXT UPDATE: <strong className="text-primary">{data.next_refresh_wib}</strong>
                  </span>
                </>
              )}
              {isAuthenticated && (
                <button
                  type="button"
                  disabled={togglingOptIn || optInCooldown || changesRemaining <= 0}
                  onClick={handleToggleOptIn}
                  title={
                    changesRemaining <= 0
                      ? "Daily visibility change limit reached. Try again after 00:00 UTC."
                      : undefined
                  }
                  className={cn(
                    "mt-1 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50",
                    optIn
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                      : "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25",
                  )}
                >
                  {togglingOptIn && <RefreshCw className="size-3.5 animate-spin" />}
                  <span>
                    {togglingOptIn
                      ? "Updating…"
                      : changesRemaining <= 0
                        ? optIn
                          ? "Ranked (Locked until 00:00 UTC)"
                          : "Hidden (Locked until 00:00 UTC)"
                        : optIn
                          ? "Show My Ranking: ON"
                          : "Hidden from Rankings: OFF"}
                  </span>
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  disabled={refreshing}
                  onClick={() => void handleAdminForceRefresh()}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/15 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/25 disabled:opacity-50"
                >
                  <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
                  <span>{refreshing ? "Updating Rankings…" : "Refresh Rankings"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Period Filter Pills */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
            {(
              [
                ["daily", "Daily"],
                ["weekly", "Weekly"],
                ["monthly", "Monthly"],
                ["all_time", "All Time"],
              ] as const
            ).map(([key, label]) => {
              const active = period === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPeriod(key)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Filter & Metric Controls */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["distance", "Total Distance", Compass],
                  ["trips", "Total Trips", Flame],
                ] as const
              ).map(([key, label, Icon]) => {
                const active = metric === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMetric(key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rider, bike, city…"
                className="w-full rounded-xl border border-border bg-secondary/40 pl-9 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {optInMessage && (
          <div className="mt-4 rounded-xl border border-primary/35 bg-primary/10 px-4 py-3 text-xs text-foreground">
            {optInMessage}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs text-destructive">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 rounded-2xl border border-border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : sortedEntries.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-12 text-center space-y-2">
            <Trophy className="size-10 mx-auto text-muted-foreground/40" />
            <p className="text-sm font-semibold">No riders match this filter yet.</p>
          </div>
        ) : (
          <>
            {/* Top 3 Podium (Mobile-style: #2 left, #1 elevated center, #3 right on desktop) */}
            {topThree.length > 0 && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 md:items-end gap-4">
                {topThree.map((rider, idx) => {
                  const rankNum = idx + 1;
                  const orderClass =
                    rankNum === 1 ? "md:order-2" : rankNum === 2 ? "md:order-1" : "md:order-3";
                  return (
                    <div key={rider.user_id} className={orderClass}>
                      <PodiumCard rider={rider} rankNum={rankNum} />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Full Leaderboard Table */}
            <div className="mt-8 rounded-2xl border border-border bg-card overflow-hidden">
              <div className="max-h-[560px] overflow-auto overscroll-contain">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                    <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="py-3.5 px-4 w-16">Rank</th>
                      <th className="py-3.5 px-4">Rider</th>
                      <th className="py-3.5 px-4">Primary Machine</th>
                      <th className="py-3.5 px-4 text-right">Distance</th>
                      <th className="py-3.5 px-4 text-right">Trips</th>
                      <th className="py-3.5 px-4 text-right">Ride Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-sm">
                    {visibleEntries.map((item, idx) => {
                      return (
                        <tr key={item.user_id} className="transition-colors hover:bg-secondary/30">
                          <td className="py-3.5 px-4 font-black text-xs">
                            <span
                              className={cn(
                                "inline-flex size-7 items-center justify-center rounded-lg border",
                                idx === 0
                                  ? "border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : idx === 1
                                    ? "border-slate-400/50 bg-slate-500/15 text-slate-700 dark:text-slate-200"
                                    : idx === 2
                                      ? "border-orange-500/50 bg-orange-500/15 text-orange-700 dark:text-orange-300"
                                      : "border-border bg-secondary/40 text-muted-foreground",
                              )}
                            >
                              #{idx + 1}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <Link
                              to="/id/$username"
                              params={{ username: item.username }}
                              className="flex min-w-0 items-center gap-3 group"
                            >
                              <RevvAvatar
                                src={item.avatar_url}
                                name={item.display_name}
                                frameCode={item.equipped_frame_code}
                                showVerifiedBadge={item.is_verified_profile}
                                size={36}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 font-display font-bold text-foreground group-hover:text-primary transition-colors truncate">
                                  <span className="truncate">{item.display_name}</span>
                                  {item.is_verified_profile && <VerifiedCheckBadge size={15} />}
                                </div>
                                <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                                  <span>@{item.username}</span>
                                  {item.city && (
                                    <span className="inline-flex items-center gap-0.5">
                                      <MapPin className="size-3" />
                                      {item.city}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-muted-foreground">
                            {item.primary_bike || "Unlisted Garage"}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold tabular-nums text-primary">
                            {item.total_distance_km.toFixed(1)} km
                          </td>
                          <td className="py-3.5 px-4 text-right text-xs tabular-nums">
                            {item.total_trips}
                          </td>
                          <td className="py-3.5 px-4 text-right text-xs tabular-nums text-muted-foreground">
                            {formatDurationHours(item.total_duration_seconds)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {confirmHideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hide-rank-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h2
              id="hide-rank-dialog-title"
              className="font-display text-lg font-black uppercase tracking-tight text-foreground"
            >
              Hide Your Rank from Leaderboard?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Turning this off immediately removes your profile from the public leaderboard across
              Web &amp; Mobile. Turning it back on only updates after{" "}
              <strong className="text-foreground">00:00 UTC</strong> and uses 1 of your daily
              visibility changes ({changesRemaining} left today).
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmHideOpen(false)}
                className="rounded-xl border border-border bg-secondary px-4 py-2 text-xs font-bold text-foreground hover:bg-secondary/80 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmHideOpen(false);
                  void executeToggleOptIn(false);
                }}
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition"
              >
                Yes, Hide My Rank
              </button>
            </div>
          </div>
        </div>
      )}

      {!isAuthenticated && <SiteFooter />}
    </div>
  );
}

function PodiumCard({ rider, rankNum }: { rider: LeaderboardEntry; rankNum: number }) {
  const isFirst = rankNum === 1;
  const isSecond = rankNum === 2;
  const badgeColors = isFirst
    ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
    : isSecond
      ? "border-slate-300/45 bg-slate-400/15 text-slate-200"
      : "border-orange-400/50 bg-orange-500/15 text-orange-300";
  const cardBorder = isFirst
    ? "border-amber-500/60 bg-[#171C28] shadow-[0_20px_50px_-20px_rgba(245,158,11,0.4)] md:-translate-y-2"
    : isSecond
      ? "border-slate-400/35 bg-[#141822]"
      : "border-orange-500/35 bg-[#141822]";

  return (
    <Link
      to="/id/$username"
      params={{ username: rider.username }}
      className={cn(
        "rounded-3xl border p-6 transition hover:border-primary/60 flex flex-col justify-between gap-5",
        cardBorder,
      )}
    >
      <div className="flex flex-col items-center text-center gap-3">
        <div className="flex flex-col items-center gap-2">
          {isFirst && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-sm">
              <Crown className="size-3" />
              #1 Leader
            </span>
          )}
          <div className="relative z-0">
            <RevvAvatar
              src={rider.avatar_url}
              name={rider.display_name}
              frameCode={rider.equipped_frame_code}
              showVerifiedBadge={rider.is_verified_profile}
              size={isFirst ? 68 : 56}
            />
          </div>
        </div>

        <div className="min-w-0 w-full space-y-1">
          {!isFirst && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-black",
                badgeColors,
              )}
            >
              <Award className="size-3" />#{rankNum}
            </span>
          )}
          <h3 className="flex items-center justify-center gap-1.5 font-display text-lg font-black text-foreground truncate">
            <span className="truncate">{rider.display_name}</span>
            {rider.is_verified_profile && <VerifiedCheckBadge size={16} />}
          </h3>
          <p className="text-xs text-slate-300/80 truncate">@{rider.username}</p>
          {rider.primary_bike && (
            <p className="text-xs font-semibold text-primary truncate">{rider.primary_bike}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-black/25 p-3.5 text-center">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
            Distance
          </span>
          <span className="mt-0.5 block text-sm font-black tabular-nums text-primary">
            {rider.total_distance_km.toFixed(1)} km
          </span>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
            Trips
          </span>
          <span className="mt-0.5 block text-sm font-bold tabular-nums text-foreground">
            {rider.total_trips}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
            Time
          </span>
          <span className="mt-0.5 block text-sm font-bold tabular-nums text-foreground">
            {formatDurationHours(rider.total_duration_seconds)}
          </span>
        </div>
      </div>
    </Link>
  );
}
