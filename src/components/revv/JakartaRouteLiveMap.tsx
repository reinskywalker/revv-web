import { useEffect, useMemo, useRef, useState } from "react";
import { Flag, MapPin, Navigation } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface LatLng {
  lat: number;
  lng: number;
}

const TILE_SIZE = 256;
const MAP_CACHE_NAME = "revv-static-route-map-v1";
const MAP_CACHE_TS_KEY = "revv_static_route_map_cached_at";
const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;

const START_POINT = {
  name: "KFC Kemayoran",
  lat: -6.1618,
  lng: 106.8548,
};

const END_POINT = {
  name: "Senayan City",
  lat: -6.2273,
  lng: 106.7975,
};

const JAKARTA_ROUTE_COORDS: LatLng[] = [
  { lat: -6.1618, lng: 106.8548 },
  { lat: -6.1636, lng: 106.8529 },
  { lat: -6.1665, lng: 106.8505 },
  { lat: -6.1695, lng: 106.8452 },
  { lat: -6.1704, lng: 106.8396 },
  { lat: -6.1738, lng: 106.8364 },
  { lat: -6.1765, lng: 106.8312 },
  { lat: -6.1818, lng: 106.8276 },
  { lat: -6.1869, lng: 106.8235 },
  { lat: -6.1948, lng: 106.823 },
  { lat: -6.2025, lng: 106.8226 },
  { lat: -6.2096, lng: 106.8211 },
  { lat: -6.2162, lng: 106.8174 },
  { lat: -6.2207, lng: 106.8131 },
  { lat: -6.2248, lng: 106.8056 },
  { lat: -6.2266, lng: 106.8005 },
  { lat: -6.2273, lng: 106.7975 },
];

const STATIC_CENTER: LatLng = { lat: -6.1948, lng: 106.8245 };
const STATIC_ZOOM = 12;

