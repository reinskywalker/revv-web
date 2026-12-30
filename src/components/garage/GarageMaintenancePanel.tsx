import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Pencil, Plus, RefreshCw, Trash2, Wrench } from "lucide-react";
import { ConfirmDialog } from "@/components/revv/ConfirmDialog";
import { ModalShell } from "@/components/revv/ModalShell";
import {
  createMaintenanceLog,
  deleteGarageComponent,
  deleteMaintenanceLog,
  fetchGarageComponents,
  fetchMaintenanceLogs,
  updateGarageComponent,
  updateMaintenanceLog,
  upsertGarageComponent,
  type GarageComponentItem,
  type MaintenanceLogItem,
  type MasterComponentItemPublic,
} from "@/lib/api-rider";
import { formatThousandsDot, parseThousandsDot } from "@/lib/number-format";

const SERVICE_CURRENCIES = [
  "IDR",
  "SGD",
  "USD",
  "MYR",
  "THB",
  "JPY",
  "EUR",
  "GBP",
  "AUD",
  "VND",
  "PHP",
  "KRW",
  "CNY",
  "CHF",
  "CAD",
  "NZD",
  "INR",
] as const;

const CURRENCY_SYMBOLS: Record<string, string> = {
  IDR: "Rp",
  SGD: "S$",
  USD: "$",
  MYR: "RM",
  THB: "฿",
  JPY: "¥",
  EUR: "€",
  GBP: "£",
  AUD: "A$",
  VND: "₫",
  PHP: "₱",
  KRW: "₩",
  CNY: "CN¥",
  CHF: "CHF",
  CAD: "C$",
  NZD: "NZ$",
  INR: "₹",
};

const ZERO_DECIMAL_CURRENCIES = new Set(["IDR", "JPY", "KRW", "VND"]);

function formatServiceCost(amount: number, rawCurrency?: string | null): string {
  const code = (rawCurrency || "IDR").trim().toUpperCase() || "IDR";
  const sym = CURRENCY_SYMBOLS[code] ?? code;
  if (ZERO_DECIMAL_CURRENCIES.has(code)) {
    const locale = code === "IDR" ? "id-ID" : "en-US";
    return `${sym} ${Math.round(amount).toLocaleString(locale)}`;
  }
  const isWhole = Math.abs(amount - Math.trunc(amount)) < 0.005;
  return `${sym} ${amount.toLocaleString("en-US", {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  })}`;
}

function normalizeCostInput(raw: string, rawCurrency?: string | null): string {
  const trimmed = raw.trim();
  if (!trimmed) return "0";
  const code = (rawCurrency || "IDR").trim().toUpperCase() || "IDR";
  if (ZERO_DECIMAL_CURRENCIES.has(code)) {
    return String(parseThousandsDot(trimmed));
  }
  const normalized = /^\d{1,3}(\.\d{3})+$/.test(trimmed)
    ? String(parseThousandsDot(trimmed))
    : trimmed.replace(/,/g, "");
  const num = Number(normalized);
  return Number.isFinite(num) && num >= 0 ? String(num) : "0";
}

interface GarageMaintenancePanelProps {
  garageId: string;
  currentMileage: number;
  transmissionType?: string | null;
  masterComponents: MasterComponentItemPublic[];
  initialComponents?: GarageComponentItem[];
  initialLogs?: MaintenanceLogItem[];
  onRefreshParent?: () => Promise<void>;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}

