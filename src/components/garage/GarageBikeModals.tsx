import { useEffect, useState } from "react";
import { ModalShell } from "@/components/revv/ModalShell";
import { updateGarageMotorcycle, type GarageMotorcycle } from "@/lib/api";
import { formatThousandsDot, parseThousandsDot } from "@/lib/number-format";

interface OdometerModalProps {
  bike: GarageMotorcycle | null;
  onClose: () => void;
  onUpdated: (newKm: number) => Promise<void>;
  onError: (msg: string) => void;
}

export function UpdateOdometerModal({ bike, onClose, onUpdated, onError }: OdometerModalProps) {
  const [mileage, setMileage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (bike) setMileage(String(bike.current_mileage));
  }, [bike]);

  if (!bike) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bike) return;
    const parsed = Number(mileage);
    if (!Number.isFinite(parsed) || parsed < 0) {
      onError("Please enter a valid non-negative odometer reading.");
      return;
    }
    setSaving(true);
    try {
      await updateGarageMotorcycle(bike.id, { current_mileage: Math.round(parsed) });
      await onUpdated(Math.round(parsed));
      onClose();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update mileage.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      open
      onClose={onClose}
      title="Update Odometer"
      subtitle={bike.nickname || bike.series_name || bike.name}
      maxWidthClass="max-w-sm"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label
            htmlFor="odometer-km"
            className="text-[11px] uppercase text-muted-foreground block mb-1"
          >
            Current Odometer (km)
          </label>
          <input
            id="odometer-km"
            type="number"
            min={0}
            required
            autoFocus
            value={mileage}
            onChange={(e) => setMileage(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
          />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[100, 500, 1000].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() =>
                  setMileage((prev) => String(Math.max(0, (Number(prev) || 0) + delta)))
                }
                className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary transition hover:bg-primary/20"
              >
                +{delta.toLocaleString()} km
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-full border border-border px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {saving ? "Updating…" : "Save KM"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface EditBikeModalProps {
  bike: GarageMotorcycle | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onError: (msg: string) => void;
}

export function EditBikeModal({ bike, onClose, onSaved, onError }: EditBikeModalProps) {
  const [nickname, setNickname] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [manufactureYear, setManufactureYear] = useState("");
  const [transmission, setTransmission] = useState("matic");
  const [category, setCategory] = useState("scooter");
  const [mileage, setMileage] = useState("0");
  const [engineSpec, setEngineSpec] = useState("");
  const [frontTire, setFrontTire] = useState("");
  const [rearTire, setRearTire] = useState("");
  const [psiFront, setPsiFront] = useState("");
  const [psiRear, setPsiRear] = useState("");
  const [specsNotes, setSpecsNotes] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [saving, setSaving] = useState(false);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 101 }, (_, i) => currentYear - i);

  useEffect(() => {
    if (!bike) return;
    setNickname(bike.nickname || "");
    setPlateNumber(bike.plate_number || "");
    setManufactureYear(bike.manufacture_year ? String(bike.manufacture_year) : "");
    setTransmission(bike.transmission || "matic");
    setCategory(bike.category || "scooter");
    setMileage(formatThousandsDot(bike.current_mileage));
    setEngineSpec(bike.engine_spec || "");
    setFrontTire(bike.front_tire || "");
    setRearTire(bike.rear_tire || "");
    setPsiFront(bike.tire_pressure_front || "");
    setPsiRear(bike.tire_pressure_rear || "");
    setSpecsNotes(bike.specs_notes || "");
    setIsPrimary(Boolean(bike.is_primary));
  }, [bike]);

  if (!bike) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bike) return;
    const parsedKm = parseThousandsDot(mileage);
    setSaving(true);
    try {
      await updateGarageMotorcycle(bike.id, {
        ...(nickname.trim() ? { nickname: nickname.trim() } : { clear_nickname: true }),
        plate_number: plateNumber.trim(),
        ...(manufactureYear
          ? { manufacture_year: Number(manufactureYear) }
          : { clear_manufacture_year: true }),
        transmission,
        category,
        current_mileage: Math.round(parsedKm),
        engine_spec: engineSpec.trim(),
        front_tire: frontTire.trim(),
        rear_tire: rearTire.trim(),
        tire_pressure_front: psiFront.trim(),
        tire_pressure_rear: psiRear.trim(),
        specs_notes: specsNotes.trim(),
        is_primary: isPrimary,
      });
      await onSaved();
      onClose();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save bike details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      open
      onClose={onClose}
      title="Edit Motorcycle"
      subtitle={`${bike.brand_name ?? ""} ${bike.series_name || bike.name}`.trim()}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Nickname
            </label>
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Black Mamba"
              className="w-full min-h-[44px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Plate Number (Private)
            </label>
            <input
              value={plateNumber}
              onChange={(e) => setPlateNumber(e.target.value)}
              placeholder="B 1234 REV"
              className="w-full min-h-[44px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground uppercase"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Transmission
            </label>
            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
            >
              <option value="matic">Matic</option>
              <option value="manual">Manual</option>
              <option value="semi_auto">Semi-Auto</option>
              <option value="dct">DCT</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Model Year
            </label>
            <select
              value={manufactureYear}
              onChange={(e) => setManufactureYear(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
            >
              <option value="">Select Year</option>
              {yearOptions.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Odometer (km)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={mileage}
              onChange={(e) => setMileage(formatThousandsDot(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Engine Spec
            </label>
            <input
              maxLength={120}
              value={engineSpec}
              onChange={(e) => setEngineSpec(e.target.value)}
              placeholder="e.g. 649cc Parallel-Twin DOHC"
              className="w-full min-h-[40px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Front Tire
            </label>
            <input
              maxLength={60}
              value={frontTire}
              onChange={(e) => setFrontTire(e.target.value)}
              placeholder="120/70-ZR17"
              className="w-full min-h-[40px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Rear Tire
            </label>
            <input
              maxLength={60}
              value={rearTire}
              onChange={(e) => setRearTire(e.target.value)}
              placeholder="160/60-ZR17"
              className="w-full min-h-[40px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Front PSI
            </label>
            <input
              maxLength={30}
              value={psiFront}
              onChange={(e) => setPsiFront(e.target.value)}
              placeholder="32 PSI"
              className="w-full min-h-[40px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Rear PSI
            </label>
            <input
              maxLength={30}
              value={psiRear}
              onChange={(e) => setPsiRear(e.target.value)}
              placeholder="36 PSI"
              className="w-full min-h-[40px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase text-muted-foreground block mb-1">
              Specs Notes
            </label>
            <input
              maxLength={1000}
              value={specsNotes}
              onChange={(e) => setSpecsNotes(e.target.value)}
              placeholder="Suspension setup, oil grade, etc."
              className="w-full min-h-[40px] rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 min-h-[40px] text-xs text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={isPrimary}
            onChange={(e) => setIsPrimary(e.target.checked)}
            className="size-4 accent-primary"
          />
          <span>Set as primary cockpit ride</span>
        </label>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-full border border-border px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Bike"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