function latLngToWorldPx(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const scale = TILE_SIZE * 2 ** zoom;
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.min(0.9999, Math.max(-0.9999, sinLat));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

const LABELS = {
  en: {
    start: "Start",
    destination: "Destination",
    eta: "11.4 km · ~24 min",
    subtitle: "Sample city route preview",
  },
  id: {
    start: "Mulai",
    destination: "Tujuan",
    eta: "11,4 km · ~24 mnt",
    subtitle: "Contoh pratinjau rute kota",
  },
  ja: {
    start: "出発",
    destination: "目的地",
    eta: "11.4 km · 約24分",
    subtitle: "ルートプレビュー例",
  },
  de: {
    start: "Start",
    destination: "Ziel",
    eta: "11,4 km · ~24 Min.",
    subtitle: "Beispiel-Routenvorschau",
  },
} as const;

/**
 * Static, battery-friendly Mercator route preview (KFC Kemayoran -> Senayan City)
 * with 30-day browser Cache API persistence so tiles aren't re-fetched on repeat visits.
 */
export function JakartaRouteLiveMap() {
  const { locale } = useI18n();
  const labels = LABELS[locale] ?? LABELS.en;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 560, h: 420 });
  const [cachedTileUrls, setCachedTileUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ w: rect.width, h: rect.height });
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);

    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setIsVisible(true);
            io.disconnect();
          }
        },
        { rootMargin: "220px" },
      );
      io.observe(el);
      return () => {
        ro.disconnect();
        io.disconnect();
      };
    }
    setIsVisible(true);
    return () => ro.disconnect();
  }, []);

  const centerWorld = useMemo(
    () => latLngToWorldPx(STATIC_CENTER.lat, STATIC_CENTER.lng, STATIC_ZOOM),
    [],
  );

  const tiles = useMemo(() => {
    if (!isVisible) return [];
    const maxTile = 2 ** STATIC_ZOOM;
    const halfW = size.w / 2;
    const halfH = size.h / 2;
    const minTileX = Math.floor((centerWorld.x - halfW) / TILE_SIZE);
    const maxTileX = Math.floor((centerWorld.x + halfW) / TILE_SIZE);
    const minTileY = Math.max(0, Math.floor((centerWorld.y - halfH) / TILE_SIZE));
    const maxTileY = Math.min(maxTile - 1, Math.floor((centerWorld.y + halfH) / TILE_SIZE));

    const result: Array<{ key: string; url: string; left: number; top: number }> = [];
    for (let tx = minTileX; tx <= maxTileX; tx++) {
      const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
      for (let ty = minTileY; ty <= maxTileY; ty++) {
        result.push({
          key: `${STATIC_ZOOM}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${STATIC_ZOOM}/${wrappedX}/${ty}.png`,
          left: tx * TILE_SIZE - centerWorld.x + halfW,
          top: ty * TILE_SIZE - centerWorld.y + halfH,
        });
      }
    }
    return result;
  }, [centerWorld.x, centerWorld.y, isVisible, size.h, size.w]);

  // Cache static tiles in browser Cache API for 30 days (1 month)
  useEffect(() => {
    if (
      !isVisible ||
      tiles.length === 0 ||
      typeof window === "undefined" ||
      !("caches" in window)
    ) {
      return;
    }
    let cancelled = false;
    const createdBlobUrls: string[] = [];

    (async () => {
      try {
        const now = Date.now();
        const cachedAtRaw = window.localStorage.getItem(MAP_CACHE_TS_KEY);
        const cachedAt = cachedAtRaw ? Number(cachedAtRaw) : 0;
        if (cachedAt > 0 && now - cachedAt > ONE_MONTH_MS) {
          await window.caches.delete(MAP_CACHE_NAME);
          window.localStorage.removeItem(MAP_CACHE_TS_KEY);
        }

        const cache = await window.caches.open(MAP_CACHE_NAME);
        if (!window.localStorage.getItem(MAP_CACHE_TS_KEY)) {
          window.localStorage.setItem(MAP_CACHE_TS_KEY, String(now));
        }

        const nextMap: Record<string, string> = {};
        await Promise.all(
          tiles.map(async (tile) => {
            try {
              let res = await cache.match(tile.url);
              if (!res) {
                const fetched = await fetch(tile.url, { mode: "cors" });
                if (fetched.ok) {
                  await cache.put(tile.url, fetched.clone());
                  res = fetched;
                }
              }
              if (res) {
                const blob = await res.blob();
                const objUrl = URL.createObjectURL(blob);
                createdBlobUrls.push(objUrl);
                nextMap[tile.key] = objUrl;
              }
            } catch {
              // Fallback to direct tile URL if CORS/Cache fails
            }
          }),
        );

        if (!cancelled && Object.keys(nextMap).length > 0) {
          setCachedTileUrls(nextMap);
        }
      } catch {
        // Ignore Cache API errors in restricted environments
      }
    })();

    return () => {
      cancelled = true;
      for (const u of createdBlobUrls) {
        URL.revokeObjectURL(u);
      }
    };
  }, [isVisible, tiles]);

  const toScreen = (pt: LatLng) => {
    const world = latLngToWorldPx(pt.lat, pt.lng, STATIC_ZOOM);
    return {
      x: world.x - centerWorld.x + size.w / 2,
      y: world.y - centerWorld.y + size.h / 2,
    };
  };

  const polylinePoints = useMemo(
    () =>
      JAKARTA_ROUTE_COORDS.map((pt) => {
        const s = toScreen(pt);
        return `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
      }).join(" "),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [centerWorld.x, centerWorld.y, size.w, size.h],
  );

  const startPos = toScreen(START_POINT);
  const endPos = toScreen(END_POINT);

  return (
    <div
      ref={containerRef}
      className="relative aspect-4/3 w-full select-none overflow-hidden rounded-2xl border border-border bg-[#0F131B] shadow-2xl"
      aria-label="Static motorcycle route preview from KFC Kemayoran to Senayan City"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          filter: "invert(1) hue-rotate(180deg) brightness(0.88) contrast(1.06) saturate(0.45)",
        }}
      >
        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={cachedTileUrls[tile.key] ?? tile.url}
            alt=""
            draggable={false}
            loading="lazy"
            decoding="async"
            width={TILE_SIZE}
            height={TILE_SIZE}
            style={{
              position: "absolute",
              left: `${tile.left}px`,
              top: `${tile.top}px`,
              width: `${TILE_SIZE}px`,
              height: `${TILE_SIZE}px`,
            }}
          />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E14]/80 via-transparent to-[#0B0E14]/35" />

      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="rgba(255, 51, 68, 0.35)"
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="#FF3344"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Start Pin */}
      <div
        style={{ left: `${startPos.x}px`, top: `${startPos.y}px` }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1.5"
      >
        <div className="flex flex-col items-center">
          <span className="whitespace-nowrap rounded-full border border-emerald-400/50 bg-[#0D1E17]/95 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 shadow-lg">
            {labels.start} · {START_POINT.name}
          </span>
          <span className="mt-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow-md">
            <MapPin className="size-3.5" />
          </span>
        </div>
      </div>

      {/* Destination Pin */}
      <div
        style={{ left: `${endPos.x}px`, top: `${endPos.y}px` }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1.5"
      >
        <div className="flex flex-col items-center">
          <span className="whitespace-nowrap rounded-full border border-[#FF3344]/60 bg-[#1B1016]/95 px-2.5 py-0.5 text-[10px] font-bold text-[#FF8A94] shadow-lg">
            {labels.destination} · {END_POINT.name}
          </span>
          <span className="mt-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#FF3344] text-white shadow-md">
            <Flag className="size-3" />
          </span>
        </div>
      </div>

      {/* Bottom Floating HUD Route Strip */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#121620]/92 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#FF3344] text-white">
            <Navigation className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-extrabold text-white sm:text-sm">
              KFC Kemayoran → Senayan City
            </p>
            <p className="text-[10px] text-[#9AA5B8]">{labels.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[10.5px] font-bold text-emerald-300">
            {labels.eta}
          </span>
        </div>
      </div>

      <span className="pointer-events-none absolute top-3 left-3 z-10 rounded bg-black/55 px-1.5 py-0.5 text-[9px] text-white/60">
        © OpenStreetMap
      </span>
    </div>
  );
}
