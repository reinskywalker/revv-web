import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Gauge, Route as RouteIcon, Timer, X } from "lucide-react";
import { resolveMediaUrl, type FeedPostItem } from "@/lib/api";

interface RoutePoint {
  lat: number;
  lng: number;
}

function extractPostImageUrls(post: FeedPostItem): string[] {
  const list: string[] = [];
  if (Array.isArray(post.image_urls)) {
    for (const raw of post.image_urls) {
      const resolved = resolveMediaUrl(raw);
      if (resolved && !list.includes(resolved)) list.push(resolved);
    }
  }
  const single = resolveMediaUrl(post.image_url);
  if (single && !list.includes(single)) {
    list.unshift(single);
  }
  return list.slice(0, 5);
}

function extractPolyline(meta?: Record<string, unknown>): RoutePoint[] {
  if (!meta) return [];
  const raw = meta["polyline"] ?? meta["polyline_points"] ?? meta["route_points"];
  if (!Array.isArray(raw)) return [];
  const pts: RoutePoint[] = [];
  for (const item of raw) {
    if (Array.isArray(item) && item.length >= 2) {
      const lat = Number(item[0]);
      const lng = Number(item[1]);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        (Math.abs(lat) > 0.0001 || Math.abs(lng) > 0.0001)
      ) {
        pts.push({ lat, lng });
      }
    } else if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>;
      const lat = Number(obj["lat"] ?? obj["latitude"]);
      const lng = Number(obj["lng"] ?? obj["longitude"]);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        (Math.abs(lat) > 0.0001 || Math.abs(lng) > 0.0001)
      ) {
        pts.push({ lat, lng });
      }
    }
  }
  return pts;
}

function RoutePolylineSvg({ points }: { points: RoutePoint[] }) {
  const projected = useMemo(() => {
    if (points.length < 2) return null;
    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const p of points) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    }
    const latSpan = Math.max(maxLat - minLat, 0.0005);
    const lngSpan = Math.max(maxLng - minLng, 0.0005);
    const w = 220;
    const h = 76;
    const pad = 12;
    const scale = Math.min((w - pad * 2) / lngSpan, (h - pad * 2) / latSpan);
    const offsetX = (w - lngSpan * scale) / 2;
    const offsetY = (h - latSpan * scale) / 2;

    const coords = points.map((p) => ({
      x: offsetX + (p.lng - minLng) * scale,
      y: h - (offsetY + (p.lat - minLat) * scale),
    }));
    const d = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    return { d, start: coords[0], end: coords[coords.length - 1], w, h };
  }, [points]);

  if (!projected) return null;
  const { d, start, end, w, h } = projected;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-18 w-full rounded-lg border border-border/60 bg-background/80"
      aria-label="Attached ride route preview"
    >
      <path
        d={d}
        fill="none"
        stroke="rgba(239,68,68,0.28)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke="#EF4444"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {start && (
        <g>
          <circle
            cx={start.x}
            cy={start.y}
            r="6.5"
            fill="#16A34A"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <text
            x={start.x}
            y={start.y + 3}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="900"
          >
            S
          </text>
        </g>
      )}
      {end && (
        <g>
          <circle cx={end.x} cy={end.y} r="6.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
          <text
            x={end.x}
            y={end.y + 3}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="900"
          >
            F
          </text>
        </g>
      )}
    </svg>
  );
}

