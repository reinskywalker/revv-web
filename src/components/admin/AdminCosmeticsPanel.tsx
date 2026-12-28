import { useCallback, useEffect, useState } from "react";
import { Lottie } from "lottie-react";
import {
  CheckCircle2,
  Coins,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { ConfirmDialog } from "@/components/revv/ConfirmDialog";
import { ModalShell } from "@/components/revv/ModalShell";
import { RevvAvatar } from "@/components/revv/RevvAvatar";
import { RevvBadge } from "@/components/revv/RevvBadge";
import { fetchAdminUsers, type AdminUserItem } from "@/lib/api";
import { formatDbPrice } from "@/lib/api-billing";
import {
  type AdminCosmeticsResponse,
  type AdminPlanPriceItem,
  type AdminRegionalRuleItem,
  archiveAdminBadge,
  archiveAdminFrame,
  archiveAdminSpeedometerSkin,
  fetchAdminCosmetics,
  fetchAdminPricing,
  grantAdminUserCosmetic,
  saveAdminBadge,
  saveAdminFrame,
  updateAdminPlanPrice,
} from "@/lib/api-cosmetics-admin";
import { invalidateCosmeticsCatalogCache } from "@/lib/cosmetics-cache";
import { AdminSpeedometerSkinsTab } from "./AdminSpeedometerSkinsTab";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type SubView = "frames" | "badges" | "speedometer_skins" | "pricing";

export function AdminCosmeticsPanel() {
  const { t } = useI18n();
  const [subView, setSubView] = useState<SubView>("frames");
  const [cosmetics, setCosmetics] = useState<AdminCosmeticsResponse | null>(null);
  const [plans, setPlans] = useState<AdminPlanPriceItem[]>([]);
  const [rules, setRules] = useState<AdminRegionalRuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Shared cosmetic editor form state
  const [editingKind, setEditingKind] = useState<"frame" | "badge">("frame");
  const [editingExistingCode, setEditingExistingCode] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("shop");
  const [sourceType, setSourceType] = useState("purchase");
  const [conditionType, setConditionType] = useState("none");
  const [conditionTargetCode, setConditionTargetCode] = useState("");
  const [priceIdr, setPriceIdr] = useState("");
  const [priceUsdCents, setPriceUsdCents] = useState("");
  const [googlePlaySku, setGooglePlaySku] = useState("");
  const [lottieRaw, setLottieRaw] = useState("");
  const [lottiePreview, setLottiePreview] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);

  // Confirm Archive dialog + Grant to Rider modal
  const [confirmArchive, setConfirmArchive] = useState<{
    kind: "frame" | "badge" | "speedometer_skin";
    code: string;
    title: string;
  } | null>(null);
  const [archiveBusy, setArchiveBusy] = useState(false);
  const [grantTarget, setGrantTarget] = useState<{
    kind: "frame" | "badge" | "speedometer_skin";
    code: string;
    title: string;
  } | null>(null);
  const [riderList, setRiderList] = useState<AdminUserItem[]>([]);
  const [riderQuery, setRiderQuery] = useState("");
  const [grantAutoEquip, setGrantAutoEquip] = useState(true);

  // Plan Details + Entitlement Limits Modal editor
  const [editingPlan, setEditingPlan] = useState<AdminPlanPriceItem | null>(null);
  const [planTierCode, setPlanTierCode] = useState("street");
  const [planBrandName, setPlanBrandName] = useState("");
  const [planLabel, setPlanLabel] = useState("");
  const [planTagline, setPlanTagline] = useState("");
  const [planUsdCents, setPlanUsdCents] = useState("0");
  const [planIdrOverride, setPlanIdrOverride] = useState("");
  const [planGooglePlaySku, setPlanGooglePlaySku] = useState("");
  const [planIsActive, setPlanIsActive] = useState(true);
  const [planLimits, setPlanLimits] = useState<Record<string, unknown>>({});
  const [savingPlanModal, setSavingPlanModal] = useState(false);

  const openPlanEditor = (p: AdminPlanPriceItem) => {
    setEditingPlan(p);
    setPlanTierCode(p.tier_code);
    setPlanBrandName(p.brand_name);
    setPlanLabel(p.label);
    setPlanTagline(p.tagline);
    setPlanUsdCents(String(p.base_price_usd_cents));
    setPlanIdrOverride(p.idr_override_amount != null ? String(p.idr_override_amount) : "");
    setPlanGooglePlaySku(p.google_play_sku ?? "");
    setPlanIsActive(p.is_active);
    setPlanLimits({ ...(p.limits_json ?? {}) });
  };

  const handleSavePlanModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setSavingPlanModal(true);
    setError(null);
    setNotice(null);
    try {
      await updateAdminPlanPrice(editingPlan.plan_key, {
        tier_code: planTierCode,
        brand_name: planBrandName.trim() || undefined,
        label: planLabel.trim() || undefined,
        tagline: planTagline.trim() || undefined,
        base_price_usd_cents: Math.max(0, Number(planUsdCents) || 0),
        idr_override_amount: planIdrOverride.trim()
          ? Math.max(0, Number(planIdrOverride) || 0)
          : null,
        google_play_sku: planGooglePlaySku.trim() || null,
        is_active: planIsActive,
        limits_json: planLimits,
      });
      setNotice(
        `Updated plan "${editingPlan.plan_key}" pricing & entitlement limits in PostgreSQL.`,
      );
      setEditingPlan(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save plan limits");
    } finally {
      setSavingPlanModal(false);
    }
  };
  const [grantBusyUserId, setGrantBusyUserId] = useState<string | null>(null);
  const [grantError, setGrantError] = useState<string | null>(null);

  const openGrantModal = async (target: {
    kind: "frame" | "badge" | "speedometer_skin";
    code: string;
    title: string;
  }) => {
    setGrantTarget(target);
    setRiderQuery("");
    setGrantError(null);
    if (riderList.length === 0) {
      try {
        setRiderList(await fetchAdminUsers());
      } catch (err) {
        setGrantError(err instanceof Error ? err.message : "Could not load rider directory.");
      }
    }
  };

  // Inline DB plan price draft map
  const [planDrafts, setPlanDrafts] = useState<
    Record<string, { usd: string; idr: string; label: string }>
  >({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, pRes] = await Promise.all([fetchAdminCosmetics(), fetchAdminPricing()]);
      setCosmetics(cRes);
      setPlans(pRes.plans);
      setRules(pRes.regional_rules);
      const nextDrafts: Record<string, { usd: string; idr: string; label: string }> = {};
      for (const p of pRes.plans) {
        nextDrafts[p.plan_key] = {
          usd: String(p.base_price_usd_cents),
          idr: p.idr_override_amount != null ? String(p.idr_override_amount) : "",
          label: p.label,
        };
      }
      setPlanDrafts(nextDrafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cosmetics & pricing data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const resetForm = (kind: "frame" | "badge") => {
    setEditingKind(kind);
    setEditingExistingCode(null);
    setCode("");
    setTitle("");
    setDescription("");
    setCategory("shop");
    setSourceType("purchase");
    setConditionType("none");
    setConditionTargetCode("");
    setPriceIdr("");
    setPriceUsdCents("");
    setGooglePlaySku("");
    setLottieRaw("");
    setLottiePreview(null);
  };

  const handleLottieTextChange = (raw: string) => {
    setLottieRaw(raw);
    if (!raw.trim()) {
      setLottiePreview(null);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed && Array.isArray(parsed["layers"]) && parsed["w"] && parsed["h"]) {
        setLottiePreview(parsed);
      } else {
        setLottiePreview(null);
      }
    } catch {
      setLottiePreview(null);
    }
  };

  const handleLottieFileUpload = async (file: File | null) => {
    if (!file) return;
    if (file.size > 200 * 1024) {
      setError("Lottie JSON file exceeds the 200 KB performance limit.");
      return;
    }
    const text = await file.text();
    handleLottieTextChange(text);
  };

  const handleSaveCosmetic = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      let parsedLottie: Record<string, unknown> | null = null;
      if (lottieRaw.trim()) {
        parsedLottie = JSON.parse(lottieRaw) as Record<string, unknown>;
      }
      const payload = {
        code: editingExistingCode ?? code.trim(),
        title: title.trim(),
        description: description.trim(),
        category,
        source_type: sourceType,
        condition_type: conditionType,
        condition_target_code: conditionTargetCode.trim() || null,
        price_idr: priceIdr.trim() ? Number(priceIdr) : null,
        price_usd_cents: priceUsdCents.trim() ? Number(priceUsdCents) : null,
        google_play_sku: googlePlaySku.trim() || null,
        is_animated: true,
        is_active: true,
        lottie_json: parsedLottie,
      };
      if (editingKind === "frame") {
        await saveAdminFrame(payload, editingExistingCode ?? undefined);
      } else {
        await saveAdminBadge(payload, editingExistingCode ?? undefined);
      }
      invalidateCosmeticsCatalogCache();
      setNotice(
        `${editingKind === "frame" ? "Avatar frame" : "Animated badge"} saved to PostgreSQL (live immediately with zero app rebuild).`,
      );
      resetForm(editingKind);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save cosmetic item.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePlanPrice = async (planKey: string) => {
    const draft = planDrafts[planKey];
    if (!draft) return;
    setError(null);
    setNotice(null);
    try {
      await updateAdminPlanPrice(planKey, {
        base_price_usd_cents: Math.max(0, Number(draft.usd) || 0),
        idr_override_amount: draft.idr.trim() ? Math.max(0, Number(draft.idr) || 0) : null,
        label: draft.label.trim() || undefined,
      });
      setNotice(`Updated DB pricing for ${planKey}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to update ${planKey}.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">{t("billing.heroEyebrow")}</p>
          <h2 className="display-heading text-2xl font-black">{t("adminCosmetics.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("adminCosmetics.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs font-semibold hover:bg-secondary"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
          {t("adminCosmetics.refresh")}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border/70 pb-3">
        {(
          [
            {
              id: "frames",
              label: `${t("adminCosmetics.tabFrames")} (${cosmetics?.frames.length ?? 0})`,
            },
            {
              id: "badges",
              label: `${t("adminCosmetics.tabBadges")} (${cosmetics?.badges.length ?? 0})`,
            },
            {
              id: "speedometer_skins",
              label: `Speedometer Skins (${cosmetics?.speedometer_skins?.length ?? 0})`,
            },
            { id: "pricing", label: `${t("adminCosmetics.tabPricing")} (${plans.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubView(tab.id);
              if (tab.id === "frames") resetForm("frame");
              if (tab.id === "badges") resetForm("badge");
            }}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-semibold transition",
              subView === tab.id
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-secondary/40 text-foreground/80 hover:bg-secondary",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {subView === "speedometer_skins" ? (
        <AdminSpeedometerSkinsTab
          skins={cosmetics?.speedometer_skins ?? []}
          onReload={loadAll}
          onNotice={setNotice}
          onError={setError}
          onGrant={(target) => void openGrantModal(target)}
          onArchive={setConfirmArchive}
        />
      ) : subView !== "pricing" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Catalog list */}
          <div className="max-h-[640px] min-w-0 space-y-3 overflow-y-auto overscroll-contain pr-1 lg:col-span-7">
            {(subView === "frames" ? (cosmetics?.frames ?? []) : (cosmetics?.badges ?? [])).map(
              (item) => {
                const sourceLabel =
                  item.source_type === "beta_reward"
                    ? "Beta Reward"
                    : item.source_type === "subscription"
                      ? "Subscription"
                      : item.source_type === "milestone"
                        ? "Milestone"
                        : item.source_type === "event"
                          ? "Event"
                          : "Shop";
                const isVerifiedFrame =
                  "is_verified_badge" in item && Boolean(item.is_verified_badge);

                return (
                  <div
                    key={item.code}
                    className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      {subView === "frames" ? (
                        <RevvAvatar name={item.title} frameCode={item.code} size={44} />
                      ) : (
                        <RevvBadge
                          badgeCode={item.code}
                          assetHash={item.asset_hash}
                          lottieUrl={item.lottie_url}
                          title={item.title}
                          size={44}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-sm font-bold text-foreground sm:text-base">
                            {item.title}
                          </span>
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
                            {sourceLabel}
                          </span>
                          {isVerifiedFrame && (
                            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-600 dark:text-sky-300">
                              Verified Checkmark
                            </span>
                          )}
                          {!item.is_active && (
                            <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] font-bold text-destructive">
                              Archived
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                        {(item.price_idr != null && item.price_idr > 0) ||
                        (item.price_usd_cents != null && item.price_usd_cents > 0) ? (
                          <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-semibold">
                            {item.price_idr != null && item.price_idr > 0 && (
                              <span className="text-amber-600 dark:text-amber-400">
                                {formatDbPrice("IDR", item.price_idr)}
                              </span>
                            )}
                            {item.price_usd_cents != null && item.price_usd_cents > 0 && (
                              <span className="text-sky-600 dark:text-sky-400">
                                {formatDbPrice("USD", item.price_usd_cents)}
                              </span>
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() =>
                          void openGrantModal({
                            kind: subView === "frames" ? "frame" : "badge",
                            code: item.code,
                            title: item.title,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-primary/35 bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20"
                        title="Grant directly to a rider"
                      >
                        <UserPlus className="size-3.5" />
                        Grant
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingKind(subView === "frames" ? "frame" : "badge");
                          setEditingExistingCode(item.code);
                          setCode(item.code);
                          setTitle(item.title);
                          setDescription(item.description);
                          setCategory(item.category);
                          setSourceType(item.source_type);
                          setConditionType(item.condition_type);
                          setConditionTargetCode(item.condition_target_code ?? "");
                          setPriceIdr(item.price_idr != null ? String(item.price_idr) : "");
                          setPriceUsdCents(
                            item.price_usd_cents != null ? String(item.price_usd_cents) : "",
                          );
                          setGooglePlaySku(
                            (item as { google_play_sku?: string | null }).google_play_sku ?? "",
                          );
                          setLottieRaw("");
                          setLottiePreview(null);
                        }}
                        className="rounded-xl border border-border bg-secondary/60 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        Edit
                      </button>
                      {item.is_active && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmArchive({
                              kind: subView === "frames" ? "frame" : "badge",
                              code: item.code,
                              title: item.title,
                            })
                          }
                          className="rounded-xl border border-destructive/40 bg-destructive/10 p-1.5 text-destructive hover:bg-destructive/20"
                          title="Archive cosmetic"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              },
            )}
          </div>

          {/* Create / Edit Lottie form */}
          <form
            onSubmit={handleSaveCosmetic}
            className="min-w-0 space-y-4 rounded-2xl border border-border/80 bg-card p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                {editingExistingCode
                  ? `Edit ${editingKind === "frame" ? "Frame" : "Badge"}: ${editingExistingCode}`
                  : `Add New ${editingKind === "frame" ? "Avatar Frame" : "Animated Badge"}`}
              </h3>
              {editingExistingCode && (
                <button
                  type="button"
                  onClick={() => resetForm(editingKind)}
                  className="text-xs text-muted-foreground underline"
                >
                  New Item
                </button>
              )}
            </div>

            {!editingExistingCode && (
              <div>
                <label className="text-xs uppercase text-muted-foreground">
                  Unique Code (snake_case)
                </label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={editingKind === "frame" ? "frame_sunmori_2026" : "anim_turbo_spark"}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="text-xs uppercase text-muted-foreground">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Closed Beta Pioneer / Redline Flame"
                className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs uppercase text-muted-foreground">Description</label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase text-muted-foreground">Source Track</label>
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  <option value="purchase">Paid Shop</option>
                  <option value="beta_reward">Closed Beta Free</option>
                  <option value="milestone">Milestone Free</option>
                  <option value="event">Event Exclusive</option>
                  <option value="subscription">Subscription Tier</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground">Unlock Condition</label>
                <select
                  value={conditionType}
                  onChange={(e) => setConditionType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  <option value="none">None (Shop / Manual)</option>
                  <option value="achievement">Achievement Milestone</option>
                  <option value="badge">Badge Unlocked</option>
                  <option value="event_completed">Event Completed</option>
                  <option value="beta_tester">Closed Beta Tester</option>
                  <option value="subscription_tier">Subscription Tier</option>
                </select>
              </div>
            </div>

            {conditionType !== "none" && (
              <div>
                <label className="text-xs uppercase text-muted-foreground">
                  Condition Target Code (e.g. odometer, special_century, event slug)
                </label>
                <input
                  value={conditionTargetCode}
                  onChange={(e) => setConditionTargetCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase text-muted-foreground">
                  Indonesia Price (IDR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={priceIdr}
                  onChange={(e) => setPriceIdr(e.target.value)}
                  placeholder="24900"
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-muted-foreground">
                  Global Master (USD Cents)
                </label>
                <input
                  type="number"
                  min={0}
                  value={priceUsdCents}
                  onChange={(e) => setPriceUsdCents(e.target.value)}
                  placeholder="199"
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase text-muted-foreground">
                Google Play SKU (Optional Override)
              </label>
              <input
                value={googlePlaySku}
                onChange={(e) => setGooglePlaySku(e.target.value)}
                placeholder={
                  editingKind === "frame"
                    ? "revv_frame_example"
                    : "revv_badge_example"
                }
                className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs uppercase text-muted-foreground">
                  Lottie JSON (Max 200 KB)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                  <Upload className="size-3.5" />
                  Upload .json
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => void handleLottieFileUpload(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              <textarea
                rows={4}
                value={lottieRaw}
                onChange={(e) => handleLottieTextChange(e.target.value)}
                placeholder='{"v":"5.7.4","fr":30,"ip":0,"op":90,"w":200,"h":200,"layers":[...]}'
                className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
              />
              {lottiePreview && (
                <div className="mt-2 flex items-center gap-3 rounded-lg border border-border/60 bg-background/60 p-3">
                  <div className="size-16 shrink-0">
                    <Lottie src={lottiePreview} loop autoplay className="size-16" />
                  </div>
                  <span className="text-xs text-emerald-400 font-semibold">
                    Valid Lottie vector preview ready!
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-display text-sm font-bold uppercase text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <Plus className="size-4" />
              {saving ? "Saving to Database..." : "Save to Database (Live)"}
            </button>
          </form>
        </div>
      ) : (
        /* DB Subscription Pricing Editor */
        <div className="space-y-5">
          <div className="grid gap-3 md:grid-cols-3">
            {rules.map((r) => (
              <div key={r.region_code} className="rounded-xl border border-border/80 bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold">{r.label}</span>
                  <code className="rounded bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">
                    {r.region_code} · {r.currency_code}
                  </code>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  FX Rate: {r.usd_to_local_rate} · Discount Factor: {r.discount_factor}x
                </p>
              </div>
            ))}
          </div>

          <div className="max-h-[540px] overflow-auto overscroll-contain rounded-xl border border-border/80 bg-card">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-border/70 bg-card/95 backdrop-blur text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Plan Key</th>
                  <th className="px-4 py-3">Tier / Period</th>
                  <th className="px-4 py-3">Label</th>
                  <th className="px-4 py-3">Global Master (USD Cents)</th>
                  <th className="px-4 py-3">Indonesia Override (IDR)</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {plans.map((p) => {
                  const d = planDrafts[p.plan_key] ?? {
                    usd: String(p.base_price_usd_cents),
                    idr: p.idr_override_amount != null ? String(p.idr_override_amount) : "",
                    label: p.label,
                  };
                  return (
                    <tr key={p.plan_key}>
                      <td className="px-4 py-3 text-xs">{p.plan_key}</td>
                      <td className="px-4 py-3 text-xs">
                        <span className="font-semibold">{p.brand_name}</span>
                        <div className="text-muted-foreground">
                          {p.tier_code} · {p.billing_period} ({p.duration_hours}h)
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          value={d.label}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({
                              ...prev,
                              [p.plan_key]: { ...d, label: e.target.value },
                            }))
                          }
                          className="w-48 rounded border border-border bg-secondary/40 px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={d.usd}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({
                              ...prev,
                              [p.plan_key]: { ...d, usd: e.target.value },
                            }))
                          }
                          className="w-28 rounded border border-border bg-secondary/40 px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={d.idr}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({
                              ...prev,
                              [p.plan_key]: { ...d, idr: e.target.value },
                            }))
                          }
                          className="w-32 rounded border border-border bg-secondary/40 px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openPlanEditor(p)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary"
                          >
                            Limits &amp; Details
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSavePlanPrice(p.plan_key)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90"
                          >
                            <Save className="size-3.5" />
                            Save
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Coins className="size-4 text-primary" />
            All subscription, weekday/weekend pass, and Club Boost prices are fetched exclusively
            from PostgreSQL at runtime.
          </p>
        </div>
      )}

      <ModalShell
        open={Boolean(editingPlan)}
        onClose={() => setEditingPlan(null)}
        title={`Edit Plan & Entitlement Limits — ${editingPlan?.plan_key ?? ""}`}
        subtitle="Changes apply immediately in PostgreSQL for both Mobile & Web."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={(e) => void handleSavePlanModal(e)} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
                Tier Enum
              </label>
              <select
                value={planTierCode}
                onChange={(e) => setPlanTierCode(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
              >
                <option value="rookie">rookie (Free / Ignition)</option>
                <option value="street">street (Throttle / Pass)</option>
                <option value="apex">apex (Apex)</option>
                <option value="grand_tourer">grand_tourer (Grand Tourer)</option>
                <option value="booster_item">booster_item (Club Booster)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
                Plan Name (Brand)
              </label>
              <input
                value={planBrandName}
                onChange={(e) => setPlanBrandName(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
                Label
              </label>
              <input
                value={planLabel}
                onChange={(e) => setPlanLabel(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
                  USD Cents
                </label>
                <input
                  type="number"
                  min={0}
                  value={planUsdCents}
                  onChange={(e) => setPlanUsdCents(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
                  IDR Override
                </label>
                <input
                  type="number"
                  min={0}
                  value={planIdrOverride}
                  onChange={(e) => setPlanIdrOverride(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
              Google Play SKU
            </label>
            <input
              value={planGooglePlaySku}
              onChange={(e) => setPlanGooglePlaySku(e.target.value)}
              placeholder="e.g. revv_throttle_monthly"
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground">
              Description / Tagline
            </label>
            <textarea
              rows={2}
              value={planTagline}
              onChange={(e) => setPlanTagline(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            />
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/20 p-3.5">
            <div className="mb-2.5 text-[11px] font-bold uppercase text-primary">
              Entitlement Limits (limits_json · -1 = Unlimited)
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                { key: "garage_bikes", label: "Garage Bikes" },
                { key: "saved_routes", label: "Saved Routes" },
                { key: "saved_places", label: "Saved Places (-1=∞)" },
                { key: "hosted_voice_riders", label: "Voice Riders" },
                { key: "radar_radius_km", label: "Radar Radius (km)" },
                { key: "daily_traffic_routes", label: "Daily Google Routes" },
                { key: "revv_play_max_res", label: "REVV.PLAY Max Res" },
                { key: "revv_play_mix_monthly_limit", label: "Mix/Mo (-1=∞)" },
                { key: "analytics_days", label: "Analytics Days" },
                { key: "ride_log_days", label: "Ride Log Days" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="mb-0.5 block text-[10px] text-muted-foreground">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    value={String(planLimits[field.key] ?? 0)}
                    onChange={(e) =>
                      setPlanLimits((prev) => ({
                        ...prev,
                        [field.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded border border-border bg-card px-2 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-4">
              {[
                { key: "has_google_traffic_nav", label: "Google Traffic Nav" },
                { key: "left_behind_alert", label: "Left-Behind Smart Alert" },
                { key: "maintenance_all_bikes", label: "Maintenance All Bikes" },
                { key: "radar_stealth_mode", label: "Radar Stealth Mode" },
                { key: "radar_brand_filter", label: "Radar Brand Filter" },
              ].map((toggle) => (
                <label key={toggle.key} className="flex items-center gap-1.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(planLimits[toggle.key])}
                    onChange={(e) =>
                      setPlanLimits((prev) => ({
                        ...prev,
                        [toggle.key]: e.target.checked,
                      }))
                    }
                  />
                  {toggle.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={planIsActive}
                onChange={(e) => setPlanIsActive(e.target.checked)}
              />
              Plan Active
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPlanModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                <Save className="size-3.5" />
                {savingPlanModal ? "Saving..." : "Save Plan & Limits"}
              </button>
            </div>
          </div>
        </form>
      </ModalShell>

      <ConfirmDialog
        open={Boolean(confirmArchive)}
        title={`Archive ${confirmArchive?.kind === "frame" ? "Avatar Frame" : "Animated Badge"}`}
        message={`Archive "${confirmArchive?.title ?? ""}"? Riders who already own it keep access, while shop/unlock visibility is paused.`}
        confirmLabel="Archive"
        destructive
        busy={archiveBusy}
        onCancel={() => setConfirmArchive(null)}
        onConfirm={async () => {
          if (!confirmArchive) return;
          setArchiveBusy(true);
          setError(null);
          try {
            if (confirmArchive.kind === "frame") {
              await archiveAdminFrame(confirmArchive.code);
            } else if (confirmArchive.kind === "speedometer_skin") {
              await archiveAdminSpeedometerSkin(confirmArchive.code);
            } else {
              await archiveAdminBadge(confirmArchive.code);
            }
            invalidateCosmeticsCatalogCache();
            setNotice(`Archived "${confirmArchive.title}".`);
            setConfirmArchive(null);
            await loadAll();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to archive cosmetic.");
          } finally {
            setArchiveBusy(false);
          }
        }}
      />

      {grantTarget && (
        <ModalShell
          open
          onClose={() => {
            if (!grantBusyUserId) {
              setGrantError(null);
              setGrantTarget(null);
            }
          }}
          title={
            <h4 className="font-display text-base font-bold">
              Grant {grantTarget.kind === "frame" ? "Frame" : "Badge"}: {grantTarget.title}
            </h4>
          }
          subtitle="Select a rider to grant permanent access immediately (including paid shop items and bundled badges)."
          maxWidthClass="max-w-lg"
          panelClassName="p-5 space-y-4"
        >
          {grantError && (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {grantError}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={riderQuery}
                onChange={(e) => setRiderQuery(e.target.value)}
                placeholder="Search rider name, @handle, email…"
                className="w-full rounded-xl border border-border bg-secondary/40 py-2 pl-9 pr-3 text-xs focus:border-primary focus:outline-none"
              />
            </div>
            {(grantTarget.kind === "frame" || grantTarget.kind === "speedometer_skin") && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={grantAutoEquip}
                  onChange={(e) => setGrantAutoEquip(e.target.checked)}
                  className="accent-primary"
                />
                Auto-equip
              </label>
            )}
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {riderList
              .filter((r) => {
                const q = riderQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  (r.username || "").toLowerCase().includes(q) ||
                  (r.first_name || "").toLowerCase().includes(q) ||
                  (r.last_name || "").toLowerCase().includes(q) ||
                  (r.email || "").toLowerCase().includes(q)
                );
              })
              .slice(0, 30)
              .map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <RevvAvatar
                      src={r.avatar_url}
                      name={r.first_name || r.username || "Rider"}
                      size={32}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-foreground">
                        {[r.first_name, r.last_name].filter(Boolean).join(" ") || r.username}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        @{r.username || "rider"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(grantBusyUserId)}
                    onClick={async () => {
                      setGrantBusyUserId(r.id);
                      setError(null);
                      setGrantError(null);
                      try {
                        const itemType =
                          grantTarget.code === "beta_pioneer" ? "early_user" : grantTarget.kind;
                        const res = await grantAdminUserCosmetic(r.id, {
                          item_type: itemType,
                          code: grantTarget.code,
                          auto_equip:
                            grantTarget.kind === "frame" || grantTarget.kind === "speedometer_skin"
                              ? grantAutoEquip
                              : undefined,
                        });
                        invalidateCosmeticsCatalogCache();
                        const bundleSuffix = res.bundled_badge_code
                          ? ` (+ bundled badge ${res.bundled_badge_code})`
                          : "";
                        setNotice(
                          `Granted "${grantTarget.title}"${bundleSuffix} to @${r.username}.`,
                        );
                        setGrantTarget(null);
                      } catch (err) {
                        const msg = err instanceof Error ? err.message : "Grant failed.";
                        setGrantError(msg);
                        setError(msg);
                      } finally {
                        setGrantBusyUserId(null);
                      }
                    }}
                    className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {grantBusyUserId === r.id ? "Granting…" : "Grant"}
                  </button>
                </div>
              ))}
          </div>
        </ModalShell>
      )}
    </div>
  );
}
