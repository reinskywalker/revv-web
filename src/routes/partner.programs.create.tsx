import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CalendarClock, Globe, Loader2, Save } from "lucide-react";
import { RequireRole } from "@/components/revv/RequireRole";
import { WysiwygBannerEditor } from "@/components/shared/WysiwygBannerEditor";
import type { BannerFontFamily } from "@/lib/api-cosmetics-admin";
import {
  createPartnerProgram,
  type PartnerGeoScope,
  type PartnerProgramCategory,
} from "@/lib/api-partners";
import { canAccessPartnerPortal } from "@/lib/utils";

export const Route = createFileRoute("/partner/programs/create")({
  head: () => ({
    meta: [{ title: "Create Booking Pass Program — REVV Partner Portal" }],
  }),
  component: CreatePartnerProgramGuard,
});

function CreatePartnerProgramGuard() {
  return (
    <RequireRole
      allowed={canAccessPartnerPortal}
      loadingFallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <CreatePartnerProgramPage />
    </RequireRole>
  );
}

function defaultExpiryLocalValue(): string {
  const d = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T23:59`;
}

function CreatePartnerProgramPage() {
  const navigate = useNavigate();

  const [partnerName, setPartnerName] = useState("");
  const [category, setCategory] = useState<PartnerProgramCategory>("training");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [fontFamily, setFontFamily] = useState<BannerFontFamily>("inter");
  const [bannerUrl, setBannerUrl] = useState("");
  const [description, setDescription] = useState("");

  const [geoScope, setGeoScope] = useState<PartnerGeoScope>("country");
  const [city, setCity] = useState("Jakarta");
  const [countryCode, setCountryCode] = useState("ID");
  const [centerLat, setCenterLat] = useState("");
  const [centerLng, setCenterLng] = useState("");
  const [radiusKm, setRadiusKm] = useState("35");

  const [currency, setCurrency] = useState("IDR");
  const [normalPriceLabel, setNormalPriceLabel] = useState("");
  const [memberPriceLabel, setMemberPriceLabel] = useState("");
  const [actionUrl, setActionUrl] = useState("");

  const DEFAULT_CURRENCY_CFG = { symbol: "Rp", thousand: ".", decimal: ",", decimals: 0 };
  const CURRENCY_CONFIG: Record<
    string,
    { symbol: string; thousand: string; decimal: string; decimals: number }
  > = {
    IDR: DEFAULT_CURRENCY_CFG,
    USD: { symbol: "USD", thousand: ",", decimal: ".", decimals: 2 },
    SGD: { symbol: "SGD", thousand: ",", decimal: ".", decimals: 2 },
    MYR: { symbol: "RM", thousand: ",", decimal: ".", decimals: 2 },
    EUR: { symbol: "EUR", thousand: ".", decimal: ",", decimals: 2 },
    AUD: { symbol: "AUD", thousand: ",", decimal: ".", decimals: 2 },
    JPY: { symbol: "JPY", thousand: ",", decimal: ".", decimals: 0 },
    GBP: { symbol: "GBP", thousand: ",", decimal: ".", decimals: 2 },
    CUSTOM: { symbol: "", thousand: ",", decimal: ".", decimals: 2 },
  };

  const formatNumericPrice = (raw: string, cur: string): string => {
    if (cur === "CUSTOM") return raw;
    const cfg = CURRENCY_CONFIG[cur] ?? DEFAULT_CURRENCY_CFG;
    // Allow free text if user types % or letters (e.g., "20% OFF", "FREE")
    if (/[a-zA-Z%]/.test(raw) && !/^(Rp|USD|SGD|MYR|RM|EUR|AUD|JPY|GBP)\s*/i.test(raw)) {
      return raw;
    }
    const stripped = raw.replace(/^(Rp|USD|SGD|MYR|RM|EUR|AUD|JPY|GBP)\s*/i, "");
    const normalized =
      cfg.decimal === ","
        ? stripped.replace(/\./g, "").replace(",", ".")
        : stripped.replace(/,/g, "");
    const clean = normalized.replace(/[^0-9.]/g, "");
    if (!clean) return "";
    const parts = clean.split(".");
    const intRaw = parts[0] || "0";
    const decRaw = parts[1];
    const intFormatted = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, cfg.thousand);
    const hasDot = clean.includes(".");
    if (hasDot && cfg.decimals > 0) {
      const decPart = (decRaw ?? "").slice(0, cfg.decimals);
      return `${intFormatted}${cfg.decimal}${decPart}`;
    }
    return intFormatted;
  };

  const toSubmittedPriceLabel = (raw: string, cur: string): string | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (cur === "CUSTOM" || /[a-zA-Z%]/.test(trimmed)) return trimmed;
    const cfg = CURRENCY_CONFIG[cur] ?? DEFAULT_CURRENCY_CFG;
    return cfg.symbol ? `${cfg.symbol} ${trimmed}` : trimmed;
  };
  const [expiresAt, setExpiresAt] = useState(defaultExpiryLocalValue);
  const [maxQuota, setMaxQuota] = useState("100");
  const [isBoosted, setIsBoosted] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerUrl.trim()) {
      setError("Please upload and crop a banner image first.");
      return;
    }
    const expiryDate = new Date(expiresAt);
    if (Number.isNaN(expiryDate.getTime()) || expiryDate.getTime() <= Date.now()) {
      setError("Expiration date & time must be in the future.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await createPartnerProgram({
        ...(partnerName.trim() ? { partner_name: partnerName.trim() } : {}),
        category,
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim(),
        banner_url: bannerUrl.trim(),
        font_family: fontFamily,
        geo_scope: geoScope,
        city: geoScope === "city" || geoScope === "local_radius" ? city.trim() || null : null,
        country_code: geoScope === "global" ? null : countryCode.trim().toUpperCase() || "ID",
        center_lat: geoScope === "local_radius" && centerLat ? Number(centerLat) : null,
        center_lng: geoScope === "local_radius" && centerLng ? Number(centerLng) : null,
        radius_km: geoScope === "local_radius" && radiusKm ? Number(radiusKm) : null,
        normal_price_label: toSubmittedPriceLabel(normalPriceLabel, currency),
        member_price_label: toSubmittedPriceLabel(memberPriceLabel, currency),
        action_url: actionUrl.trim() || null,
        expires_at: expiryDate.toISOString(),
        max_quota: maxQuota.trim() ? Math.max(1, Number(maxQuota)) : null,
        is_boosted: isBoosted,
      });
      await navigate({ to: "/partner/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create booking pass program.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            to="/partner/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Partner Dashboard
          </Link>
          <h1 className="mt-1.5 font-display text-2xl font-black tracking-tight text-foreground">
            Create Booking Pass Program
          </h1>
          <p className="text-xs text-muted-foreground">
            Generic digital booking pass valid anytime until expiration — ideal for big bike
            training, track days, coaching, and brand/oil collaborations.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 font-mono text-xs text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
        {/* Section 1: Banner Upload, Cropper & WYSIWYG Typography */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4">
          <div className="font-display text-sm font-bold uppercase tracking-wide text-foreground">
            1. Banner Artwork &amp; Live Mobile Preview
          </div>
          <WysiwygBannerEditor
            title={title}
            onTitleChange={setTitle}
            subtitle={subtitle}
            onSubtitleChange={setSubtitle}
            fontFamily={fontFamily}
            onFontFamilyChange={setFontFamily}
            imageUrl={bannerUrl}
            onImageUrlChange={setBannerUrl}
            variant="partner_card"
            defaultAspect="16:9"
            titlePlaceholder="e.g. Mandalika Big Bike Coaching Pass"
            subtitlePlaceholder="e.g. Valid anytime until Dec 31 • Includes telemetry review"
          />
        </div>

        {/* Section 2: Program Details & Expiration */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-foreground">
            <CalendarClock className="size-4 text-primary" />
            2. Program Details &amp; Pass Expiration
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Partner / Brand Name
              </label>
              <input
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="e.g. Mandalika Riding Academy"
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Program Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PartnerProgramCategory)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
              >
                <option value="training">Big Bike Training</option>
                <option value="track_day">Track Day / Circuit</option>
                <option value="coaching">Private Coaching</option>
                <option value="brand_collab">Brand / Oil / Gear Collab</option>
                <option value="workshop">Partner Workshop</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Program Description &amp; Redemption Instructions
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what riders receive, how to schedule their session, and any bike/gear requirements..."
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Pass Expiration Date &amp; Time *
              </label>
              <input
                required
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Max Pass Quota (Leave empty for unlimited)
              </label>
              <input
                type="number"
                min={1}
                value={maxQuota}
                onChange={(e) => setMaxQuota(e.target.value)}
                placeholder="100"
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Price Currency
              </label>
              <select
                value={currency}
                onChange={(e) => {
                  const next = e.target.value;
                  setCurrency(next);
                  if (normalPriceLabel) setNormalPriceLabel(formatNumericPrice(normalPriceLabel, next));
                  if (memberPriceLabel) setMemberPriceLabel(formatNumericPrice(memberPriceLabel, next));
                }}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              >
                <option value="IDR">IDR (Rp)</option>
                <option value="USD">USD ($)</option>
                <option value="SGD">SGD (S$)</option>
                <option value="MYR">MYR (RM)</option>
                <option value="EUR">EUR (€)</option>
                <option value="AUD">AUD (A$)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CUSTOM">Custom Text</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Normal Price (Optional)
              </label>
              <input
                value={normalPriceLabel}
                onChange={(e) => setNormalPriceLabel(formatNumericPrice(e.target.value, currency))}
                placeholder={currency === "IDR" ? "5.800.000" : "350.00"}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
              {toSubmittedPriceLabel(normalPriceLabel, currency) && (
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  Preview: {toSubmittedPriceLabel(normalPriceLabel, currency)}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                REVV Member Perk
              </label>
              <input
                value={memberPriceLabel}
                onChange={(e) => setMemberPriceLabel(formatNumericPrice(e.target.value, currency))}
                placeholder={currency === "IDR" ? "4.500.000 / 20% OFF" : "299.00 / 20% OFF"}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
              {toSubmittedPriceLabel(memberPriceLabel, currency) && (
                <p className="mt-1 font-mono text-[10px] text-emerald-400">
                  Preview: {toSubmittedPriceLabel(memberPriceLabel, currency)}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                External Info URL (Optional)
              </label>
              <input
                value={actionUrl}
                onChange={(e) => setActionUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Geo-Targeting Scope */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-foreground">
            <Globe className="size-4 text-primary" />
            3. Geographic Discovery &amp; Radius Scope
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Geo-Scope Tier
              </label>
              <select
                value={geoScope}
                onChange={(e) => setGeoScope(e.target.value as PartnerGeoScope)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
              >
                <option value="local_radius">Local Radius (GPS km)</option>
                <option value="city">City-Wide</option>
                <option value="country">Country-Wide (Nationwide)</option>
                <option value="global">Global (Worldwide)</option>
              </select>
            </div>

            {geoScope !== "global" && (
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  Country Code (ISO-2)
                </label>
                <input
                  maxLength={2}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                  placeholder="ID"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs uppercase text-foreground"
                />
              </div>
            )}

            {(geoScope === "city" || geoScope === "local_radius") && (
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  City Name
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jakarta"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
                />
              </div>
            )}
          </div>

          {geoScope === "local_radius" && (
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  Center Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={centerLat}
                  onChange={(e) => setCenterLat(e.target.value)}
                  placeholder="-6.2088"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  Center Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={centerLng}
                  onChange={(e) => setCenterLng(e.target.value)}
                  placeholder="106.8456"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  Radius (km)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  required
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
                />
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <input
              type="checkbox"
              checked={isBoosted}
              onChange={(e) => setIsBoosted(e.target.checked)}
              className="rounded border-border"
            />
            Request In-Feed Boosted Placement (Admin review applies)
          </label>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/partner/dashboard"
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Submit Booking Pass Program
          </button>
        </div>
      </form>
    </div>
  );
}