export function FeedPostMediaAndRoute({ post }: { post: FeedPostItem }) {
  const urls = useMemo(() => extractPostImageUrls(post), [post]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const meta = post.metadata;
  const polyline = useMemo(() => extractPolyline(meta), [meta]);
  const routeTitle =
    (typeof meta?.["trip_title"] === "string" && meta["trip_title"].trim()) ||
    (typeof meta?.["route_name"] === "string" && meta["route_name"].trim()) ||
    "";
  const distanceKm = Number(meta?.["total_distance_km"] ?? meta?.["distance_km"] ?? 0);
  const durationMin =
    Number(meta?.["duration_min"] ?? 0) || Math.round(Number(meta?.["duration_sec"] ?? 0) / 60);
  const maxSpeed = Number(meta?.["max_speed_kmh"] ?? 0);
  const hasRoute =
    Boolean(meta?.["trip_id"]) || polyline.length > 1 || distanceKm > 0 || routeTitle.length > 0;

  const renderTile = (src: string, idx: number, className: string) => (
    <button
      key={`${src}-${idx}`}
      type="button"
      onClick={() => setLightboxIdx(idx)}
      className={`group relative overflow-hidden bg-black/30 focus:outline-none ${className}`}
    >
      <img
        src={src}
        alt={post.caption || `Ride photo ${idx + 1}`}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
      />
    </button>
  );

  return (
    <div className="space-y-3">
      {/* 1-5 Multi-Photo Collage */}
      {urls.length === 1 && (
        <div className="overflow-hidden rounded-xl border border-border/60">
          {renderTile(urls[0]!, 0, "block w-full max-h-96")}
        </div>
      )}

      {urls.length === 2 && (
        <div className="grid h-64 grid-cols-2 gap-1 overflow-hidden rounded-xl border border-border/60">
          {renderTile(urls[0]!, 0, "h-full w-full")}
          {renderTile(urls[1]!, 1, "h-full w-full")}
        </div>
      )}

      {urls.length === 3 && (
        <div className="grid h-72 grid-cols-5 gap-1 overflow-hidden rounded-xl border border-border/60">
          <div className="col-span-3 h-full">{renderTile(urls[0]!, 0, "h-full w-full")}</div>
          <div className="col-span-2 grid h-full grid-rows-2 gap-1">
            {renderTile(urls[1]!, 1, "h-full w-full")}
            {renderTile(urls[2]!, 2, "h-full w-full")}
          </div>
        </div>
      )}

      {urls.length === 4 && (
        <div className="grid h-72 grid-cols-2 grid-rows-2 gap-1 overflow-hidden rounded-xl border border-border/60">
          {urls.map((u, idx) => renderTile(u, idx, "h-full w-full"))}
        </div>
      )}

      {urls.length >= 5 && (
        <div className="space-y-1 overflow-hidden rounded-xl border border-border/60">
          <div className="grid h-44 grid-cols-2 gap-1">
            {renderTile(urls[0]!, 0, "h-full w-full")}
            {renderTile(urls[1]!, 1, "h-full w-full")}
          </div>
          <div className="grid h-32 grid-cols-3 gap-1">
            {renderTile(urls[2]!, 2, "h-full w-full")}
            {renderTile(urls[3]!, 3, "h-full w-full")}
            {renderTile(urls[4]!, 4, "h-full w-full")}
          </div>
        </div>
      )}

      {/* Attached Route Telemetry Card */}
      {hasRoute && (
        <div className="rounded-xl border border-border/70 bg-secondary/35 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <RouteIcon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">
                  {routeTitle || "Shared Ride Route"}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
                  {distanceKm > 0 && <span>{distanceKm.toFixed(1)} km</span>}
                  {durationMin > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Timer className="size-3" />
                      {durationMin} min
                    </span>
                  )}
                  {maxSpeed > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Gauge className="size-3" />
                      Max {Math.round(maxSpeed)} km/h
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
          {polyline.length > 1 && <RoutePolylineSvg points={polyline} />}
        </div>
      )}

      {/* Multi-Photo Lightbox Modal */}
      {lightboxIdx !== null && urls[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="size-5" />
          </button>

          {urls.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + urls.length) % urls.length);
                }}
                aria-label="Previous photo"
                className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % urls.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}

          <img
            src={urls[lightboxIdx]}
            alt={post.caption || "Ride photo"}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain"
          />

          {urls.length > 1 && (
            <span className="absolute bottom-6 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">
              {lightboxIdx + 1} / {urls.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
