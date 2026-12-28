import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Clock,
  Compass,
  Gauge,
  Globe,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/ui/chart-card";
import { RequireRole } from "@/components/revv/RequireRole";
import {
  type AdminAnalyticsResponse,
  fetchAdminAnalytics,
  type UserTelemetryMetricItem,
} from "@/lib/api";
import { formatDateTime as formatShortDate, formatRelativeTime } from "@/lib/date";
import { cn, isAdminRole } from "@/lib/utils";
import { buildPageSeo } from "@/lib/seo";

export const Route = createFileRoute("/analytics")({
  head: () =>
    buildPageSeo({
      title: "Data Science & Telemetry Analytics — REVV Admin",
      description:
        "Administrator analytics, DAU/WAU/MAU cohorts, ride distance distributions, and user login telemetry.",
      path: "/analytics",
      noIndex: true,
    }),
  component: AdminAnalyticsPageGuard,
});

function AdminAnalyticsPageGuard() {
  return (
    <RequireRole
      allowed={isAdminRole}
      loadingFallback={
        <div className="space-y-4">
          <div className="h-32 rounded-2xl border border-border bg-card animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-28 rounded-2xl border border-border bg-card animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <AdminAnalyticsPage />
    </RequireRole>
  );
}

type UserSortKey = "last_active" | "last_login" | "logins" | "distance" | "trips";

function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<UserSortKey>("last_active");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminAnalytics();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const filteredUsers = useMemo(() => {
    const list = [...(data?.user_metrics ?? [])];
    list.sort((a, b) => {
      if (sortBy === "last_login") {
        return new Date(b.last_login_at || 0).getTime() - new Date(a.last_login_at || 0).getTime();
      }
      if (sortBy === "logins") return b.login_count - a.login_count;
      if (sortBy === "distance") return b.total_distance_km - a.total_distance_km;
      if (sortBy === "trips") return b.total_trips - a.total_trips;
      return new Date(b.last_active_at || 0).getTime() - new Date(a.last_active_at || 0).getTime();
    });
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) =>
        u.display_name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.last_device_model || "").toLowerCase().includes(q) ||
        (u.last_login_city || "").toLowerCase().includes(q) ||
        (u.last_login_country || "").toLowerCase().includes(q),
    );
  }, [data?.user_metrics, search, sortBy]);

  const s = data?.summary;
  const totalBucketTrips = Math.max(
    1,
    (data?.distance_buckets ?? []).reduce((acc, b) => acc + b.count, 0),
  );

  return (
    <div className="space-y-7 pb-16">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            <BarChart3 className="size-3.5" />
            <span>Telemetry &amp; Rider Insights</span>
          </div>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-foreground">
            Rider Analytics &amp; Device Telemetry
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground leading-relaxed">
            Cohort engagement (DAU/WAU/MAU), distance patterns, riding hours, encrypted city-only
            login regions, and zero-overhead hardware diagnostics.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAnalytics()}
          disabled={loading}
          className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-xl border border-border bg-secondary/70 px-4 py-2.5 text-[13px] font-semibold text-foreground transition hover:bg-secondary disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading || !s ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-32 rounded-2xl border border-border bg-card animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Summary Grid — spacious 3-col desktop layout so values & subtitles never clip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <KpiCard
              icon={Users}
              label="Active Riders (DAU)"
              value={String(s.active_24h)}
              sub={`WAU: ${s.active_7d} riders · MAU: ${s.active_30d} riders`}
              accent="text-primary"
              badgeBg="bg-primary/12"
            />
            <KpiCard
              icon={Activity}
              label="Stickiness (DAU / MAU)"
              value={`${s.dau_mau_pct.toFixed(1)}%`}
              sub={`+${s.new_users_7d} new in 7d · ${s.total_users} total accounts`}
              accent="text-emerald-400"
              badgeBg="bg-emerald-500/12"
            />
            <KpiCard
              icon={Compass}
              label="Total Ride Distance"
              value={`${s.total_distance_km.toLocaleString()} km`}
              sub={`${s.total_trips} verified GPS trips logged`}
              accent="text-amber-400"
              badgeBg="bg-amber-500/12"
            />
            <KpiCard
              icon={Clock}
              label="Total Ride Hours"
              value={`${s.total_duration_hours.toFixed(1)} h`}
              sub={`Average ${s.avg_trip_distance_km} km · ${s.avg_trip_duration_min} min / trip`}
              accent="text-sky-400"
              badgeBg="bg-sky-500/12"
            />
            <KpiCard
              icon={Gauge}
              label="Fleet Avg Speed"
              value={`${s.avg_speed_kmh.toFixed(1)} km/h`}
              sub={`Peak recorded speed: ${s.max_speed_kmh.toFixed(0)} km/h`}
              accent="text-purple-400"
              badgeBg="bg-purple-500/12"
            />
            <KpiCard
              icon={TrendingUp}
              label="Social & Clubs"
              value={`${s.total_posts} Posts`}
              sub={`${s.total_clubs} active riding clubs`}
              accent="text-rose-400"
              badgeBg="bg-rose-500/12"
            />
          </div>

          {/* Charts Row 1: 14-Day Distance & Activity Trend + Distance Distribution */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <ChartCard
              title="14-Day Ride Distance & Active Riders Trend"
              description="Daily kilometers ridden vs active riders & trips (UTC)"
              className="xl:col-span-7"
              actions={
                <span className="rounded-full bg-primary/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Last 14 Days
                </span>
              }
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.daily_series.map((d) => ({ ...d, shortDay: d.day.slice(5) }))}
                    margin={{ top: 10, right: 10, left: -14, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="analyticsKmFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="shortDay"
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--popover-foreground)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="distance_km"
                      name="Distance (km)"
                      stroke="var(--primary)"
                      strokeWidth={2.25}
                      fill="url(#analyticsKmFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Trip Distance Distribution"
              description="Segmentation of rides by distance range"
              className="xl:col-span-5"
            >
              <div className="space-y-4 pt-1">
                {data.distance_buckets.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">
                    No trip segments recorded yet.
                  </p>
                ) : (
                  data.distance_buckets.map((b) => {
                    const share = Math.round((b.count / totalBucketTrips) * 100);
                    return (
                      <div key={b.label} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-3 text-[13px]">
                          <span className="font-semibold text-foreground">{b.label}</span>
                          <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                            {b.count} trips ({share}%) · {b.distance_km.toFixed(1)} km
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
                          <div
                            style={{ width: `${Math.max(4, share)}%` }}
                            className="h-full rounded-full bg-primary transition-all"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ChartCard>
          </div>

          {/* Charts Row 2: 24-Hour Riding Clock + Top Garage Brands */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <ChartCard
              title="Hourly Riding Distribution (00:00 – 23:00 WIB / GMT+7)"
              description="Peak departure hours across all recorded rides"
              className="xl:col-span-7"
            >
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.hourly_distribution.map((h) => ({
                      ...h,
                      label: `${String(h.hour_wib).padStart(2, "0")}:00`,
                    }))}
                    margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      interval={3}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--popover-foreground)",
                      }}
                    />
                    <Bar
                      dataKey="trips_count"
                      name="Trips"
                      fill="var(--success)"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <div className="xl:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">
                  Top Garage Brands
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Most registered motorcycle manufacturers across rider garages
                </p>
              </div>
              <div className="space-y-2">
                {data.top_brands.map((item) => (
                  <div
                    key={item.brand}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/35 px-3.5 py-2.5 text-[13px]"
                  >
                    <span className="font-semibold text-foreground">{item.brand}</span>
                    <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                      {item.count} bikes
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Encrypted Rider Cities + App Versions + Languages */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Encrypted City-Only Distribution */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                    <MapPin className="size-4 text-primary" />
                    <span>Rider Cities</span>
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    City-only region encrypted at rest (no GPS coordinates stored)
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                  <ShieldCheck className="size-3" />
                  E2E
                </span>
              </div>
              {(data.city_breakdown?.length ?? 0) === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center rounded-xl bg-secondary/25">
                  Cities will populate automatically on the next mobile login or 6-hour sync.
                </p>
              ) : (
                <div className="space-y-2">
                  {(data.city_breakdown ?? []).slice(0, 8).map((c) => (
                    <div
                      key={`${c.city}-${c.country}`}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 px-3.5 py-2 text-[13px]"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-semibold text-foreground truncate block">
                          {c.city}
                        </span>
                        {c.country && (
                          <span className="text-[11px] text-muted-foreground">{c.country}</span>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-primary tabular-nums">
                        {c.user_count} riders
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* App Versions */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                  <Smartphone className="size-4 text-sky-400" />
                  <span>App Versions</span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Active installed versions (helps decide Force Update cutoffs)
                </p>
              </div>
              {(data.app_version_breakdown?.length ?? 0) === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center rounded-xl bg-secondary/25">
                  No version telemetry recorded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {(data.app_version_breakdown ?? []).slice(0, 8).map((v) => (
                    <div
                      key={v.label}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 px-3.5 py-2 text-[13px]"
                    >
                      <span className="font-mono text-xs font-semibold text-foreground">
                        v{v.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums">
                        {v.count} users
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Languages / Locale */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                  <Globe className="size-4 text-amber-400" />
                  <span>Languages</span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Preferred app UI locale across active riders
                </p>
              </div>
              {(data.locale_breakdown?.length ?? 0) === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center rounded-xl bg-secondary/25">
                  Locale metrics will appear after next client sync.
                </p>
              ) : (
                <div className="space-y-2">
                  {(data.locale_breakdown ?? []).map((loc) => (
                    <div
                      key={loc.label}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 px-3.5 py-2 text-[13px]"
                    >
                      <span className="font-mono text-xs font-semibold uppercase text-foreground">
                        {loc.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-amber-400 tabular-nums">
                        {loc.count} riders
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Platform & Device Distribution */}
          {(data.platform_breakdown?.length || data.device_breakdown?.length) ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-4 rounded-2xl border border-border bg-card p-5 space-y-4">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">Platform Mix</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Android, iOS &amp; Web active rider distribution
                  </p>
                </div>
                <div className="space-y-3.5">
                  {(() => {
                    const items = data.platform_breakdown ?? [];
                    const total = Math.max(
                      1,
                      items.reduce((sum, x) => sum + x.user_count, 0),
                    );
                    return items.map((p) => {
                      const pct = Math.round((p.user_count / total) * 100);
                      return (
                        <div key={p.platform} className="space-y-1.5 text-[13px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold uppercase text-foreground">
                              {p.platform}
                            </span>
                            <span className="font-mono text-xs text-muted-foreground tabular-nums">
                              {p.user_count} ({pct}%) · {p.login_count} logins
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
                            <div
                              style={{ width: `${Math.max(4, pct)}%` }}
                              className="h-full rounded-full bg-primary"
                            />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              <div className="xl:col-span-8 rounded-2xl border border-border bg-card p-5 space-y-4">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Rider Devices &amp; OS Versions
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Top hardware models &amp; OS builds recorded on login &amp; telemetry sync
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(data.device_breakdown ?? []).map((d) => (
                    <div
                      key={`${d.platform}-${d.device_brand}-${d.device_model}-${d.device_os}`}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="text-[13px] font-semibold text-foreground truncate">
                          {d.device_model}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                          <span className="uppercase">{d.platform}</span> · {d.device_brand} ·{" "}
                          {d.device_os}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-primary tabular-nums">
                        {d.user_count} users
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* User Activity & Login Telemetry Table */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="p-5 border-b border-border flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">
                  User Login &amp; Activity Telemetry ({filteredUsers.length})
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Throttled 6-hour metadata sync &amp; encrypted city-only region with zero GPS
                  wakeup
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as UserSortKey)}
                  className="rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs font-medium text-foreground"
                >
                  <option value="last_active">Sort: Last Active</option>
                  <option value="last_login">Sort: Last Login</option>
                  <option value="logins">Sort: Login Count</option>
                  <option value="distance">Sort: Total Distance</option>
                  <option value="trips">Sort: Total Trips</option>
                </select>

                <div className="relative w-60">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter rider, email, city, device…"
                    className="w-full rounded-xl border border-border bg-secondary/40 pl-8 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="max-h-[540px] overflow-auto overscroll-contain">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                  <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    <th className="py-3 px-4">Rider</th>
                    <th className="py-3 px-4">Last Active</th>
                    <th className="py-3 px-4">City / Locale</th>
                    <th className="py-3 px-4 text-right">Logins</th>
                    <th className="py-3 px-4">Device &amp; App</th>
                    <th className="py-3 px-4 text-right">Trips</th>
                    <th className="py-3 px-4 text-right">Distance</th>
                    <th className="py-3 px-4 text-right">Peak Speed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-[13px]">
                  {filteredUsers.map((u: UserTelemetryMetricItem) => (
                    <tr key={u.id} className="hover:bg-secondary/25 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-foreground">{u.display_name}</div>
                        <div className="text-xs text-muted-foreground">
                          @{u.username} {u.email ? `· ${u.email}` : ""}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-medium text-foreground">
                          {u.last_active_at ? formatRelativeTime(u.last_active_at) : "Never"}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {formatShortDate(u.last_active_at)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {u.last_login_city || u.last_login_country ? (
                          <div className="space-y-0.5">
                            <div className="font-medium text-foreground">
                              {[u.last_login_city, u.last_login_country]
                                .filter(Boolean)
                                .join(", ")}
                            </div>
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {[
                                u.last_locale?.toUpperCase(),
                                u.last_theme_mode,
                                u.last_screen_res,
                              ]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {u.last_locale ? u.last_locale.toUpperCase() : "—"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                        <span className="font-semibold text-primary">{u.login_count}</span>
                        <span className="text-muted-foreground"> / {u.session_count}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-muted-foreground">
                        {u.last_platform || u.last_device_model || u.last_device_brand ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                              <Smartphone className="size-3.5 text-primary shrink-0" />
                              <span>{u.last_device_model || u.last_platform}</span>
                              {u.last_app_version && (
                                <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                                  v{u.last_app_version}
                                </span>
                              )}
                            </span>
                            <div className="text-[11px] text-muted-foreground">
                              {[
                                u.last_platform?.toUpperCase(),
                                u.last_device_brand,
                                u.last_device_os,
                                u.last_auth_method ? `via ${u.last_auth_method}` : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums">
                        {u.total_trips}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-primary tabular-nums">
                        {u.total_distance_km.toFixed(1)} km
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-emerald-400 tabular-nums">
                        {u.max_speed_kmh.toFixed(0)} km/h
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Login Device Audit Log */}
          {data.recent_login_logs && data.recent_login_logs.length > 0 && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="p-5 border-b border-border">
                <h2 className="font-display text-base font-bold text-foreground">
                  Recent Login Audit Log ({data.recent_login_logs.length})
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Every real sign-in across Android, iOS &amp; Web with device hardware, OS, and
                  encrypted city-only region
                </p>
              </div>
              <div className="max-h-[420px] overflow-auto overscroll-contain">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                    <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                      <th className="py-3 px-4">Time</th>
                      <th className="py-3 px-4">Rider</th>
                      <th className="py-3 px-4">Platform</th>
                      <th className="py-3 px-4">City</th>
                      <th className="py-3 px-4">Device / Model</th>
                      <th className="py-3 px-4">OS / Build</th>
                      <th className="py-3 px-4">Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-xs">
                    {data.recent_login_logs.map((log) => (
                      <tr key={log.id} className="hover:bg-secondary/25 transition-colors">
                        <td className="py-2.5 px-4 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                          {formatShortDate(log.created_at)}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-foreground">{log.display_name}</div>
                          <div className="text-[11px] text-muted-foreground">@{log.username}</div>
                        </td>
                        <td className="py-2.5 px-4 uppercase font-semibold text-foreground">
                          {log.platform}
                        </td>
                        <td className="py-2.5 px-4 text-foreground">
                          {log.login_city || log.login_country ? (
                            <span>
                              {[log.login_city, log.login_country].filter(Boolean).join(", ")}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-foreground">
                            {log.device_model || log.device_brand || "—"}
                          </div>
                          {log.device_brand && (
                            <div className="text-[11px] text-muted-foreground">
                              {log.device_brand}
                              {log.device_series ? ` · ${log.device_series}` : ""}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-muted-foreground">
                          {log.device_os || "—"}
                          {log.app_version ? ` · v${log.app_version}` : ""}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-muted-foreground">
                          {log.auth_method}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
  badgeBg,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  sub: string;
  accent: string;
  badgeBg: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-3 transition-colors hover:border-border/90">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
          {label}
        </span>
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            badgeBg,
          )}
        >
          <Icon className={cn("size-[18px]", accent)} />
        </div>
      </div>
      <div className="space-y-1">
        <div
          className={cn(
            "font-display text-2xl sm:text-[26px] font-extrabold tracking-tight leading-none whitespace-nowrap tabular-nums",
            accent,
          )}
        >
          {value}
        </div>
        <div className="text-xs text-muted-foreground leading-snug">{sub}</div>
      </div>
    </div>
  );
}
