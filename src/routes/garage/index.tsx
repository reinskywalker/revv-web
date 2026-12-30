import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bike,
  Camera,
  Check,
  ChevronRight,
  Gauge,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";
import { ConfirmDialog } from "@/components/revv/ConfirmDialog";
import { ModalShell } from "@/components/revv/ModalShell";
import { EditBikeModal, UpdateOdometerModal } from "@/components/garage/GarageBikeModals";
import {
  addGarageMotorcycle,
  deleteGarageMotorcycle,
  fetchMasterMotorcycles,
  fetchMyGarage,
  fetchPublicMasterBrands,
  resolveMediaUrl,
  type GarageMotorcycle,
  type MasterMotorcycleItem,
  type PublicMasterBrandItem,
  updateGarageMotorcycle,
} from "@/lib/api";
import { formatThousandsDot, parseThousandsDot } from "@/lib/number-format";
import { uploadGarageBikeImage } from "@/lib/api-rider";
import { useAuth } from "@/lib/auth-context";
import { getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { buildPageSeo } from "@/lib/seo";

export const Route = createFileRoute("/garage/")({
  head: () =>
    buildPageSeo({
      title: "Digital Garage — REVV",
      description:
        "Manage your motorcycle fleet, odometer, maintenance specs and machine telemetry on REVV.",
      path: "/garage",
      noIndex: true,
    }),
  component: GaragePage,
});

function GaragePage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [garage, setGarage] = useState<GarageMotorcycle[]>([]);
  const [masterBrands, setMasterBrands] = useState<PublicMasterBrandItem[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState<string>("");
  const [masterCatalog, setMasterCatalog] = useState<MasterMotorcycleItem[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const setNotice = useCallback((next: { type: "success" | "error"; message: string } | null) => {
    if (!next) return;
    if (next.type === "error") toast.error(next.message);
    else toast.success(next.message);
  }, []);

  const [editingBike, setEditingBike] = useState<GarageMotorcycle | null>(null);
  const [odometerBike, setOdometerBike] = useState<GarageMotorcycle | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GarageMotorcycle | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [uploadingPhotoId, setUploadingPhotoId] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [photoTargetId, setPhotoTargetId] = useState<string | null>(null);

  // Form state
  const [selectedMasterBikeId, setSelectedMasterBikeId] = useState<string>("");
  const [bikeBrandManual, setBikeBrandManual] = useState("");
  const [vehicleType, setVehicleType] = useState<"motorbike" | "car">("motorbike");
  const [bikeTaxDueDate, setBikeTaxDueDate] = useState("");
  const [bikeSeriesManual, setBikeSeriesManual] = useState("");
  const [bikeNickname, setBikeNickname] = useState("");
  const [bikeYear, setBikeYear] = useState("");
  const [bikeMileage, setBikeMileage] = useState("0");
  const [bikePlate, setBikePlate] = useState("");
  const [bikeTransmission, setBikeTransmission] = useState("matic");
  const [bikeCategory, setBikeCategory] = useState("scooter");
  const [bikePrimary, setBikePrimary] = useState(false);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 101 }, (_, i) => currentYear - i);

  const loadGarageData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const [gar, brands] = await Promise.all([
        fetchMyGarage(),
        fetchPublicMasterBrands(vehicleType).catch(() => []),
      ]);
      setGarage(gar);
      setMasterBrands(brands);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load Digital Garage.";
      setLoadError(msg);
      setNotice({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, [setNotice, vehicleType]);

  const handleSelectVehicleType = async (nextType: "motorbike" | "car") => {
    setVehicleType(nextType);
    setSelectedBrandId("");
    setSelectedMasterBikeId("");
    setMasterCatalog([]);
    setBikeTransmission(nextType === "car" ? "automatic" : "matic");
    setBikeCategory(nextType === "car" ? "sedan" : "scooter");
    const brands = await fetchPublicMasterBrands(nextType).catch(() => []);
    setMasterBrands(brands);
  };

  const handleSelectCatalogBrand = async (brandIdStr: string) => {
    setSelectedBrandId(brandIdStr);
    setSelectedMasterBikeId("");
    if (!brandIdStr || brandIdStr === "manual") {
      setMasterCatalog([]);
      return;
    }
    setLoadingModels(true);
    try {
      const models = await fetchMasterMotorcycles(Number(brandIdStr), vehicleType);
      setMasterCatalog(models);
    } catch (err) {
      setNotice({
        type: "error",
        message: getErrorMessage(err, "Failed to load vehicle models."),
      });
    } finally {
      setLoadingModels(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      setLoading(false);
      return;
    }
    if (isAuthenticated) {
      void loadGarageData();
    }
  }, [isAuthenticated, authLoading, loadGarageData]);

  const handleAddMotorcycle = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSubmitting(true);
    try {
      const masterId = selectedMasterBikeId ? Number(selectedMasterBikeId) : null;
      await addGarageMotorcycle({
        vehicle_type: vehicleType,
        master_motorcycle_id: masterId,
        ...(!masterId && bikeBrandManual.trim() ? { brand_manual: bikeBrandManual.trim() } : {}),
        ...(!masterId && bikeSeriesManual.trim() ? { series_manual: bikeSeriesManual.trim() } : {}),
        ...(bikeNickname.trim() ? { nickname: bikeNickname.trim() } : {}),
        ...(bikeYear ? { manufacture_year: Number(bikeYear) } : {}),
        current_mileage: parseThousandsDot(bikeMileage),
        ...(bikePlate.trim() ? { plate_number: bikePlate.trim() } : {}),
        ...(bikeTaxDueDate ? { tax_due_date: bikeTaxDueDate } : {}),
        transmission: bikeTransmission,
        category: bikeCategory,
        is_primary: bikePrimary,
      });

      // Reset form
      setSelectedBrandId("");
      setSelectedMasterBikeId("");
      setMasterCatalog([]);
      setBikeBrandManual("");
      setBikeSeriesManual("");
      setBikeNickname("");
      setBikeYear("");
      setBikePlate("");
      setBikeTaxDueDate("");
      setBikeMileage("0");
      setBikePrimary(false);

      const refreshed = await fetchMyGarage();
      setGarage(refreshed);
      setShowAddModal(false);
      setNotice({ type: "success", message: "Motorcycle added to your Digital Garage." });
    } catch (err) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to add motorcycle.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetPrimary = async (bike: GarageMotorcycle) => {
    try {
      await updateGarageMotorcycle(bike.id, { is_primary: true });
      const refreshed = await fetchMyGarage();
      setGarage(refreshed);
      setNotice({
        type: "success",
        message: `${bike.nickname || bike.series_name || bike.name} set as primary ride.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to set primary bike.",
      });
    }
  };

  const confirmDeleteBike = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await deleteGarageMotorcycle(deleteTarget.id);
      const refreshed = await fetchMyGarage();
      setGarage(refreshed);
      setDeleteTarget(null);
      setNotice({ type: "success", message: "Motorcycle removed from garage." });
    } catch (err) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to delete machine.",
      });
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleBikePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const targetId = photoTargetId;
    setPhotoTargetId(null);
    if (!file || !targetId) return;
    setUploadingPhotoId(targetId);
    setNotice(null);
    try {
      await uploadGarageBikeImage(targetId, file);
      const refreshed = await fetchMyGarage();
      setGarage(refreshed);
      setNotice({ type: "success", message: "Motorcycle photo updated." });
    } catch (err) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to upload motorcycle photo.",
      });
    } finally {
      setUploadingPhotoId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="animate-fade-in mx-auto max-w-xl space-y-6 text-center py-16">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
          <Bike className="size-8" />
        </div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">
          Digital Garage Access
        </h1>
        <p className="text-sm text-muted-foreground">
          Log in with your REVV account to inspect your riding stable, log odometer readings, and
          sync maintenance telemetry.
        </p>
        <div className="pt-2">
          <Link to="/login" className="btn-primary inline-flex items-center gap-2">
            Sign In to Cockpit
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  const totalKm = garage.reduce((acc, b) => acc + (b.current_mileage || 0), 0);
  const primaryBike = garage.find((b) => b.is_primary) || garage[0];

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/50 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Bike className="size-3.5" />
            <span>Digital Garage Telemetry</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Machines
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal stable, odometer mileage, and primary riding setup.
          </p>
        </div>

        {/* Quick Fleet Stats + Primary Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-border bg-card/70 px-4 py-2 text-right backdrop-blur">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Fleet Size
            </span>
            <span className="tabular-nums text-lg font-bold text-foreground">
              {garage.length} {garage.length === 1 ? "Unit" : "Units"}
            </span>
          </div>
          <div className="rounded-xl border border-border bg-card/70 px-4 py-2 text-right backdrop-blur">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Total Logged
            </span>
            <span className="tabular-nums text-lg font-bold text-primary">
              {totalKm.toLocaleString()} km
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-bold"
          >
            <Plus className="size-4" />
            Add Machine
          </button>
        </div>
      </div>

      {/* FULL-WIDTH MOTORCYCLES WORKSPACE */}
      <div className="space-y-4">
        <input
          ref={photoInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => void handleBikePhotoChange(e)}
        />
        {loading ? (
          <div className="hud-card flex items-center justify-center py-16">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : loadError && garage.length === 0 ? (
          <div className="hud-card p-8 text-center space-y-3 border-destructive/40 bg-destructive/10">
            <p className="text-sm text-destructive">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadGarageData()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-destructive/40 px-5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
            >
              <RefreshCw className="size-3.5" /> Retry
            </button>
          </div>
        ) : garage.length === 0 ? (
          <div className="hud-card p-12 text-center space-y-4">
            <Bike className="mx-auto size-12 text-muted-foreground/40" />
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-tight text-foreground">
                No Machines Registered Yet
              </h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-md mx-auto">
                Add your first motorcycle to start tracking odometer mileage, wear intervals, and
                service logs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              <Plus className="size-4" />
              Add Your First Machine
            </button>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {garage.map((bike) => {
              const displayName = bike.nickname || bike.series_name || bike.name || "Motorcycle";
              const isPrimary = bike.is_primary;
              const imgUrl = resolveMediaUrl(bike.image_path);

              return (
                <div
                  key={bike.id}
                  className={`hud-card group relative p-5 transition-all duration-200 ${
                    isPrimary ? "border-primary/50 bg-gradient-to-br from-card to-primary/5" : ""
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {imgUrl && (
                        <div className="relative h-32 w-full sm:h-28 sm:w-40 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/30">
                          <img
                            src={imgUrl}
                            alt={displayName}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                        </div>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                            {bike.brand_name || "Motorcycle"} · {bike.category}
                          </span>
                          {isPrimary && (
                            <span className="inline-flex items-center gap-1 rounded bg-primary/20 px-2 py-0.5 text-[10px] font-black uppercase text-primary">
                              <Sparkles className="size-2.5" />
                              Primary Machine
                            </span>
                          )}
                          {bike.plate_number && (
                            <span className="rounded border border-border/80 bg-secondary/50 px-2 py-0.5 text-[10px] uppercase text-muted-foreground">
                              {bike.plate_number}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-2xl font-black uppercase tracking-tight text-foreground">
                          <Link
                            to="/garage/$id"
                            params={{ id: bike.id }}
                            className="transition-colors hover:text-primary"
                          >
                            {displayName}
                          </Link>
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            Model:{" "}
                            <strong className="text-foreground">
                              {bike.series_name || bike.name || "Custom"}
                            </strong>
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Gauge className="size-3 text-primary" />
                            <strong className="text-foreground">
                              {bike.current_mileage.toLocaleString()} km
                            </strong>
                          </span>
                          <span>·</span>
                          <span>
                            Transmission:{" "}
                            <strong className="text-foreground uppercase">
                              {bike.transmission}
                            </strong>
                          </span>
                          {bike.manufacture_year && (
                            <>
                              <span>·</span>
                              <span>
                                Year:{" "}
                                <strong className="text-foreground">{bike.manufacture_year}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        {(bike.engine_spec ||
                          bike.front_tire ||
                          bike.rear_tire ||
                          bike.tire_pressure_front ||
                          bike.tire_pressure_rear) && (
                          <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-muted-foreground">
                            {bike.engine_spec && (
                              <span className="rounded-full border border-border/60 bg-secondary/40 px-2 py-0.5">
                                {bike.engine_spec}
                              </span>
                            )}
                            {(bike.front_tire || bike.rear_tire) && (
                              <span className="rounded-full border border-border/60 bg-secondary/40 px-2 py-0.5">
                                Tires: {bike.front_tire || "—"} / {bike.rear_tire || "—"}
                              </span>
                            )}
                            {(bike.tire_pressure_front || bike.tire_pressure_rear) && (
                              <span className="rounded-full border border-border/60 bg-secondary/40 px-2 py-0.5">
                                PSI: {bike.tire_pressure_front || "—"} /{" "}
                                {bike.tire_pressure_rear || "—"}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 sm:self-center">
                      {!isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(bike)}
                          className="min-h-[40px] rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs uppercase text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                        >
                          Set Primary
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingBike(bike)}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs font-semibold uppercase text-foreground transition-colors hover:bg-secondary"
                      >
                        <Pencil className="size-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={uploadingPhotoId === bike.id}
                        onClick={() => {
                          setPhotoTargetId(bike.id);
                          photoInputRef.current?.click();
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs font-semibold uppercase text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
                      >
                        <Camera className="size-3.5" />
                        {uploadingPhotoId === bike.id ? "Uploading…" : "Photo"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOdometerBike(bike)}
                        className="min-h-[40px] rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs font-semibold uppercase text-foreground transition-colors hover:bg-secondary"
                      >
                        Update KM
                      </button>
                      <Link
                        to="/garage/$id"
                        params={{ id: bike.id }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/12 px-3.5 py-2 text-xs font-bold uppercase text-primary transition-colors hover:bg-primary/20"
                      >
                        <Wrench className="size-3.5" /> Garage Log
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(bike)}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-destructive transition-colors hover:bg-destructive/20"
                        title="Remove machine from garage"
                        aria-label={`Delete ${displayName}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Telemetry Footer Info */}
                  <div className="mt-4 border-t border-border/40 pt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Wrench className="size-3 text-primary/70" />
                      Status: Active Telemetry Synced
                    </span>
                    {user?.username && (
                      <Link
                        to="/id/$username"
                        params={{ username: user.username }}
                        className="text-primary hover:underline text-[11px]"
                      >
                        View in Public Profile →
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Machine Modal (Nimble/Zapier clean intake dialog) */}
      <ModalShell
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={vehicleType === "car" ? "Add Car" : "Add Motorcycle"}
        subtitle="Select from the REVV catalog or enter a custom vehicle."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddMotorcycle} className="space-y-4">
          <div className="space-y-3">
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Vehicle Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["motorbike", "car"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => void handleSelectVehicleType(t)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      vehicleType === t
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t === "car" ? "Car / 4-Wheel" : "Motorbike"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                1. Select Brand (Catalog or Custom)
              </label>
              <select
                value={selectedBrandId}
                onChange={(e) => void handleSelectCatalogBrand(e.target.value)}
                className="w-full rounded-lg border border-input bg-secondary/40 px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="manual" className="bg-background">
                  -- Custom / Manual Entry --
                </option>
                {masterBrands.map((b) => (
                  <option key={b.id} value={String(b.id)} className="bg-background">
                    {b.name} ({b.motorcycle_count})
                  </option>
                ))}
              </select>
            </div>

            {selectedBrandId && selectedBrandId !== "manual" && (
              <div>
                <label className="text-xs uppercase text-muted-foreground block mb-1">
                  2. Select Model {loadingModels ? "(Loading…)" : ""}
                </label>
                <select
                  value={selectedMasterBikeId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedMasterBikeId(val);
                    const chosen = masterCatalog.find((m) => String(m.id) === val);
                    if (chosen) {
                      setBikeTransmission(chosen.transmission);
                      setBikeCategory(chosen.category);
                    }
                  }}
                  className="w-full rounded-lg border border-input bg-secondary/40 px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="" className="bg-background">
                    -- Choose Motorcycle Model --
                  </option>
                  {masterCatalog.map((m) => (
                    <option key={m.id} value={String(m.id)} className="bg-background">
                      {m.series_name} ({m.engine_cc ?? "-"}cc · {m.transmission})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {(!selectedMasterBikeId || selectedBrandId === "manual") && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs uppercase text-muted-foreground block mb-1">
                  Brand *
                </label>
                <input
                  type="text"
                  required={!selectedMasterBikeId}
                  value={bikeBrandManual}
                  onChange={(e) => setBikeBrandManual(e.target.value)}
                  placeholder="e.g. Honda"
                  className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground block mb-1">
                  Series / Model *
                </label>
                <input
                  type="text"
                  required={!selectedMasterBikeId}
                  value={bikeSeriesManual}
                  onChange={(e) => setBikeSeriesManual(e.target.value)}
                  placeholder="e.g. CBR 250RR"
                  className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Machine Nickname
              </label>
              <input
                type="text"
                value={bikeNickname}
                onChange={(e) => setBikeNickname(e.target.value)}
                placeholder="e.g. Silver Arrow"
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Model Year
              </label>
              <select
                value={bikeYear}
                onChange={(e) => setBikeYear(e.target.value)}
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="" className="bg-background">
                  Select Year
                </option>
                {yearOptions.map((y) => (
                  <option key={y} value={String(y)} className="bg-background">
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Odometer (km)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={bikeMileage}
                onChange={(e) => setBikeMileage(formatThousandsDot(e.target.value))}
                placeholder="3.000"
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Transmission
              </label>
              <select
                value={bikeTransmission}
                onChange={(e) => setBikeTransmission(e.target.value)}
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="matic" className="bg-background">
                  Matic / CVT
                </option>
                <option value="manual" className="bg-background">
                  Manual / Clutch
                </option>
                <option value="semi_auto" className="bg-background">
                  Semi-Auto
                </option>
                <option value="dct" className="bg-background">
                  DCT
                </option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Category
              </label>
              <select
                value={bikeCategory}
                onChange={(e) => setBikeCategory(e.target.value)}
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="scooter" className="bg-background">
                  Scooter
                </option>
                <option value="sport" className="bg-background">
                  Sport
                </option>
                <option value="naked" className="bg-background">
                  Naked
                </option>
                <option value="adventure" className="bg-background">
                  Adventure
                </option>
                <option value="touring" className="bg-background">
                  Touring
                </option>
                <option value="cruiser" className="bg-background">
                  Cruiser
                </option>
                <option value="classic" className="bg-background">
                  Classic
                </option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Plate (Private)
              </label>
              <input
                type="text"
                value={bikePlate}
                onChange={(e) => setBikePlate(e.target.value)}
                placeholder="B 1234 REV"
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none uppercase"
              />
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground block mb-1">
                Annual Tax / Reg Due (Private)
              </label>
              <input
                type="date"
                value={bikeTaxDueDate}
                onChange={(e) => setBikeTaxDueDate(e.target.value)}
                className="w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={bikePrimary}
              onChange={(e) => setBikePrimary(e.target.checked)}
              className="size-4 rounded border-border bg-secondary text-primary accent-primary"
            />
            <span>Set as primary machine for rides and profile</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="min-h-[42px] rounded-xl border border-border px-4 text-xs font-semibold text-foreground hover:bg-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-bold"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Add to Digital Garage
            </button>
          </div>
        </form>
      </ModalShell>

      <UpdateOdometerModal
        bike={odometerBike}
        onClose={() => setOdometerBike(null)}
        onUpdated={async (km) => {
          const refreshed = await fetchMyGarage();
          setGarage(refreshed);
          setNotice({ type: "success", message: `Odometer updated to ${km.toLocaleString()} km.` });
        }}
        onError={(message) => setNotice({ type: "error", message })}
      />

      <EditBikeModal
        bike={editingBike}
        onClose={() => setEditingBike(null)}
        onSaved={async () => {
          const refreshed = await fetchMyGarage();
          setGarage(refreshed);
          setNotice({ type: "success", message: "Motorcycle updated." });
        }}
        onError={(message) => setNotice({ type: "error", message })}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Motorcycle"
        message={`Remove ${deleteTarget?.nickname || deleteTarget?.series_name || deleteTarget?.name || "this motorcycle"} from your Digital Garage?`}
        confirmLabel="Remove Bike"
        destructive
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDeleteBike()}
      />
    </div>
  );
}
