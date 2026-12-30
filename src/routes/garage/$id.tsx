import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { buildPageSeo } from "@/lib/seo";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gauge,
  Loader2,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/revv/ConfirmDialog";
import { EditBikeModal, UpdateOdometerModal } from "@/components/garage/GarageBikeModals";
import { GarageMaintenancePanel } from "@/components/garage/GarageMaintenancePanel";
import {
  deleteGarageMotorcycle,
  fetchMyGarage,
  resolveMediaUrl,
  updateGarageMotorcycle,
  type GarageMotorcycle,
} from "@/lib/api";
import {
  fetchGarageComponents,
  fetchMaintenanceLogs,
  fetchMasterComponentsPublic,
  uploadGarageBikeImage,
  type GarageComponentItem,
  type MaintenanceLogItem,
  type MasterComponentItemPublic,
} from "@/lib/api-rider";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/garage/$id")({
  head: ({ params }) =>
    buildPageSeo({
      title: "Garage Log — REVV",
      description: "Motorcycle maintenance log, service schedule, and telemetry on REVV.",
      path: `/garage/${encodeURIComponent(params.id)}`,
      noIndex: true,
    }),
  component: GarageDetailPage,
});

const CATEGORY_META: Array<{ key: string; label: string; match: RegExp }> = [
  { key: "oil_fluids", label: "Oil & Fluids", match: /oil|coolant|fluid|flush|oli/i },
  { key: "drivetrain", label: "Drivetrain", match: /chain|sprocket|belt|cvt|clutch|gear|rantai/i },
  { key: "brakes", label: "Brakes", match: /brake|pad|caliper|rotor|rem/i },
  { key: "tires", label: "Tires", match: /tire|tyre|ban|wheel|tubeless/i },
  { key: "engine_tune", label: "Engine & Tune", match: /spark|filter|valve|throttle|inject|tune|busi/i },
  { key: "electrical", label: "Electrical", match: /battery|aki|bulb|lamp|led|ecu|wiring/i },
  { key: "suspension", label: "Suspension & Body", match: /fork|shock|suspension|bearing|body|seal/i },
  { key: "general", label: "General", match: /.*/ },
];

function classifyService(serviceType: string): string {
  for (const cat of CATEGORY_META) {
    if (cat.key === "general") continue;
    if (cat.match.test(serviceType)) return cat.key;
  }
  return "general";
}