export function GarageMaintenancePanel({
  garageId,
  currentMileage,
  transmissionType,
  masterComponents,
  initialComponents,
  initialLogs,
  onRefreshParent,
  onError,
  onNotice,
}: GarageMaintenancePanelProps) {
  const hasParentSnapshot = initialComponents !== undefined && initialLogs !== undefined;
  const [components, setComponents] = useState<GarageComponentItem[]>(initialComponents ?? []);
  const [logs, setLogs] = useState<MaintenanceLogItem[]>(initialLogs ?? []);
  const [loading, setLoading] = useState(!hasParentSnapshot);
  const [subTab, setSubTab] = useState<"wear" | "logs">("wear");
  const [showAddWear, setShowAddWear] = useState(false);
  const [showAddLog, setShowAddLog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "component"; id: string; label: string }
    | { kind: "log"; id: string; label: string }
    | null
  >(null);

  // Wear interval form
  const [componentId, setComponentId] = useState<number>(() => masterComponents[0]?.id ?? 0);
  const [brandOrSpec, setBrandOrSpec] = useState("");
  const [replacedMileage, setReplacedMileage] = useState(formatThousandsDot(currentMileage));
  const [customIntervalKm, setCustomIntervalKm] = useState("");
  const [customIntervalMonths, setCustomIntervalMonths] = useState("");
  const [compPrice, setCompPrice] = useState("");

  // Edit modals for component / service log
  const [editingComp, setEditingComp] = useState<GarageComponentItem | null>(null);
  const [editCompBrand, setEditCompBrand] = useState("");
  const [editCompReplacedKm, setEditCompReplacedKm] = useState("");
  const [editCompIntervalKm, setEditCompIntervalKm] = useState("");
  const [editCompIntervalMonths, setEditCompIntervalMonths] = useState("");
  const [editCompPrice, setEditCompPrice] = useState("");
  const [editCompReminder, setEditCompReminder] = useState(true);

  const [editingLog, setEditingLog] = useState<MaintenanceLogItem | null>(null);
  const [editLogType, setEditLogType] = useState("");
  const [editLogPart, setEditLogPart] = useState("");
  const [editLogKm, setEditLogKm] = useState("");
  const [editLogIntervalKm, setEditLogIntervalKm] = useState("");
  const [editLogIntervalMonths, setEditLogIntervalMonths] = useState("");
  const [editLogCost, setEditLogCost] = useState("");
  const [editLogCurrency, setEditLogCurrency] = useState("IDR");
  const [editLogWorkshop, setEditLogWorkshop] = useState("");
  const [editLogNotes, setEditLogNotes] = useState("");

  // Maintenance log form
  const [serviceType, setServiceType] = useState("Routine Service");
  const [partBrand, setPartBrand] = useState("");
  const [serviceMileage, setServiceMileage] = useState(formatThousandsDot(currentMileage));
  const [logIntervalKm, setLogIntervalKm] = useState("");
  const [logIntervalMonths, setLogIntervalMonths] = useState("");
  const [cost, setCost] = useState("");
  const [currency, setCurrency] = useState("IDR");
  const [workshop, setWorkshop] = useState("");
  const [notes, setNotes] = useState("");

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const filteredMaster = useMemo(
    () =>
      masterComponents.filter((m) => {
        if (!transmissionType || m.applicable_transmission.length === 0) return true;
        return m.applicable_transmission.some(
          (t) => t.toLowerCase() === transmissionType.toLowerCase(),
        );
      }),
    [masterComponents, transmissionType],
  );

  useEffect(() => {
    const first = filteredMaster[0];
    if (!componentId && first) {
      setComponentId(first.id);
    }
  }, [componentId, filteredMaster]);

  useEffect(() => {
    if (initialComponents !== undefined) setComponents(initialComponents);
    if (initialLogs !== undefined) setLogs(initialLogs);
  }, [initialComponents, initialLogs]);

  const loadData = useCallback(async () => {
    if (onRefreshParent) {
      await onRefreshParent();
      return;
    }
    setLoading(true);
    try {
      const [compList, logList] = await Promise.all([
        fetchGarageComponents(garageId),
        fetchMaintenanceLogs(garageId),
      ]);
      setComponents(compList);
      setLogs(logList);
    } catch (err) {
      onErrorRef.current(err instanceof Error ? err.message : "Failed to load maintenance data.");
    } finally {
      setLoading(false);
    }
  }, [garageId, onRefreshParent]);

  useEffect(() => {
    if (!hasParentSnapshot) {
      void loadData();
    }
  }, [hasParentSnapshot, loadData]);

  async function handleSaveComponent(e: React.FormEvent) {
    e.preventDefault();
    if (!componentId) {
      onError("Please select a wear component.");
      return;
    }
    setBusy(true);
    try {
      await upsertGarageComponent(garageId, {
        component_id: componentId,
        ...(brandOrSpec.trim() ? { brand_or_spec: brandOrSpec.trim() } : {}),
        last_replaced_mileage: parseThousandsDot(replacedMileage),
        ...(customIntervalKm ? { custom_interval_km: parseThousandsDot(customIntervalKm) } : {}),
        ...(customIntervalMonths ? { custom_interval_months: Number(customIntervalMonths) } : {}),
        ...(compPrice ? { price: parseThousandsDot(compPrice) } : {}),
        is_reminder_enabled: true,
      });
      setBrandOrSpec("");
      setCustomIntervalKm("");
      setCustomIntervalMonths("");
      setCompPrice("");
      setShowAddWear(false);
      onNotice("Wear interval saved.");
      await loadData();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save wear interval.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveLog(e: React.FormEvent) {
    e.preventDefault();
    if (!serviceType.trim()) {
      onError("Service type is required.");
      return;
    }
    setBusy(true);
    try {
      await createMaintenanceLog(garageId, {
        service_type: serviceType.trim(),
        ...(partBrand.trim() ? { part_name_or_brand: partBrand.trim() } : {}),
        mileage_at_service: parseThousandsDot(serviceMileage),
        ...(logIntervalKm ? { custom_interval_km: parseThousandsDot(logIntervalKm) } : {}),
        ...(logIntervalMonths ? { custom_interval_months: Number(logIntervalMonths) } : {}),
        ...(cost.trim() ? { cost: normalizeCostInput(cost, currency) } : {}),
        currency,
        ...(workshop.trim() ? { workshop_name: workshop.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      setPartBrand("");
      setLogIntervalKm("");
      setLogIntervalMonths("");
      setCost("");
      setWorkshop("");
      setNotes("");
      setShowAddLog(false);
      onNotice("Maintenance log recorded.");
      await loadData();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to record maintenance log.");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      if (deleteTarget.kind === "component") {
        await deleteGarageComponent(garageId, deleteTarget.id);
        onNotice("Record removed.");
        await loadData();
      } else {
        await deleteMaintenanceLog(garageId, deleteTarget.id);
        onNotice("Record removed.");
        await loadData();
      }
      setDeleteTarget(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete record.");
    } finally {
      setBusy(false);
    }
  }

  const dueCount = components.filter((c) => c.is_due).length;
  const healthyCount = components.length - dueCount;

  const spendByCurrency = useMemo(() => {
    const totals = new Map<string, number>();
    for (const log of logs) {
      const code = (log.currency || "IDR").trim().toUpperCase() || "IDR";
      const val = Number(log.cost);
      if (Number.isFinite(val) && val > 0) {
        totals.set(code, (totals.get(code) ?? 0) + val);
      }
    }
    return Array.from(totals.entries());
  }, [logs]);

  const servicePresets = useMemo(() => {
    const tx = (transmissionType || "").toLowerCase();
    const base = [
      { label: "Oil & Filter", months: "3", km: "3000" },
      { label: "Brake Pads & Fluid", months: "6", km: "8000" },
      { label: "Tire Swap", months: "12", km: "15000" },
      { label: "Spark Plug & Filter", months: "6", km: "8000" },
      { label: "Coolant Flush", months: "12", km: "12000" },
      { label: "Battery & Electrical", months: "12", km: "" },
    ];
    if (tx === "matic") {
      return [
        ...base.slice(0, 1),
        { label: "CVT & V-Belt", months: "6", km: "8000" },
        { label: "Gear Oil", months: "4", km: "4000" },
        ...base.slice(1),
      ];
    }
    return [
      ...base.slice(0, 1),
      { label: "Chain & Sprocket", months: "6", km: "10000" },
      { label: "Clutch Plates", months: "12", km: "15000" },
      ...base.slice(1),
    ];
  }, [transmissionType]);

  return (
    <div className="mt-4 pt-4 border-t border-border/70 space-y-3">
      {/* Mobile-parity Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="rounded-xl border border-border/70 bg-secondary/25 px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Parts Health
          </div>
          <div className="mt-0.5 text-xs font-bold text-foreground">
            <span className="text-emerald-500">{healthyCount} Healthy</span>
            {dueCount > 0 ? <span className="text-amber-500"> · {dueCount} Due</span> : null}
          </div>
        </div>
        <div className="rounded-xl border border-border/70 bg-secondary/25 px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Total Spent
          </div>
          <div className="mt-0.5 text-xs font-bold text-foreground">
            {spendByCurrency.length > 0
              ? spendByCurrency
                  .map(([code, amt]) => formatServiceCost(amt, code))
                  .join(" · ")
              : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-border/70 bg-secondary/25 px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Service Records
          </div>
          <div className="mt-0.5 text-xs font-bold text-foreground">
            {logs.length} {logs.length === 1 ? "log" : "logs"}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-border bg-secondary/30 p-0.5">
          <button
            type="button"
            onClick={() => setSubTab("wear")}
            className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              subTab === "wear"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Wear Intervals ({components.length}){dueCount > 0 ? ` · ${dueCount} Due` : ""}
          </button>
          <button
            type="button"
            onClick={() => setSubTab("logs")}
            className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              subTab === "logs"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Service Logs ({logs.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            aria-label="Refresh maintenance records"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="size-3.5" />
          </button>
          {subTab === "wear" ? (
            <button
              type="button"
              onClick={() => setShowAddWear((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
            >
              <Plus className="size-3.5" /> Track Part
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddLog((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
            >
              <Wrench className="size-3.5" /> Add Service
            </button>
          )}
        </div>
      </div>

      {subTab === "wear" && showAddWear && (
        <form
          onSubmit={(e) => void handleSaveComponent(e)}
          className="rounded-xl border border-border bg-secondary/20 p-3 space-y-2.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <select
              aria-label="Component"
              value={componentId}
              onChange={(e) => setComponentId(Number(e.target.value))}
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            >
              {filteredMaster.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <input
              value={brandOrSpec}
              onChange={(e) => setBrandOrSpec(e.target.value)}
              placeholder="Brand / spec (optional)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <input
              type="text"
              inputMode="numeric"
              value={replacedMileage}
              onChange={(e) => setReplacedMileage(formatThousandsDot(e.target.value))}
              placeholder="Replaced at km (e.g. 3.000)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                value={customIntervalKm}
                onChange={(e) => setCustomIntervalKm(formatThousandsDot(e.target.value))}
                placeholder="Every km"
                className="w-1/2 min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
              />
              <input
                type="number"
                min={1}
                value={customIntervalMonths}
                onChange={(e) => setCustomIntervalMonths(e.target.value)}
                placeholder="Months"
                className="w-1/2 min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
              />
            </div>
            <input
              type="text"
              inputMode="numeric"
              value={compPrice}
              onChange={(e) => setCompPrice(formatThousandsDot(e.target.value))}
              placeholder="Price Rp (optional)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddWear(false)}
              className="min-h-[36px] rounded-full border border-border px-3 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[36px] rounded-full bg-primary text-primary-foreground px-4 text-xs font-semibold disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save Interval"}
            </button>
          </div>
        </form>
      )}

      {subTab === "logs" && showAddLog && (
        <form
          onSubmit={(e) => void handleSaveLog(e)}
          className="rounded-xl border border-border bg-secondary/20 p-3 space-y-2.5"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
              Quick-Fill:
            </span>
            {servicePresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setServiceType(preset.label);
                  if (preset.km) setLogIntervalKm(formatThousandsDot(preset.km));
                  if (preset.months) setLogIntervalMonths(preset.months);
                }}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition hover:border-primary/50 hover:text-primary"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <input
              required
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              placeholder="Service type (e.g. Oil Change)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <input
              value={partBrand}
              onChange={(e) => setPartBrand(e.target.value)}
              placeholder="Parts / oil brand"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <input
              type="text"
              inputMode="numeric"
              value={serviceMileage}
              onChange={(e) => setServiceMileage(formatThousandsDot(e.target.value))}
              placeholder="Mileage km (e.g. 3.000)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <div className="flex gap-1.5">
              <select
                aria-label="Service currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-h-[40px] w-20 rounded-lg border border-border bg-card px-2 text-xs text-foreground"
              >
                {SERVICE_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              <input
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder={currency === "IDR" ? "Cost (e.g. 250000)" : `Cost (${currency})`}
                className="min-h-[40px] flex-1 min-w-0 rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={logIntervalKm}
              onChange={(e) => setLogIntervalKm(formatThousandsDot(e.target.value))}
              placeholder="Next every km"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <input
              type="number"
              min={1}
              value={logIntervalMonths}
              onChange={(e) => setLogIntervalMonths(e.target.value)}
              placeholder="Next every months"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <input
              value={workshop}
              onChange={(e) => setWorkshop(e.target.value)}
              placeholder="Workshop / dealer (optional)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddLog(false)}
              className="min-h-[36px] rounded-full border border-border px-3 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[36px] rounded-full bg-primary text-primary-foreground px-4 text-xs font-semibold disabled:opacity-50"
            >
              {busy ? "Saving…" : "Record Service"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-16 rounded-xl bg-secondary/20 animate-pulse" />
      ) : subTab === "wear" ? (
        components.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">
            No wear intervals tracked yet. Track oil, tires, or chain intervals above.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {components.map((comp) => {
              const intervalKm = comp.interval_km ?? 0;
              const usedKm = Math.max(
                0,
                (comp.current_mileage || currentMileage) - comp.last_replaced_mileage,
              );
              const rawFraction = comp.is_due
                ? 1
                : intervalKm > 0
                  ? Math.min(1, Math.max(0, usedKm / intervalKm))
                  : 0.12;
              const pct = Math.round(rawFraction * 100);
              const remainingKm = intervalKm > 0 ? Math.max(0, intervalKm - usedKm) : null;
              const barColor = comp.is_due
                ? "bg-red-500"
                : rawFraction >= 0.75
                  ? "bg-amber-400"
                  : "bg-emerald-500";
              return (
                <div
                  key={comp.id}
                  className={`rounded-xl border px-3 py-2.5 flex flex-col gap-2 transition hover:border-primary/40 ${
                    comp.is_due
                      ? "border-red-500/40 bg-red-500/5"
                      : "border-border/70 bg-secondary/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        {comp.is_due && (
                          <AlertTriangle className="size-3.5 text-red-400 shrink-0" />
                        )}
                        <span className="truncate">{comp.name}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            comp.is_due
                              ? "bg-red-500/15 text-red-400"
                              : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {comp.is_due ? "Overdue" : "Healthy"}
                        </span>
                      </div>
                      {comp.brand_or_spec && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          {comp.brand_or_spec}
                        </p>
                      )}
                      <p className="text-[11px] text-muted-foreground">
                        Last {comp.last_replaced_mileage.toLocaleString("id-ID")} km
                        {typeof comp.interval_km === "number"
                          ? ` · Every ${comp.interval_km.toLocaleString("id-ID")} km`
                          : ""}
                        {(() => {
                          const priceNum = Number(comp.price ?? 0);
                          return Number.isFinite(priceNum) && priceNum > 0
                            ? ` · Rp ${Math.round(priceNum).toLocaleString("id-ID")}`
                            : "";
                        })()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingComp(comp);
                          setEditCompBrand(comp.brand_or_spec || "");
                          setEditCompReplacedKm(formatThousandsDot(comp.last_replaced_mileage));
                          setEditCompIntervalKm(
                            comp.interval_km ? formatThousandsDot(comp.interval_km) : "",
                          );
                          setEditCompIntervalMonths(
                            comp.interval_months ? String(comp.interval_months) : "",
                          );
                          const priceNum = Number(comp.price ?? 0);
                          setEditCompPrice(
                            Number.isFinite(priceNum) && priceNum > 0
                              ? formatThousandsDot(Math.round(priceNum))
                              : "",
                          );
                          setEditCompReminder(comp.is_reminder_enabled);
                        }}
                        aria-label={`Edit ${comp.name}`}
                        className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:text-primary"
                        title="Edit Interval"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            kind: "component",
                            id: comp.id,
                            label: comp.name,
                          })
                        }
                        aria-label={`Remove ${comp.name}`}
                        className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span className={comp.is_due ? "text-red-400" : "text-emerald-400"}>
                        {comp.is_due
                          ? "Service overdue"
                          : remainingKm !== null
                            ? `${remainingKm.toLocaleString("id-ID")} km remaining`
                            : "On track"}
                      </span>
                      <span className="text-muted-foreground">{pct}% used</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-border/60 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : logs.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No service logs recorded yet.</p>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5 flex items-start justify-between gap-2 transition hover:border-primary/40"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs font-semibold text-foreground">
                  {log.service_type}
                  {log.part_name_or_brand ? ` — ${log.part_name_or_brand}` : ""}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {log.service_date.slice(0, 10)} · {log.mileage_at_service.toLocaleString("id-ID")}{" "}
                  km
                  {log.custom_interval_km
                    ? ` · Every ${log.custom_interval_km.toLocaleString("id-ID")} km`
                    : ""}
                  {log.workshop_name ? ` · ${log.workshop_name}` : ""}
                </div>
                {log.notes && <p className="text-[11px] text-muted-foreground">{log.notes}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {Number.isFinite(Number(log.cost)) && Number(log.cost) > 0 && (
                  <span className="text-xs font-bold tabular-nums text-emerald-400">
                    {formatServiceCost(Number(log.cost), log.currency)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingLog(log);
                    setEditLogType(log.service_type);
                    setEditLogPart(log.part_name_or_brand || "");
                    setEditLogKm(formatThousandsDot(log.mileage_at_service));
                    setEditLogIntervalKm(
                      log.custom_interval_km ? formatThousandsDot(log.custom_interval_km) : "",
                    );
                    setEditLogIntervalMonths(
                      log.custom_interval_months ? String(log.custom_interval_months) : "",
                    );
                    setEditLogCost(log.cost || "");
                    setEditLogCurrency((log.currency || "IDR").toUpperCase());
                    setEditLogWorkshop(log.workshop_name || "");
                    setEditLogNotes(log.notes || "");
                  }}
                  className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:text-primary"
                  title="Edit Log"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ kind: "log", id: log.id, label: log.service_type })
                  }
                  aria-label={`Delete ${log.service_type}`}
                  className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Component Modal */}
      {editingComp && (
        <ModalShell
          open
          onClose={() => setEditingComp(null)}
          title={
            <h4 className="font-display text-sm font-bold uppercase">Edit {editingComp.name}</h4>
          }
          maxWidthClass="max-w-md"
          panelClassName="p-5 space-y-3"
        >
          <input
            value={editCompBrand}
            onChange={(e) => setEditCompBrand(e.target.value)}
            placeholder="Brand / spec"
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
          />
          <input
            value={editCompReplacedKm}
            onChange={(e) => setEditCompReplacedKm(formatThousandsDot(e.target.value))}
            placeholder="Last replaced mileage (km)"
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={editCompIntervalKm}
              onChange={(e) => setEditCompIntervalKm(formatThousandsDot(e.target.value))}
              placeholder="Every km (e.g. 3.000)"
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
            <input
              type="number"
              value={editCompIntervalMonths}
              onChange={(e) => setEditCompIntervalMonths(e.target.value)}
              placeholder="Every months"
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
          </div>
          <input
            value={editCompPrice}
            onChange={(e) => setEditCompPrice(formatThousandsDot(e.target.value))}
            placeholder="Price Rp (optional)"
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
          />
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={editCompReminder}
              onChange={(e) => setEditCompReminder(e.target.checked)}
            />
            <span>Enable Push Reminder (FCM)</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingComp(null)}
              className="rounded-lg border border-border px-3 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await updateGarageComponent(garageId, editingComp.id, {
                  brand_or_spec: editCompBrand.trim(),
                  last_replaced_mileage: parseThousandsDot(editCompReplacedKm),
                  ...(editCompIntervalKm
                    ? { custom_interval_km: parseThousandsDot(editCompIntervalKm) }
                    : {}),
                  ...(editCompIntervalMonths
                    ? { custom_interval_months: Number(editCompIntervalMonths) }
                    : {}),
                  ...(editCompPrice ? { price: parseThousandsDot(editCompPrice) } : {}),
                  is_reminder_enabled: editCompReminder,
                });
                setEditingComp(null);
                onNotice("Component interval updated.");
                await loadData();
              }}
              className="btn-primary px-4 py-1.5 text-xs"
            >
              Save
            </button>
          </div>
        </ModalShell>
      )}

      {/* Edit Service Log Modal */}
      {editingLog && (
        <ModalShell
          open
          onClose={() => setEditingLog(null)}
          title={<h4 className="font-display text-sm font-bold uppercase">Edit Service Log</h4>}
          maxWidthClass="max-w-md"
          panelClassName="p-5 space-y-3"
        >
          <input
            value={editLogType}
            onChange={(e) => setEditLogType(e.target.value)}
            placeholder="Service type"
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
          />
          <input
            value={editLogPart}
            onChange={(e) => setEditLogPart(e.target.value)}
            placeholder="Parts / oil brand"
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              value={editLogKm}
              onChange={(e) => setEditLogKm(formatThousandsDot(e.target.value))}
              placeholder="Odometer"
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
            <input
              value={editLogIntervalKm}
              onChange={(e) => setEditLogIntervalKm(formatThousandsDot(e.target.value))}
              placeholder="Every km"
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
            <input
              type="number"
              value={editLogIntervalMonths}
              onChange={(e) => setEditLogIntervalMonths(e.target.value)}
              placeholder="Months"
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex gap-1.5">
              <select
                aria-label="Edit service currency"
                value={editLogCurrency}
                onChange={(e) => setEditLogCurrency(e.target.value)}
                className="w-20 rounded-lg border border-border bg-secondary/40 px-2 py-2 text-xs"
              >
                {Array.from(new Set([...SERVICE_CURRENCIES, editLogCurrency])).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              <input
                value={editLogCost}
                onChange={(e) => setEditLogCost(e.target.value)}
                placeholder={`Cost (${editLogCurrency})`}
                className="flex-1 min-w-0 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
              />
            </div>
            <input
              value={editLogWorkshop}
              onChange={(e) => setEditLogWorkshop(e.target.value)}
              placeholder="Workshop"
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={editLogNotes}
            onChange={(e) => setEditLogNotes(e.target.value)}
            placeholder="Notes"
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingLog(null)}
              className="rounded-lg border border-border px-3 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await updateMaintenanceLog(garageId, editingLog.id, {
                  service_type: editLogType.trim(),
                  part_name_or_brand: editLogPart.trim(),
                  mileage_at_service: parseThousandsDot(editLogKm),
                  ...(editLogIntervalKm
                    ? { custom_interval_km: parseThousandsDot(editLogIntervalKm) }
                    : {}),
                  ...(editLogIntervalMonths
                    ? { custom_interval_months: Number(editLogIntervalMonths) }
                    : {}),
                  cost: normalizeCostInput(editLogCost, editLogCurrency),
                  currency: editLogCurrency,
                  workshop_name: editLogWorkshop.trim(),
                  notes: editLogNotes.trim(),
                });
                setEditingLog(null);
                onNotice("Service log updated.");
                await loadData();
              }}
              className="btn-primary px-4 py-1.5 text-xs"
            >
              Save Log
            </button>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Maintenance Record"
        message={`Remove "${deleteTarget?.label ?? "this record"}" from this bike's maintenance log?`}
        confirmLabel="Remove"
        destructive
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
