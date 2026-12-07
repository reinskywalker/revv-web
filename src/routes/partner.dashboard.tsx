import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Eye,
  Handshake,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import { RequireRole } from "@/components/revv/RequireRole";
import { resolveMediaUrl } from "@/lib/api";
import {
  fetchPartnerDashboard,
  verifyPartnerPass,
  type PartnerDashboardResponse,
  type VerifyPartnerPassResponse,
} from "@/lib/api-partners";
import { canAccessPartnerPortal } from "@/lib/utils";

export const Route = createFileRoute("/partner/dashboard")({
  head: () => ({
    meta: [
      { title: "Partner Portal — REVV Web" },
      {
        name: "description",
        content: "Manage REVV Partner Booking Pass programs, telemetry impressions, and pass verification.",
      },
    ],
  }),
  component: PartnerDashboardGuard,
});

function PartnerDashboardGuard() {
  return (
    <RequireRole
      allowed={canAccessPartnerPortal}
      loadingFallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <PartnerDashboardPage />
    </RequireRole>
  );
}

const STATUS_BADGE: Record<string, string> = {
  LIVE: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  PENDING_REVIEW: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  REJECTED: "bg-destructive/15 text-destructive border-destructive/30",
  ENDED: "bg-secondary text-muted-foreground border-border",
};

function PartnerDashboardPage() {
  const [data, setData] = useState<PartnerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [passCodeInput, setPassCodeInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedResult, setVerifiedResult] = useState<VerifyPartnerPassResponse | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchPartnerDashboard());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load partner dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleVerifyPass = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = passCodeInput.trim().toUpperCase();
    if (!cleaned) return;
    setVerifying(true);
    setVerifyError(null);
    setVerifiedResult(null);
    try {
      const res = await verifyPartnerPass(cleaned);
      setVerifiedResult(res);
      setPassCodeInput("");
      await load();
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "Unable to verify booking pass.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
            <Handshake className="size-3" />
            REVV Partner Portal
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-black tracking-tight text-foreground">
            Partner Program Dashboard
          </h1>
          <p className="text-xs text-muted-foreground">
            Create Booking Pass programs (training, track days, coaching, brand collabs) and verify
            claimed rider pass codes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            to="/partner/programs/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Create Booking Pass Program
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 font-mono text-xs text-destructive">
          {error}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Impressions</span>
            <Eye className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-display text-2xl font-black text-foreground">
            {(data?.total_impressions ?? 0).toLocaleString()}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Total Explore &amp; Feed views</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total Claims</span>
            <Ticket className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-display text-2xl font-black text-foreground">
            {(data?.total_claims ?? 0).toLocaleString()}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Digital Booking Passes issued</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Verified Redemptions</span>
            <CheckCircle2 className="size-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-2xl font-black text-foreground">
            {(data?.verified_redemptions ?? 0).toLocaleString()}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Checked-in rider passes</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Boosts</span>
            <Sparkles className="size-4 text-amber-400" />
          </div>
          <div className="mt-2 font-display text-2xl font-black text-foreground">
            {(data?.active_boosts ?? 0).toLocaleString()}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">In-Feed boosted partner slots</p>
        </div>
      </div>

      {/* Booking Pass Verifier (6-char REVV-XXXXXX) */}
      <div className="rounded-2xl border border-border/80 bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Booking Pass Verifier
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Enter the rider&apos;s Booking Pass code (e.g.{" "}
              <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[11px]">
                REVV-8A2F4C
              </code>
              ) to validate eligibility and mark it as redeemed.
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void handleVerifyPass(e)} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            value={passCodeInput}
            onChange={(e) => setPassCodeInput(e.target.value.toUpperCase())}
            placeholder="REVV-XXXXXX"
            maxLength={16}
            className="flex-1 rounded-xl border border-border bg-secondary/40 px-4 py-2.5 font-mono text-sm font-bold tracking-wider text-foreground uppercase focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={verifying || passCodeInput.trim().length < 4}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {verifying ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            Verify &amp; Mark Used
          </button>
        </form>

        {verifyError && (
          <div className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
            {verifyError}
          </div>
        )}

        {verifiedResult && (
          <div className="mt-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-400">
              <CheckCircle2 className="size-4" />
              Pass Verified Successfully ({verifiedResult.pass_code})
            </div>
            <div className="mt-1 text-foreground">
              Rider: <strong>{verifiedResult.rider_name}</strong> (@{verifiedResult.rider_username})
              {" • "}Program: <strong>{verifiedResult.program_title}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Partner Programs Table */}
      <div className="rounded-2xl border border-border/80 bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-foreground">
            Your Booking Pass Programs ({data?.programs.length ?? 0})
          </h2>
        </div>

        {loading && !data ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : (data?.programs.length ?? 0) === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-12 text-center">
            <p className="text-sm font-semibold text-foreground">No partner programs yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create your first Booking Pass program to reach riders in your area.
            </p>
            <Link
              to="/partner/programs/create"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" />
              Create Program
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/70 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2.5 pr-4">Program</th>
                  <th className="px-3 py-2.5">Scope</th>
                  <th className="px-3 py-2.5">Expires</th>
                  <th className="px-3 py-2.5">Claims / Quota</th>
                  <th className="px-3 py-2.5">Views</th>
                  <th className="pl-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {data?.programs.map((p) => (
                  <tr key={p.id} className="hover:bg-secondary/20">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveMediaUrl(p.banner_url) ?? p.banner_url}
                          alt={p.title}
                          className="h-12 w-20 shrink-0 rounded-lg border border-border object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-bold text-foreground">{p.title}</div>
                          <div className="truncate text-[11px] text-muted-foreground">
                            {p.partner_name} • {p.category.replace("_", " ")}
                          </div>
                          {p.rejection_reason && (
                            <div className="mt-0.5 text-[10px] text-destructive">
                              Note: {p.rejection_reason}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px]">
                      <div>{p.geo_scope}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {p.city || p.country_code || "Worldwide"}
                        {p.radius_km ? ` (${p.radius_km}km)` : ""}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                      {new Date(p.expires_at).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3 font-mono font-bold">
                      {p.claimed_count} / {p.max_quota ?? "∞"}
                    </td>
                    <td className="px-3 py-3 font-mono text-muted-foreground">
                      {p.impressions_count}
                    </td>
                    <td className="pl-3 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            STATUS_BADGE[p.status] ?? STATUS_BADGE["ENDED"]
                          }`}
                        >
                          {p.status}
                        </span>
                        {p.is_boosted && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                            BOOSTED
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
