import { Gauge, Gift, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { type AdminSpeedometerSkinItem, saveAdminSpeedometerSkin } from "@/lib/api-cosmetics-admin";
import { invalidateCosmeticsCatalogCache } from "@/lib/cosmetics-cache";

interface AdminSpeedometerSkinsTabProps {
  skins: AdminSpeedometerSkinItem[];
  onReload: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onGrant: (target: { kind: "speedometer_skin"; code: string; title: string }) => void;
  onArchive: (target: { kind: "speedometer_skin"; code: string; title: string }) => void;
}

export function AdminSpeedometerSkinsTab({
  skins,
  onReload,
  onNotice,
  onError,
  onGrant,
  onArchive,
}: AdminSpeedometerSkinsTabProps) {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [assetKey, setAssetKey] = useState("");
  const [sourceType, setSourceType] = useState("purchase");
  const [priceIdr, setPriceIdr] = useState("19000");
  const [priceUsdCents, setPriceUsdCents] = useState("199");
  const [googlePlaySku, setGooglePlaySku] = useState("");
  const [sortOrder, setSortOrder] = useState("100");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingCode(null);
    setCode("");
    setTitle("");
    setSubtitle("");
    setDescription("");
    setAssetKey("");
    setSourceType("purchase");
    setPriceIdr("19000");
    setPriceUsdCents("199");
    setGooglePlaySku("");
    setSortOrder("100");
    setIsActive(true);
  };

  const handleEdit = (skin: AdminSpeedometerSkinItem) => {
    setEditingCode(skin.code);
    setCode(skin.code);
    setTitle(skin.title);
    setSubtitle(skin.subtitle ?? "");
    setDescription(skin.description ?? "");
    setAssetKey(skin.asset_key ?? skin.code);
    setSourceType(skin.source_type ?? "purchase");
    setPriceIdr(skin.price_idr != null ? String(skin.price_idr) : "");
    setPriceUsdCents(skin.price_usd_cents != null ? String(skin.price_usd_cents) : "");
    setGooglePlaySku(skin.google_play_sku ?? "");
    setSortOrder(String(skin.sort_order ?? 100));
    setIsActive(skin.is_active);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const parsedIdr = priceIdr.trim() ? Number.parseInt(priceIdr.trim(), 10) : null;
      const parsedUsd = priceUsdCents.trim() ? Number.parseInt(priceUsdCents.trim(), 10) : null;
      const parsedSort = sortOrder.trim() ? Number.parseInt(sortOrder.trim(), 10) : 100;
      await saveAdminSpeedometerSkin(
        {
          ...(editingCode ? {} : { code: code.trim() }),
          title: title.trim(),
          subtitle: subtitle.trim(),
          description: description.trim(),
          asset_key: assetKey.trim() || code.trim(),
          category: sourceType === "free" ? "free" : "shop",
          source_type: sourceType,
          price_idr: Number.isFinite(parsedIdr) ? parsedIdr : null,
          price_usd_cents: Number.isFinite(parsedUsd) ? parsedUsd : null,
          google_play_sku: googlePlaySku.trim() || null,
          sort_order: Number.isFinite(parsedSort) ? parsedSort : 100,
          is_active: isActive,
        },
        editingCode ?? undefined,
      );
      invalidateCosmeticsCatalogCache();
      onNotice(
        `Speedometer skin "${title.trim()}" saved to PostgreSQL (live immediately for manual grants).`,
      );
      resetForm();
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save speedometer skin.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Catalog list */}
      <div className="max-h-[640px] min-w-0 space-y-3 overflow-y-auto overscroll-contain pr-1 lg:col-span-7">
        {skins.length === 0 ? (
          <div className="rounded-xl border border-border bg-secondary/30 p-8 text-center text-sm text-muted-foreground">
            No speedometer skins found yet. Create one on the right.
          </div>
        ) : (
          skins.map((skin) => (
            <div
              key={skin.code}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card/80 p-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary/60 text-primary">
                  <Gauge className="size-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-semibold text-foreground">{skin.title}</span>
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {skin.code}
                    </span>
                    {!skin.is_active && (
                      <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
                        Archived
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {skin.subtitle || skin.description || "Speedometer dial skin"}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="uppercase">{skin.source_type}</span>
                    {skin.price_idr != null && skin.price_idr > 0 && (
                      <span>• Rp {skin.price_idr.toLocaleString("id-ID")}</span>
                    )}
                    {skin.price_usd_cents != null && skin.price_usd_cents > 0 && (
                      <span>• ${(skin.price_usd_cents / 100).toFixed(2)}</span>
                    )}
                    {skin.google_play_sku && <span>• SKU: {skin.google_play_sku}</span>}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onGrant({
                      kind: "speedometer_skin",
                      code: skin.code,
                      title: skin.title,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/20"
                  title="Manual grant to rider"
                >
                  <Gift className="size-3.5" />
                  Grant
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(skin)}
                  className="rounded-lg border border-border bg-secondary/50 p-1.5 text-foreground/80 transition hover:bg-secondary"
                  title="Edit skin"
                >
                  <Pencil className="size-3.5" />
                </button>
                {skin.is_active && (
                  <button
                    type="button"
                    onClick={() =>
                      onArchive({
                        kind: "speedometer_skin",
                        code: skin.code,
                        title: skin.title,
                      })
                    }
                    className="rounded-lg border border-destructive/30 bg-destructive/10 p-1.5 text-destructive transition hover:bg-destructive/20"
                    title="Archive skin"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit form */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="space-y-3 rounded-xl border border-border bg-card/80 p-4 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground">
            {editingCode ? `Edit Skin: ${editingCode}` : "New Speedometer Skin"}
          </h3>
          {editingCode && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Code</label>
            <input
              type="text"
              required={!editingCode}
              disabled={!!editingCode}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="neon_neko"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Asset Key
            </label>
            <input
              type="text"
              value={assetKey}
              onChange={(e) => setAssetKey(e.target.value)}
              placeholder="neon_neko"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Neon Neko"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Lime Cyber Cat"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Custom speedometer dial artwork…"
            className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Source</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/40 px-2 py-1.5 text-xs focus:border-primary focus:outline-none"
            >
              <option value="purchase">Purchase</option>
              <option value="free">Free</option>
              <option value="event">Event</option>
              <option value="admin">Admin Only</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Price (IDR)
            </label>
            <input
              type="number"
              value={priceIdr}
              onChange={(e) => setPriceIdr(e.target.value)}
              placeholder="19000"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              USD (cents)
            </label>
            <input
              type="number"
              value={priceUsdCents}
              onChange={(e) => setPriceUsdCents(e.target.value)}
              placeholder="199"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Google Play SKU
            </label>
            <input
              type="text"
              value={googlePlaySku}
              onChange={(e) => setGooglePlaySku(e.target.value)}
              placeholder="revv_speedo_neon_neko"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="100"
              className="w-full rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-primary"
          />
          Active in catalog
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          {saving ? "Saving…" : editingCode ? "Update Speedometer Skin" : "Create Speedometer Skin"}
        </button>
      </form>
    </div>
  );
}
