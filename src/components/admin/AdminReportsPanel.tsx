import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Flag,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { authRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface ReportReasonItem {
  code: string;
  target_type: "all" | "post" | "profile";
  label: string;
  description?: string | null;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

export interface AdminReportItem {
  id: string;
  reporter_id: string;
  reporter_username: string;
  reporter_display_name: string;
  target_type: "post" | "profile";
  target_id: string;
  target_preview?: string | null;
  reason_code: string;
  reason_label: string;
  details?: string | null;
  status: "open" | "reviewed" | "dismissed" | "actioned";
  created_at: string;
  reviewed_at?: string | null;
}

export interface AdminReportedUserGroup {
  reported_user_id: string;
  username: string;
  display_name: string;
  avatar_url?: string | null;
  account_status: string;
  total_reports: number;
  open_reports: number;
  latest_report_at: string;
  reason_breakdown: { code: string; label: string; count: number }[];
  reports: AdminReportItem[];
}

interface AdminReportsPanelProps {
  onNotice?: (notice: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  open: "border-red-500/40 bg-red-500/12 text-red-400",
  reviewed: "border-sky-500/40 bg-sky-500/12 text-sky-400",
  dismissed: "border-border bg-secondary/60 text-muted-foreground",
  actioned: "border-emerald-500/40 bg-emerald-500/12 text-emerald-400",
};

function formatDateTimeCompact(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function AdminReportsPanel({ onNotice }: AdminReportsPanelProps) {
  const [groups, setGroups] = useState<AdminReportedUserGroup[]>([]);
  const [reasons, setReasons] = useState<ReportReasonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [targetFilter, setTargetFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedUsers, setExpandedUsers] = useState<Record<string, boolean>>({});
  const [showReasonsManager, setShowReasonsManager] = useState(false);

  // Reason form state
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [reasonCode, setReasonCode] = useState("");
  const [reasonLabel, setReasonLabel] = useState("");
  const [reasonTarget, setReasonTarget] = useState<"all" | "post" | "profile">("all");
  const [reasonDesc, setReasonDesc] = useState("");
  const [reasonSort, setReasonSort] = useState(50);
  const [reasonActive, setReasonActive] = useState(true);
  const [savingReason, setSavingReason] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (targetFilter !== "all") params.set("target_type", targetFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const qs = params.toString();

      const [reportsRes, reasonsRes] = await Promise.all([
        authRequest<{ groups: AdminReportedUserGroup[] }>(
          `/admin/reports${qs ? `?${qs}` : ""}`,
        ),
        authRequest<ReportReasonItem[]>("/admin/report-reasons"),
      ]);
      setGroups(reportsRes.groups ?? []);
      setReasons(Array.isArray(reasonsRes) ? reasonsRes : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, targetFilter, searchQuery]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const totals = useMemo(() => {
    let total = 0;
    let open = 0;
    for (const g of groups) {
      total += g.total_reports;
      open += g.open_reports;
    }
    return { users: groups.length, total, open };
  }, [groups]);

  const toggleExpand = (userId: string) => {
    setExpandedUsers((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handleUpdateReportStatus = async (
    reportId: string,
    nextStatus: AdminReportItem["status"],
  ) => {
    try {
      await authRequest(`/admin/reports/${reportId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      onNotice?.(`Report marked as ${nextStatus}.`);
      await loadData();
    } catch (e) {
      onNotice?.(e instanceof Error ? e.message : "Failed to update report status");
    }
  };

  const handleBulkUserStatus = async (
    userId: string,
    nextStatus: AdminReportItem["status"],
  ) => {
    try {
      await authRequest(`/admin/reports/user/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      onNotice?.(`All reports for user marked as ${nextStatus}.`);
      await loadData();
    } catch (e) {
      onNotice?.(e instanceof Error ? e.message : "Failed to update user reports");
    }
  };

  const resetReasonForm = () => {
    setEditingCode(null);
    setReasonCode("");
    setReasonLabel("");
    setReasonTarget("all");
    setReasonDesc("");
    setReasonSort(50);
    setReasonActive(true);
  };

  const startEditReason = (r: ReportReasonItem) => {
    setEditingCode(r.code);
    setReasonCode(r.code);
    setReasonLabel(r.label);
    setReasonTarget(r.target_type);
    setReasonDesc(r.description ?? "");
    setReasonSort(r.sort_order);
    setReasonActive(r.is_active);
  };

  const handleSaveReason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasonLabel.trim()) return;
    setSavingReason(true);
    try {
      if (editingCode) {
        await authRequest(`/admin/report-reasons/${encodeURIComponent(editingCode)}`, {
          method: "PUT",
          body: JSON.stringify({
            target_type: reasonTarget,
            label: reasonLabel.trim(),
            description: reasonDesc.trim() || null,
            sort_order: Number(reasonSort) || 50,
            is_active: reasonActive,
          }),
        });
        onNotice?.(`Updated reason "${editingCode}".`);
      } else {
        await authRequest("/admin/report-reasons", {
          method: "POST",
          body: JSON.stringify({
            code: reasonCode.trim() || undefined,
            target_type: reasonTarget,
            label: reasonLabel.trim(),
            description: reasonDesc.trim() || null,
            sort_order: Number(reasonSort) || 50,
            is_active: reasonActive,
          }),
        });
        onNotice?.(`Created new report reason "${reasonLabel.trim()}".`);
      }
      resetReasonForm();
      await loadData();
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : "Failed to save reason");
    } finally {
      setSavingReason(false);
    }
  };

  const handleDeleteReason = async (code: string) => {
    try {
      await authRequest(`/admin/report-reasons/${encodeURIComponent(code)}`, {
        method: "DELETE",
      });
      onNotice?.(`Removed/deactivated reason "${code}".`);
      await loadData();
    } catch (err) {
      onNotice?.(err instanceof Error ? err.message : "Failed to delete reason");
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Header + Stats + Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <ShieldAlert className="size-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground sm:text-base">
                Moderation Reports (Grouped by User)
              </h2>
              <p className="text-xs text-muted-foreground">
                {totals.users} reported users • {totals.open} open • {totals.total} total reports
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowReasonsManager((v) => !v)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition",
                showReasonsManager
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border bg-background text-foreground hover:bg-secondary",
              )}
            >
              <Settings2 className="size-3.5" />
              Master Reasons ({reasons.length})
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-foreground hover:bg-secondary disabled:opacity-50"
            >
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>

        {/* Compact Responsive Filters */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "open", "reviewed", "dismissed", "actioned"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize transition",
                  statusFilter === s
                    ? "border-primary/40 bg-primary/12 text-primary"
                    : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground",
                )}
              >
                {s}
              </button>
            ))}
            <span className="mx-1 text-border">|</span>
            {(["all", "post", "profile"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTargetFilter(t)}
                className={cn(
                  "rounded-lg border px-2 py-1 text-[11px] font-semibold capitalize transition",
                  targetFilter === t
                    ? "border-foreground/30 bg-foreground text-background"
                    : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground",
                )}
              >
                {t === "all" ? "All Targets" : t}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search @user, reason, detail..."
              className="h-8 w-full rounded-lg border border-border bg-background pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Master Report Reasons On-The-Fly Editor */}
      {showReasonsManager && (
        <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Master Report Reasons (Synced to Devices via ETag)
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Changes immediately update device ETags on next splash/daily check.
              </p>
            </div>
            {editingCode && (
              <button
                type="button"
                onClick={resetReasonForm}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form
            onSubmit={handleSaveReason}
            className="grid grid-cols-1 gap-2 sm:grid-cols-12"
          >
            <input
              type="text"
              value={reasonCode}
              disabled={Boolean(editingCode)}
              onChange={(e) => setReasonCode(e.target.value)}
              placeholder="code (auto if empty)"
              className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-2 disabled:opacity-50"
            />
            <input
              type="text"
              required
              value={reasonLabel}
              onChange={(e) => setReasonLabel(e.target.value)}
              placeholder="Reason label (e.g. Spam or Scam)"
              className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-3"
            />
            <input
              type="text"
              value={reasonDesc}
              onChange={(e) => setReasonDesc(e.target.value)}
              placeholder="Short description..."
              className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs sm:col-span-3"
            />
            <select
              value={reasonTarget}
              onChange={(e) =>
                setReasonTarget(e.target.value as "all" | "post" | "profile")
              }
              className="h-8 rounded-lg border border-border bg-background px-2 text-xs sm:col-span-1"
            >
              <option value="all">all</option>
              <option value="post">post</option>
              <option value="profile">profile</option>
            </select>
            <input
              type="number"
              value={reasonSort}
              onChange={(e) => setReasonSort(Number(e.target.value))}
              title="Sort order"
              className="h-8 rounded-lg border border-border bg-background px-2 text-xs sm:col-span-1"
            />
            <button
              type="submit"
              disabled={savingReason}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 sm:col-span-2"
            >
              <Plus className="size-3.5" />
              {editingCode ? "Update" : "Add Reason"}
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {reasons.map((r) => (
              <div
                key={r.code}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs",
                  r.is_active
                    ? "border-border bg-background"
                    : "border-border/50 bg-secondary/40 opacity-60",
                )}
              >
                <button
                  type="button"
                  onClick={() => startEditReason(r)}
                  className="text-left hover:text-primary"
                  title={r.description || r.code}
                >
                  <span className="font-semibold">{r.label}</span>{" "}
                  <span className="text-[10px] text-muted-foreground">
                    [{r.code} • {r.target_type}]
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteReason(r.code)}
                  className="text-muted-foreground hover:text-destructive"
                  title="Delete or deactivate"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error / Loading / Empty */}
      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-14">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
          No reports match the current filters.
        </div>
      ) : (
        <div className="space-y-2.5">
          {groups.map((group) => {
            const isExpanded = Boolean(expandedUsers[group.reported_user_id]);
            return (
              <div
                key={group.reported_user_id}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                {/* Compact Group Header */}
                <div className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => toggleExpand(group.reported_user_id)}
                    className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                  >
                    <span className="mt-1 text-muted-foreground">
                      {isExpanded ? (
                        <ChevronDown className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-foreground">
                          {group.display_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          @{group.username}
                        </span>
                        <span
                          className={cn(
                            "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
                            group.account_status === "Suspended"
                              ? "border-red-500/40 bg-red-500/10 text-red-400"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
                          )}
                        >
                          {group.account_status}
                        </span>
                        {group.open_reports > 0 && (
                          <span className="rounded-md bg-red-500/15 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
                            {group.open_reports} OPEN
                          </span>
                        )}
                        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          {group.total_reports} total
                        </span>
                      </div>

                      {/* Reason Breakdown Pills + Latest Timestamp */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {group.reason_breakdown.map((rb) => (
                          <span
                            key={rb.code}
                            className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background/70 px-1.5 py-0.5 text-[10px] font-medium text-foreground"
                          >
                            <Flag className="size-2.5 text-primary" />
                            {rb.label} ({rb.count})
                          </span>
                        ))}
                        <span className="text-[10px] text-muted-foreground">
                          • Latest: {formatDateTimeCompact(group.latest_report_at)}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Quick Group Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 pl-6 sm:pl-0">
                    <button
                      type="button"
                      onClick={() =>
                        void handleBulkUserStatus(group.reported_user_id, "reviewed")
                      }
                      className="rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-semibold text-foreground hover:bg-secondary"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleBulkUserStatus(group.reported_user_id, "dismissed")
                      }
                      className="rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-secondary"
                    >
                      Dismiss All
                    </button>
                  </div>
                </div>

                {/* Expanded Individual Reports (Compact Responsive Table/List) */}
                {isExpanded && (
                  <div className="border-t border-border/70 bg-background/40 divide-y divide-border/60">
                    {group.reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="flex flex-col gap-2 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                                rep.target_type === "post"
                                  ? "border-amber-500/35 bg-amber-500/10 text-amber-400"
                                  : "border-purple-500/35 bg-purple-500/10 text-purple-400",
                              )}
                            >
                              {rep.target_type}
                            </span>
                            <span className="font-semibold text-foreground">
                              {rep.reason_label}
                            </span>
                            <span className="text-muted-foreground">
                              by <strong className="text-foreground">@{rep.reporter_username}</strong>
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              • {formatDateTimeCompact(rep.created_at)}
                            </span>
                          </div>
                          {rep.target_preview && (
                            <p className="truncate text-[11px] text-muted-foreground">
                              Target: {rep.target_preview}
                            </p>
                          )}
                          {rep.details && (
                            <p className="rounded-md bg-secondary/50 px-2 py-1 text-[11px] text-foreground">
                              “{rep.details}”
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold capitalize",
                              STATUS_BADGE[rep.status] ?? STATUS_BADGE['open'],
                            )}
                          >
                            {rep.status}
                          </span>
                          <select
                            value={rep.status}
                            onChange={(e) =>
                              void handleUpdateReportStatus(
                                rep.id,
                                e.target.value as AdminReportItem["status"],
                              )
                            }
                            aria-label="Update report status"
                            className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
                          >
                            <option value="open">open</option>
                            <option value="reviewed">reviewed</option>
                            <option value="dismissed">dismissed</option>
                            <option value="actioned">actioned</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
