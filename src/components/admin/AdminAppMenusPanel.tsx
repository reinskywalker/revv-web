import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { authRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface AdminAppMenuItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  icon_key: string;
  icon_url?: string | null;
  route_key: string;
  is_active: boolean;
  default_pinned: boolean;
  default_sort_order: number;
  modified_on: string;
}

const ICON_KEYS = [
  "play",
  "layers",
  "two_wheeler",
  "inventory",
  "storefront",
  "map",
  "explore",
  "groups",
  "shield",
  "trophy",
  "apps",
] as const;

export function AdminAppMenusPanel({ onNotice }: { onNotice?: (msg: string) => void }) {
  const [menus, setMenus] = useState<AdminAppMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [iconKey, setIconKey] = useState("apps");
  const [iconUrl, setIconUrl] = useState("");
  const [routeKey, setRouteKey] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [defaultPinned, setDefaultPinned] = useState(false);
  const [sortOrder, setSortOrder] = useState(60);

  const loadMenus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authRequest<AdminAppMenuItem[]>("/admin/menus");
      setMenus(Array.isArray(data) ? data : []);
    } catch (e) {
      onNotice?.(e instanceof Error ? e.message : "Failed to load app menus");
    } finally {
      setLoading(false);
    }
  }, [onNotice]);

  useEffect(() => {
    void loadMenus();
  }, [loadMenus]);

  const resetForm = () => {
    setEditingId(null);
    setCode("");
    setName("");
    setDescription("");
    setIconKey("apps");
    setIconUrl("");
    setRouteKey("");
    setIsActive(true);
    setDefaultPinned(false);
    setSortOrder(60);
  };

  const startEdit = (m: AdminAppMenuItem) => {
    setEditingId(m.id);
    setCode(m.code);
    setName(m.name);
    setDescription(m.description ?? "");
    setIconKey(m.icon_key);
    setIconUrl(m.icon_url ?? "");
    setRouteKey(m.route_key);
    setIsActive(m.is_active);
    setDefaultPinned(m.default_pinned);
    setSortOrder(m.default_sort_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !routeKey.trim()) return;
    setSaving(true);
    try {
      const payload = {
        code: code.trim() || undefined,
        name: name.trim(),
        description: description.trim() || null,
        icon_key: iconKey,
        icon_url: iconUrl.trim() || null,
        route_key: routeKey.trim(),
        is_active: isActive,
        default_pinned: defaultPinned,
        default_sort_order: Number(sortOrder) || 100,
      };
      if (editingId) {
        await authRequest(`/admin/menus/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        onNotice?.(`Updated menu "${name.trim()}".`);
      } else {
        await authRequest("/admin/menus", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onNotice?.(`Created menu "${name.trim()}".`);
      }
      resetForm();
      await loadMenus();
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : "Failed to save menu");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (m: AdminAppMenuItem) => {
    try {
      await authRequest(`/admin/menus/${m.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: m.name,
          description: m.description,
          icon_key: m.icon_key,
          icon_url: m.icon_url,
          route_key: m.route_key,
          is_active: !m.is_active,
          default_pinned: m.default_pinned,
          default_sort_order: m.default_sort_order,
        }),
      });
      onNotice?.(`${m.name} is now ${!m.is_active ? "active" : "disabled"}.`);
      await loadMenus();
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : "Failed to toggle menu");
    }
  };

  const handleDelete = async (m: AdminAppMenuItem) => {
    try {
      await authRequest(`/admin/menus/${m.id}`, { method: "DELETE" });
      onNotice?.(`Deleted menu "${m.name}".`);
      await loadMenus();
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : "Failed to delete menu");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-foreground">
              {editingId ? `Edit Menu (${code})` : "Add Master Feed Menu"}
            </h4>
            <p className="text-xs text-muted-foreground">
              Synced to mobile Feed quick-actions via ETag. Inactive menus appear greyed-out &amp; disabled.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="button"
              onClick={() => void loadMenus()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold"
            >
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={code}
            disabled={Boolean(editingId)}
            onChange={(e) => setCode(e.target.value)}
            placeholder="code (e.g. shop)"
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-2 disabled:opacity-50"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Display Name (e.g. SHOP)"
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-3"
          />
          <input
            type="text"
            required
            value={routeKey}
            onChange={(e) => setRouteKey(e.target.value)}
            placeholder="route_key (shop / url:https://...)"
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-3"
          />
          <select
            value={iconKey}
            onChange={(e) => setIconKey(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-2 text-xs sm:col-span-2"
          >
            {ICON_KEYS.map((k) => (
              <option key={k} value={k}>
                icon: {k}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            title="Default sort order"
            className="h-9 rounded-lg border border-border bg-background px-2 text-xs sm:col-span-2"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-5"
          />
          <input
            type="url"
            value={iconUrl}
            onChange={(e) => setIconUrl(e.target.value)}
            placeholder="Optional remote logo URL (https://...)"
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-3"
          />
          <label className="flex items-center gap-1.5 text-xs font-medium sm:col-span-1">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Active
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium sm:col-span-1">
            <input
              type="checkbox"
              checked={defaultPinned}
              onChange={(e) => setDefaultPinned(e.target.checked)}
            />
            Pin
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 sm:col-span-2"
          >
            <Plus className="size-3.5" />
            {editingId ? "Save" : "Add Menu"}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {menus.map((m) => (
            <div
              key={m.id}
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-3.5",
                m.is_active
                  ? "border-border bg-card"
                  : "border-border/50 bg-secondary/40 opacity-70",
              )}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-bold text-foreground">{m.name}</span>
                  <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {m.code}
                  </span>
                  {m.default_pinned && (
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                      DEFAULT PIN
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                      m.is_active
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-zinc-500/20 text-zinc-400",
                    )}
                  >
                    {m.is_active ? "Active" : "Disabled"}
                  </span>
                </div>
                {m.description && (
                  <p className="truncate text-xs text-muted-foreground">{m.description}</p>
                )}
                <p className="font-mono text-[10px] text-muted-foreground">
                  route: {m.route_key} • icon: {m.icon_key} • order: {m.default_sort_order}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void toggleActive(m)}
                  className="rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-semibold hover:bg-secondary"
                >
                  {m.is_active ? "Disable" : "Enable"}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(m)}
                  className="rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-semibold hover:bg-secondary"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(m)}
                  className="rounded-lg border border-border bg-background p-1.5 text-muted-foreground hover:text-destructive"
                  title="Delete menu"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
