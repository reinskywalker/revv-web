import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Handshake, Pencil, RefreshCw, Sparkles, XCircle } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api";
import {
  CURRENCY_OPTIONS,
  detectCurrencyFromLabel,
  formatNumericPrice,
  toSubmittedPriceLabel,
} from "@/lib/currency-format";
import {
  fetchAdminPartnerPrograms,
  reviewAdminPartnerProgram,
  type PartnerProgramItem,
  type PartnerProgramStatus,
} from "@/lib/api-partners";

export function AdminPartnerModerationPanel({ onNotice }: { onNotice?: (msg: string) => void }) {
  const [programs, setPrograms] = useState<PartnerProgramItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCurrency, setEditCurrency] = useState("IDR");
  const [editNormalPrice, setEditNormalPrice] = useState("");
  const [editMemberPrice, setEditMemberPrice] = useState("");
  const [editQuota, setEditQuota] = useState("");
  const [editActionUrl, setEditActionUrl] = useState("");

  const startEditing = (p: PartnerProgramItem) => {
    const detected = detectCurrencyFromLabel(p.member_price_label ?? p.normal_price_label);
    setEditingId(p.id);
    setEditTitle(p.title);
    setEditSubtitle(p.subtitle ?? "");
    setEditDescription(p.description);
    setEditCurrency(detected);
    setEditNormalPrice(
      p.normal_price_label ? formatNumericPrice(p.normal_price_label, detected) : "",
    );
    setEditMemberPrice(
      p.member_price_label ? formatNumericPrice(p.member_price_label, detected) : "",
    );
    setEditQuota(p.max_quota != null ? String(p.max_quota) : "");
    setEditActionUrl(p.action_url ?? "");
  };

  const handleSaveEdit = async (p: PartnerProgramItem) => {
    await handleReview(p, {
      status: p.status as PartnerProgramStatus,
      title: editTitle.trim() || p.title,
      subtitle: editSubtitle.trim() || null,
      description: editDescription.trim() || p.description,
      normal_price_label: toSubmittedPriceLabel(editNormalPrice, editCurrency),
      member_price_label: toSubmittedPriceLabel(editMemberPrice, editCurrency),
      max_quota: editQuota.trim() ? Math.max(1, Number(editQuota)) : null,
      external_url: editActionUrl.trim() || null,
    });
    setEditingId(null);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPrograms(await fetchAdminPartnerPrograms(statusFilter));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load partner programs.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleReview = async (
    item: PartnerProgramItem,
    update: Parameters<typeof reviewAdminPartnerProgram>[1],
  ) => {
    setBusyId(item.id);
    setError(null);
    try {
      await reviewAdminPartnerProgram(item.id, {
        status: update.status ?? (item.status as PartnerProgramStatus),
        ...update,
      });
      onNotice?.(`Updated partner program "${item.title}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update partner program.");
    } finally {
      setBusyId(null);
    }
  };

  const visiblePrograms =
    statusFilter === "ALL" ? programs : programs.filter((p) => p.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-black uppercase tracking-tight">
            <Handshake className="size-5 text-primary" />
            Partner Booking Passes Moderation
          </h2>
          <p className="text-xs text-muted-foreground">
            Approve, reject, or toggle In-Feed Boosted placement for submitted partner programs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="LIVE">Live</option>
            <option value="REJECTED">Rejected</option>
            <option value="ENDED">Ended</option>
          </select>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {visiblePrograms.map((p) => (
          <div
            key={p.id}
            className="flex flex-col gap-4 rounded-xl border border-border/80 bg-card p-4 lg:flex-row lg:items-center"
          >
            <img
              src={resolveMediaUrl(p.banner_url) ?? p.banner_url}
              alt={p.title}
              className="h-24 w-40 shrink-0 rounded-xl border border-border object-cover"
            />

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-foreground">{p.title}</span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold">
                  {p.status}
                </span>
                {p.is_boosted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                    <Sparkles className="size-3" />
                    BOOSTED
                  </span>
                )}
              </div>
              {p.subtitle && p.subtitle.trim() !== p.description.trim() && (
                <p className="text-xs text-foreground/85">{p.subtitle}</p>
              )}
              <p className="line-clamp-2 text-xs text-muted-foreground">{p.description}</p>
              <div className="flex flex-wrap gap-2 pt-1 text-[10px] text-muted-foreground">
                <span>Partner: {p.partner_name}</span>
                <span>
                  • Scope: {p.geo_scope} ({p.city || p.country_code || "Global"})
                </span>
                <span>• Expires: {new Date(p.expires_at).toLocaleDateString()}</span>
                <span>
                  • Claims: {p.claimed_count}/{p.max_quota ?? "∞"}
                </span>
                <span>• Font: {p.font_family}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {p.status !== "LIVE" && (
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => void handleReview(p, { status: "LIVE" })}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <CheckCircle2 className="size-3.5" />
                  Approve Live
                </button>
              )}
              {p.status === "LIVE" && (
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => void handleReview(p, { status: "ENDED" })}
                  className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                >
                  End
                </button>
              )}
              {p.status !== "REJECTED" && (
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() =>
                    void handleReview(p, {
                      status: "REJECTED",
                      review_note: "Does not meet REVV Partner guidelines.",
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  <XCircle className="size-3.5" />
                  Reject
                </button>
              )}
              <button
                type="button"
                disabled={busyId === p.id}
                onClick={() => (editingId === p.id ? setEditingId(null) : startEditing(p))}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
              >
                <Pencil className="size-3.5" />
                {editingId === p.id ? "Close" : "Edit"}
              </button>
              <button
                type="button"
                disabled={busyId === p.id}
                onClick={() => void handleReview(p, { is_boosted: !p.is_boosted })}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                  p.is_boosted
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
                    : "border-border text-muted-foreground hover:bg-secondary"
                }`}
              >
                <Sparkles className="size-3.5" />
                {p.is_boosted ? "Unboost" : "Boost Feed"}
              </button>
            </div>
            {editingId === p.id && (
              <div className="mt-3 w-full space-y-3 border-t border-border/70 pt-3">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Title"
                    className="rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground"
                  />
                  <input
                    value={editSubtitle}
                    onChange={(e) => setEditSubtitle(e.target.value)}
                    placeholder="Subtitle (optional)"
                    className="rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground"
                  />
                </div>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Description"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground"
                />
                <div className="grid gap-2.5 sm:grid-cols-4">
                  <select
                    value={editCurrency}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEditCurrency(next);
                      if (editNormalPrice)
                        setEditNormalPrice(formatNumericPrice(editNormalPrice, next));
                      if (editMemberPrice)
                        setEditMemberPrice(formatNumericPrice(editMemberPrice, next));
                    }}
                    className="rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5 text-xs text-foreground"
                  >
                    {CURRENCY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={editNormalPrice}
                    onChange={(e) =>
                      setEditNormalPrice(formatNumericPrice(e.target.value, editCurrency))
                    }
                    placeholder="Normal price"
                    className="rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground"
                  />
                  <input
                    value={editMemberPrice}
                    onChange={(e) =>
                      setEditMemberPrice(formatNumericPrice(e.target.value, editCurrency))
                    }
                    placeholder="Member perk price"
                    className="rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground"
                  />
                  <input
                    type="number"
                    min={1}
                    value={editQuota}
                    onChange={(e) => setEditQuota(e.target.value)}
                    placeholder="Max quota"
                    className="rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] text-muted-foreground">
                    Preview: {toSubmittedPriceLabel(editNormalPrice, editCurrency) ?? "-"} →{" "}
                    <b className="text-emerald-400">
                      {toSubmittedPriceLabel(editMemberPrice, editCurrency) ?? "-"}
                    </b>
                  </span>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => void handleSaveEdit(p)}
                    className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {!loading && visiblePrograms.length === 0 && (
          <div className="rounded-xl border border-border/80 bg-card p-8 text-center text-xs text-muted-foreground">
            No partner booking pass programs match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