function formatMoney(amount: number, rawCurrency?: string | null): string {
  const code = (rawCurrency || "IDR").trim().toUpperCase() || "IDR";
  const symbols: Record<string, string> = {
    IDR: "Rp",
    SGD: "S$",
    USD: "$",
    MYR: "RM",
    THB: "฿",
    JPY: "¥",
    EUR: "€",
    GBP: "£",
    AUD: "A$",
  };
  const sym = symbols[code] ?? code;
  if (code === "IDR" || code === "JPY" || code === "KRW" || code === "VND") {
    return `${sym} ${Math.round(amount).toLocaleString(code === "IDR" ? "id-ID" : "en-US")}`;
  }
  return `${sym} ${amount.toLocaleString("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function GarageDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [bike, setBike] = useState<GarageMotorcycle | null>(null);
  const [components, setComponents] = useState<GarageComponentItem[]>([]);
  const [logs, setLogs] = useState<MaintenanceLogItem[]>([]);
  const [masterComponents, setMasterComponents] = useState<MasterComponentItemPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"summary" | "detailed">("summary");
  const [chartMode, setChartMode] = useState<"monthly" | "yearly">("monthly");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("IDR");

  const [editingBike, setEditingBike] = useState<GarageMotorcycle | null>(null);
  const [odometerBike, setOdometerBike] = useState<GarageMotorcycle | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fleet = await fetchMyGarage();
      const found = fleet.find((b) => b.id === id) ?? null;
      const vType = found?.vehicle_type === "car" ? "car" : "motorbike";
      const [comps, logList, masters] = await Promise.all([
        fetchGarageComponents(id).catch(() => []),
        fetchMaintenanceLogs(id).catch(() => []),
        fetchMasterComponentsPublic(vType).catch(() => []),
      ]);
      if (!found) {
        setBike(null);
        setError("Vehicle not found in your Digital Garage.");
      } else {
        setBike(found);
      }
      setComponents(comps);
      setLogs(logList);
      setMasterComponents(masters);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load Garage Log.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, loadAll]);

  const currencies = useMemo(() => {
    const set = new Set<string>();
    for (const l of logs) {
      const code = (l.currency || "IDR").trim().toUpperCase();
      if (code) set.add(code);
    }
    return set.size > 0 ? Array.from(set) : ["IDR"];
  }, [logs]);

  useEffect(() => {
    if (!currencies.includes(selectedCurrency) && currencies[0]) {
      setSelectedCurrency(currencies[0]);
    }
  }, [currencies, selectedCurrency]);

  const dueComponents = useMemo(() => components.filter((c) => c.is_due), [components]);
  const healthyCount = components.length - dueComponents.length;

  const spendByCurrency = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of logs) {
      const code = (l.currency || "IDR").trim().toUpperCase() || "IDR";
      const val = Number(l.cost);
      if (Number.isFinite(val) && val > 0) {
        map.set(code, (map.get(code) ?? 0) + val);
      }
    }
    return Array.from(map.entries());
  }, [logs]);

  const lastLog = useMemo(() => {
    if (logs.length === 0) return null;
    return [...logs].sort((a, b) => b.service_date.localeCompare(a.service_date))[0] ?? null;
  }, [logs]);

  const chartData = useMemo(() => {
    const bucket = new Map<string, number>();
    for (const l of logs) {
      const code = (l.currency || "IDR").trim().toUpperCase() || "IDR";
      if (code !== selectedCurrency) continue;
      const val = Number(l.cost);
      if (!Number.isFinite(val) || val <= 0) continue;
      const key =
        chartMode === "monthly" ? l.service_date.slice(0, 7) : l.service_date.slice(0, 4);
      bucket.set(key, (bucket.get(key) ?? 0) + val);
    }
    return Array.from(bucket.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([period, total]) => ({ period, total: Math.round(total) }));
  }, [logs, selectedCurrency, chartMode]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    let grandTotal = 0;
    for (const l of logs) {
      const code = (l.currency || "IDR").trim().toUpperCase() || "IDR";
      if (code !== selectedCurrency) continue;
      const val = Number(l.cost);
      if (!Number.isFinite(val) || val <= 0) continue;
      const cat = classifyService(l.service_type);
      map.set(cat, (map.get(cat) ?? 0) + val);
      grandTotal += val;
    }
    return CATEGORY_META.map((c) => {
      const amount = map.get(c.key) ?? 0;
      return {
        ...c,
        amount,
        pct: grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0,
      };
    })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [logs, selectedCurrency]);

  const handleQuickAddKm = async (delta: number) => {
    if (!bike) return;
    const nextKm = bike.current_mileage + delta;
    try {
      await updateGarageMotorcycle(bike.id, { current_mileage: nextKm });
      toast.success(`Odometer updated to ${nextKm.toLocaleString()} km.`);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update odometer.");
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !bike) return;
    setUploadingPhoto(true);
    try {
      await uploadGarageBikeImage(bike.id, file);
      toast.success("Motorcycle photo updated.");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDelete = async () => {
    if (!bike) return;
    setDeleteBusy(true);
    try {
      await deleteGarageMotorcycle(bike.id);
      toast.success("Motorcycle removed from your Digital Garage.");
      void navigate({ to: "/garage" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete motorcycle.");
    } finally {
      setDeleteBusy(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-20 text-center space-y-4">
        <ShieldCheck className="mx-auto size-10 text-primary" />
        <h1 className="font-display text-2xl font-black uppercase">Sign In Required</h1>
        <p className="text-sm text-muted-foreground">Sign in to view your Garage Log.</p>
        <Link to="/login" className="btn-primary inline-flex">
          Sign In
        </Link>
      </div>
    );
  }

  if (error || !bike) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center space-y-4">
        <p className="text-sm text-destructive">{error || "Motorcycle not found."}</p>
        <Link
          to="/garage"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold hover:bg-secondary"
        >
          <ArrowLeft className="size-3.5" /> Back to Digital Garage
        </Link>
      </div>
    );
  }

  const displayName = bike.nickname || bike.series_name || bike.name || "Motorcycle";
  const imgUrl = resolveMediaUrl(bike.image_path);
  const statusBadge =
    dueComponents.length > 0
      ? { label: `DUE SOON (${dueComponents.length})`, cls: "bg-amber-500/20 text-amber-400 border-amber-500/40" }
      : { label: "ALL HEALTHY", cls: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" };

  return (
    <div className="space-y-6">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => void handlePhotoUpload(e)}
      />

      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/garage"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Digital Garage
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAll()}
            aria-label="Refresh garage log"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setEditingBike(bike)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold hover:bg-secondary"
          >
            <Pencil className="size-3.5" /> Edit / Specs
          </button>
          <button
            type="button"
            disabled={uploadingPhoto}
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
          >
            <Camera className="size-3.5" /> {uploadingPhoto ? "Uploading…" : "Photo"}
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete motorcycle"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {/* Hero Banner (mirrors mobile GarageDetailsScreen hero) */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={displayName}
            className="h-56 w-full object-cover object-center sm:h-64"
          />
        ) : (
          <div className="flex h-52 w-full items-center justify-center bg-gradient-to-br from-secondary via-card to-primary/10">
            <Wrench className="size-12 text-muted-foreground/30" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-wider backdrop-blur-md ${statusBadge.cls}`}
          >
            {dueComponents.length > 0 ? (
              <AlertTriangle className="size-3.5" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {statusBadge.label}
          </span>
          {bike.is_primary && (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/50 bg-primary/25 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white backdrop-blur-md">
              <Sparkles className="size-3" /> Primary Unit
            </span>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-white/75">
            {bike.brand_name || "Custom"} · {bike.category}
            {bike.manufacture_year ? ` · ${bike.manufacture_year}` : ""}
          </p>
          <h1 className="font-display mt-1 text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
            {displayName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/85">
            <span>{bike.series_name || bike.name}</span>
            <span>·</span>
            <span className="uppercase">{bike.transmission}</span>
            {bike.plate_number && (
              <>
                <span>·</span>
                <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] uppercase">
                  {bike.plate_number} (Private)
                </span>
              </>
            )}
            {bike.engine_spec && (
              <span className="rounded bg-white/15 px-2 py-0.5 text-[11px]">
                {bike.engine_spec}
              </span>
            )}
            {(bike.front_tire || bike.rear_tire) && (
              <span className="rounded bg-white/15 px-2 py-0.5 text-[11px]">
                Tires: {bike.front_tire || "—"} / {bike.rear_tire || "—"}
              </span>
            )}
            {(bike.tire_pressure_front || bike.tire_pressure_rear) && (
              <span className="rounded bg-white/15 px-2 py-0.5 text-[11px]">
                PSI: {bike.tire_pressure_front || "—"} / {bike.tire_pressure_rear || "—"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Segmented Tabs: SUMMARY | DETAILED (exact mobile parity) */}
      <div className="inline-flex rounded-2xl border border-border bg-card p-1">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`min-h-[40px] rounded-xl px-5 text-xs font-black uppercase tracking-wider transition ${
            activeTab === "summary"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Summary
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("detailed")}
          className={`min-h-[40px] rounded-xl px-5 text-xs font-black uppercase tracking-wider transition ${
            activeTab === "detailed"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Detailed &amp; Charts
        </button>
      </div>

      {activeTab === "summary" && (
        <div className="space-y-6">
          {/* Current Mileage Card with Quick-Add Buttons */}
          <div className="hud-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Gauge className="size-4 text-primary" /> Current Odometer
              </p>
              <div className="font-display mt-1 text-3xl font-black tabular-nums text-foreground sm:text-4xl">
                {bike.current_mileage.toLocaleString()}{" "}
                <span className="text-base font-bold text-muted-foreground">km</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[100, 500, 1000].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => void handleQuickAddKm(d)}
                  className="min-h-[40px] rounded-xl border border-primary/35 bg-primary/10 px-3.5 text-xs font-bold text-primary transition hover:bg-primary/20"
                >
                  +{d.toLocaleString()} km
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOdometerBike(bike)}
                className="min-h-[40px] rounded-xl border border-border bg-secondary px-4 text-xs font-bold text-foreground transition hover:bg-secondary/80"
              >
                Custom
              </button>
            </div>
          </div>

          {/* 2x2 Summary KPI Grid (matches mobile GarageDetailsScreen) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setActiveTab("detailed")}
              className="hud-card p-5 text-left transition hover:border-primary/40"
            >
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Next Service Due</span>
                <AlertTriangle
                  className={`size-4 ${dueComponents.length > 0 ? "text-amber-400" : "text-emerald-400"}`}
                />
              </div>
              <div className="font-display mt-2 text-2xl font-black text-foreground">
                {dueComponents.length > 0
                  ? `${dueComponents.length} Item${dueComponents.length > 1 ? "s" : ""} Due`
                  : "All On Track"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {dueComponents[0]
                  ? `Top priority: ${dueComponents[0].name}`
                  : "No overdue wear intervals right now."}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("detailed")}
              className="hud-card p-5 text-left transition hover:border-primary/40"
            >
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Last Service</span>
                <Clock className="size-4 text-sky-400" />
              </div>
              <div className="font-display mt-2 text-2xl font-black text-foreground">
                {lastLog ? lastLog.service_type : "No Logs Yet"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {lastLog
                  ? `${lastLog.service_date} · ${lastLog.mileage_at_service.toLocaleString()} km`
                  : "Log your first service to start tracking."}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("detailed")}
              className="hud-card p-5 text-left transition hover:border-primary/40"
            >
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Total Spent</span>
                <Wallet className="size-4 text-primary" />
              </div>
              <div className="font-display mt-2 text-xl font-black text-foreground space-y-0.5">
                {spendByCurrency.length > 0
                  ? spendByCurrency.map(([code, amt]) => (
                      <div key={code}>{formatMoney(amt, code)}</div>
                    ))
                  : "—"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {logs.length} recorded service{logs.length === 1 ? "" : "s"}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("detailed")}
              className="hud-card p-5 text-left transition hover:border-primary/40"
            >
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Parts Health</span>
                <CheckCircle2 className="size-4 text-emerald-400" />
              </div>
              <div className="font-display mt-2 text-2xl font-black">
                <span className="text-emerald-400">{healthyCount} Healthy</span>
                {dueComponents.length > 0 && (
                  <span className="text-amber-400"> · {dueComponents.length} Due</span>
                )}
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs text-primary">
                Open Detailed &amp; Charts <ChevronRight className="size-3.5" />
              </p>
            </button>
          </div>

          {/* Upcoming Due Checklist */}
          <div className="hud-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-black uppercase tracking-tight">
                  Upcoming Service Checklist
                </h2>
                <p className="text-xs text-muted-foreground">
                  Tracked wear parts that need attention soon or first in line.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("detailed")}
                className="rounded-xl border border-border bg-secondary px-3 py-1.5 text-xs font-semibold hover:bg-secondary/80"
              >
                Manage All
              </button>
            </div>
            {components.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No tracked wear components yet. Switch to <strong>Detailed &amp; Charts</strong> to
                start tracking parts like Engine Oil, Brake Pads, or CVT Belt.
              </p>
            ) : (
              <div className="divide-y divide-border/60">
                {(dueComponents.length > 0 ? dueComponents : components.slice(0, 4)).map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div>
                      <div className="font-bold text-foreground">{c.name}</div>
                      <div className="text-muted-foreground">
                        {c.brand_or_spec ? `${c.brand_or_spec} · ` : ""}
                        Last: {c.last_replaced_mileage.toLocaleString()} km
                        {c.next_due_mileage ? ` · Due: ${c.next_due_mileage.toLocaleString()} km` : ""}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                        c.is_due
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-emerald-500/15 text-emerald-400"
                      }`}
                    >
                      {c.is_due ? "Due Soon" : "Healthy"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "detailed" && (
        <div className="space-y-6">
          {/* Spend Chart + Category Breakdown */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="hud-card p-6 space-y-4 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-black uppercase tracking-tight">
                    Maintenance Spend
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Grouped by {chartMode === "monthly" ? "month" : "year"} ({selectedCurrency})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {currencies.length > 1 && (
                    <select
                      aria-label="Chart currency"
                      value={selectedCurrency}
                      onChange={(e) => setSelectedCurrency(e.target.value)}
                      className="rounded-lg border border-border bg-secondary px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {currencies.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setChartMode("monthly")}
                      className={`rounded-md px-2.5 py-1 ${
                        chartMode === "monthly"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMode("yearly")}
                      className={`rounded-md px-2.5 py-1 ${
                        chartMode === "yearly"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>
              </div>

              {chartData.length === 0 ? (
                <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                  Record a service with cost to view spend trends.
                </div>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="period"
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(value: unknown) => [
                          formatMoney(Number(value) || 0, selectedCurrency),
                          "Spend",
                        ]}
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "var(--popover-foreground)",
                        }}
                      />
                      <Bar dataKey="total" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="hud-card p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-black uppercase tracking-tight">
                  Category Breakdown
                </h2>
                <p className="text-xs text-muted-foreground">
                  Spend share by maintenance category ({selectedCurrency})
                </p>
              </div>
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-muted-foreground">No spend data yet.</p>
              ) : (
                <div className="space-y-3">
                  {categoryBreakdown.map((cat) => (
                    <div key={cat.key} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span>{cat.label}</span>
                        <span className="text-muted-foreground">
                          {formatMoney(cat.amount, selectedCurrency)} ({cat.pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${Math.max(4, cat.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Full Wear Components & Service History Log Panel */}
          <div className="hud-card p-6">
            <h2 className="font-display text-lg font-black uppercase tracking-tight">
              Components &amp; Service History
            </h2>
            <p className="text-xs text-muted-foreground">
              Track wear intervals, set reminders, and manage your complete maintenance ledger.
            </p>
            <GarageMaintenancePanel
              garageId={bike.id}
              currentMileage={bike.current_mileage}
              transmissionType={bike.transmission}
              masterComponents={masterComponents}
              initialComponents={components}
              initialLogs={logs}
              onRefreshParent={loadAll}
              onError={(msg) => toast.error(msg)}
              onNotice={(msg) => toast.success(msg)}
            />
          </div>
        </div>
      )}

      <UpdateOdometerModal
        bike={odometerBike}
        onClose={() => setOdometerBike(null)}
        onUpdated={async (km) => {
          toast.success(`Odometer updated to ${km.toLocaleString()} km.`);
          await loadAll();
        }}
        onError={(message) => toast.error(message)}
      />

      <EditBikeModal
        bike={editingBike}
        onClose={() => setEditingBike(null)}
        onSaved={async () => {
          toast.success("Motorcycle updated.");
          await loadAll();
        }}
        onError={(message) => toast.error(message)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Remove Motorcycle"
        message={`Remove ${displayName} from your Digital Garage?`}
        confirmLabel="Remove Bike"
        destructive
        busy={deleteBusy}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
