import { useCallback, useEffect, useState } from "react";
import { Calendar, Image as ImageIcon, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/revv/ConfirmDialog";
import {
  deleteAdminPromoBanner,
  deleteAdminRevvEvent,
  fetchAdminPromoBanners,
  fetchAdminRevvEvents,
  saveAdminPromoBanner,
  saveAdminRevvEvent,
  type AdminPromoBannerItem,
  type AdminRevvEventItem,
  type BannerDisplayModeEnum,
  type RevvEventTypeEnum,
} from "@/lib/api-cosmetics-admin";

const EVENT_TYPE_OPTIONS: { value: RevvEventTypeEnum; label: string }[] = [
  { value: "REVV_OPEN_BETA", label: "REVV_OPEN_BETA (Open Beta)" },
  { value: "REVV_CLOSED_BETA", label: "REVV_CLOSED_BETA (Closed Beta)" },
  { value: "REVV_RALLY_EVENT", label: "REVV_RALLY_EVENT (Rally Event)" },
  { value: "REVV_SEASON_EVENT", label: "REVV_SEASON_EVENT (Season Event)" },
  { value: "REVV_COMMUNITY_EVENT", label: "REVV_COMMUNITY_EVENT (Community Event)" },
];

const BANNER_MODE_OPTIONS: { value: BannerDisplayModeEnum; label: string }[] = [
  { value: "RECURRING", label: "RECURRING (Every app launch)" },
  { value: "PERIODIC", label: "PERIODIC (Every N launches, e.g. 2–5x)" },
  { value: "ONCE", label: "ONCE (Show once, no persistent cache)" },
];

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalToIso(localStr: string): string | null {
  const trimmed = localStr.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function AdminRevvEventsPanel({ onNotice }: { onNotice?: (msg: string) => void }) {
  const [events, setEvents] = useState<AdminRevvEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminRevvEventItem | null>(null);

  const [eventType, setEventType] = useState<RevvEventTypeEnum>("REVV_OPEN_BETA");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("2026-12-07T00:00");
  const [endDate, setEndDate] = useState("2026-12-31T23:59");
  const [grantFrameCode, setGrantFrameCode] = useState("open_beta_pioneer");
  const [grantBadgeCode, setGrantBadgeCode] = useState("open_beta_pioneer_badge");
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEvents(await fetchAdminRevvEvents());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load REVV events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setEventType("REVV_RALLY_EVENT");
    setTitle("");
    setDescription("");
    setStartDate("2026-12-07T00:00");
    setEndDate("2026-12-31T23:59");
    setGrantFrameCode("");
    setGrantBadgeCode("");
    setIsActive(true);
  };

  const selectForEdit = (ev: AdminRevvEventItem) => {
    setEditingId(ev.id);
    setEventType(ev.event_type);
    setTitle(ev.title);
    setDescription(ev.description);
    setStartDate(toDatetimeLocalValue(ev.start_date));
    setEndDate(toDatetimeLocalValue(ev.end_date));
    setGrantFrameCode(ev.grant_frame_code ?? "");
    setGrantBadgeCode(ev.grant_badge_code ?? "");
    setIsActive(ev.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const startIso = fromDatetimeLocalToIso(startDate);
    const endIso = fromDatetimeLocalToIso(endDate);
    if (!startIso || !endIso) {
      setError("Please select valid Start and End dates.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveAdminRevvEvent(
        {
          event_type: eventType,
          title: title.trim(),
          description: description.trim(),
          start_date: startIso,
          end_date: endIso,
          grant_frame_code: grantFrameCode.trim() || null,
          grant_badge_code: grantBadgeCode.trim() || null,
          is_active: isActive,
        },
        editingId ?? undefined,
      );
      onNotice?.(editingId ? "Updated REVV event (cache refreshed)." : "Created REVV event.");
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deleteAdminRevvEvent(confirmDelete.id);
      onNotice?.(`Deleted event "${confirmDelete.title}".`);
      setConfirmDelete(null);
      if (editingId === confirmDelete.id) resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-black uppercase tracking-tight">
            REVV Global Events & Auto-Reward Grants
          </h2>
          <p className="text-xs text-muted-foreground">
            Checked on mobile splash screen (60s RAM cache). Automatically grants configured avatar
            frames & badges during the active event window.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
          >
            <Plus className="size-3.5" />
            New Event
          </button>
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
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 font-mono text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="max-h-[540px] overflow-auto rounded-xl border border-border/80 bg-card">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-border/70 bg-card/95 backdrop-blur uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Window</th>
                  <th className="px-4 py-3">Rewards</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-secondary/20">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-foreground">{ev.title}</div>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <code className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                          {ev.event_type}
                        </code>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            ev.is_active
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {ev.is_active ? "ACTIVE" : "PAUSED"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">
                      <div>Start: {new Date(ev.start_date).toLocaleString()}</div>
                      <div>End: {new Date(ev.end_date).toLocaleString()}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">
                      {ev.grant_frame_code && <div>Frame: {ev.grant_frame_code}</div>}
                      {ev.grant_badge_code && <div>Badge: {ev.grant_badge_code}</div>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => selectForEdit(ev)}
                          className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold hover:bg-secondary"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(ev)}
                          className="rounded-lg border border-destructive/40 p-1 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && events.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      No REVV events configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-3.5 rounded-xl border border-border/80 bg-card p-5 lg:col-span-5"
        >
          <div className="flex items-center gap-2 font-display text-sm font-bold uppercase">
            <Calendar className="size-4 text-primary" />
            {editingId ? "Edit REVV Event" : "Create REVV Event"}
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Event Type (Enum)
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as RevvEventTypeEnum)}
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
            >
              {EVENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Event Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. REVV Open Beta Launch"
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Start Date
              </label>
              <input
                type="datetime-local"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                End Date
              </label>
              <input
                type="datetime-local"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Auto-Grant Frame Code
              </label>
              <input
                value={grantFrameCode}
                onChange={(e) => setGrantFrameCode(e.target.value)}
                placeholder="open_beta_pioneer"
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Auto-Grant Badge Code
              </label>
              <input
                value={grantBadgeCode}
                onChange={(e) => setGrantBadgeCode(e.target.value)}
                placeholder="open_beta_pioneer_badge"
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-border"
            />
            Event Active
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {saving ? "Saving..." : editingId ? "Update Event" : "Create Event"}
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete REVV Event"
        message={`Delete "${confirmDelete?.title ?? ""}"? Riders who already received event cosmetics will keep them.`}
        confirmLabel="Delete"
        destructive
        busy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

export function AdminTopBannersPanel({ onNotice }: { onNotice?: (msg: string) => void }) {
  const [banners, setBanners] = useState<AdminPromoBannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminPromoBannerItem | null>(null);

  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [displayMode, setDisplayMode] = useState<BannerDisplayModeEnum>("PERIODIC");
  const [minOpens, setMinOpens] = useState("2");
  const [maxOpens, setMaxOpens] = useState("5");
  const [priority, setPriority] = useState("10");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBanners(await fetchAdminPromoBanners());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load banners");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setImageUrl("");
    setActionUrl("");
    setDisplayMode("PERIODIC");
    setMinOpens("2");
    setMaxOpens("5");
    setPriority("10");
    setStartsAt("");
    setEndsAt("");
    setIsActive(true);
  };

  const selectForEdit = (b: AdminPromoBannerItem) => {
    setEditingId(b.id);
    setTitle(b.title);
    setImageUrl(b.image_url);
    setActionUrl(b.action_url ?? "");
    setDisplayMode(b.display_mode);
    setMinOpens(String(b.periodic_min_opens));
    setMaxOpens(String(b.periodic_max_opens));
    setPriority(String(b.priority));
    setStartsAt(toDatetimeLocalValue(b.starts_at));
    setEndsAt(toDatetimeLocalValue(b.ends_at));
    setIsActive(b.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await saveAdminPromoBanner(
        {
          title: title.trim(),
          image_url: imageUrl.trim(),
          action_url: actionUrl.trim() || null,
          display_mode: displayMode,
          periodic_min_opens: Math.max(1, Number(minOpens) || 2),
          periodic_max_opens: Math.max(1, Number(maxOpens) || 5),
          priority: Number(priority) || 0,
          starts_at: fromDatetimeLocalToIso(startsAt),
          ends_at: fromDatetimeLocalToIso(endsAt),
          is_active: isActive,
        },
        editingId ?? undefined,
      );
      onNotice?.(editingId ? "Updated Dynamic Top Banner." : "Created Dynamic Top Banner.");
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save banner");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await deleteAdminPromoBanner(confirmDelete.id);
      onNotice?.(`Deleted banner "${confirmDelete.title}".`);
      setConfirmDelete(null);
      if (editingId === confirmDelete.id) resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete banner");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-black uppercase tracking-tight">
            Dynamic Top Banners (Splash-Preloaded)
          </h2>
          <p className="text-xs text-muted-foreground">
            Preloaded during mobile splash screen so images appear instantly with zero pop-in.
            Supports RECURRING, PERIODIC (every 2–5 opens), and ONCE modes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
          >
            <Plus className="size-3.5" />
            New Banner
          </button>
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
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 font-mono text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="max-h-[580px] space-y-3 overflow-y-auto pr-1 lg:col-span-7">
          {banners.map((b) => (
            <div
              key={b.id}
              className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center"
            >
              <img
                src={b.image_url}
                alt={b.title}
                className="h-20 w-32 shrink-0 rounded-lg border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-foreground">{b.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <code className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {b.display_mode}
                    {b.display_mode === "PERIODIC"
                      ? ` (${b.periodic_min_opens}–${b.periodic_max_opens} opens)`
                      : ""}
                  </code>
                  <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px]">
                    Priority {b.priority}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      b.is_active
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {b.is_active ? "ACTIVE" : "PAUSED"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => selectForEdit(b)}
                  className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-secondary"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(b)}
                  className="rounded-lg border border-destructive/40 p-1.5 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
          {!loading && banners.length === 0 && (
            <div className="rounded-xl border border-border/80 bg-card p-8 text-center text-xs text-muted-foreground">
              No Dynamic Top Banners configured yet.
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-3.5 rounded-xl border border-border/80 bg-card p-5 lg:col-span-5"
        >
          <div className="flex items-center gap-2 font-display text-sm font-bold uppercase">
            <ImageIcon className="size-4 text-primary" />
            {editingId ? "Edit Top Banner" : "Create Top Banner"}
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. REVV Open Beta Now Live!"
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Image URL (HTTPS)
            </label>
            <input
              required
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
            />
            {imageUrl.startsWith("http") && (
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                  <span>Live Mobile Banner Preview (1:1)</span>
                  <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px]">
                    {displayMode}
                  </span>
                </div>
                <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[24px] border border-white/15 bg-[#0E1117] shadow-2xl">
                  <div className="relative min-h-[200px] w-full overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={title || "Mobile Banner Preview"}
                      className="block max-h-[360px] min-h-[200px] w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          title.trim().length > 0
                            ? "linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,0.58) 72%, rgba(0,0,0,0.92) 100%)"
                            : "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.32) 100%)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm"
                    >
                      <X className="size-4" />
                    </div>
                    {(title.trim().length > 0 || actionUrl.trim().length > 0) && (
                      <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-7 text-left">
                        {title.trim().length > 0 && (
                          <p className="text-base font-black leading-snug tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                            {title}
                          </p>
                        )}
                        {actionUrl.trim().length > 0 && (
                          <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#E50914] px-3 py-1 text-[11px] font-extrabold text-white">
                            Explore →
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
              Display Frequency
            </label>
            <select
              value={displayMode}
              onChange={(e) => setDisplayMode(e.target.value as BannerDisplayModeEnum)}
              className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
            >
              {BANNER_MODE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {displayMode === "PERIODIC" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  Min Opens
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={minOpens}
                  onChange={(e) => setMinOpens(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                  Max Opens
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={maxOpens}
                  onChange={(e) => setMaxOpens(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
                />
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Starts At (Optional)
              </label>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Ends At (Optional)
              </label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Priority
              </label>
              <input
                type="number"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                Action URL (Optional)
              </label>
              <input
                value={actionUrl}
                onChange={(e) => setActionUrl(e.target.value)}
                placeholder="https://revv.one/..."
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-border"
            />
            Banner Active
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {saving ? "Saving..." : editingId ? "Update Banner" : "Create Banner"}
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Top Banner"
        message={`Delete "${confirmDelete?.title ?? ""}"?`}
        confirmLabel="Delete"
        destructive
        busy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
