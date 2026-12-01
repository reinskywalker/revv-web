import { useEffect, useMemo, useRef, useState } from "react";
import { Crosshair, Flag, MapPin, Minus, Navigation, Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface LatLng {
  lat: number;
  lng: number;
}

const TILE_SIZE = 256;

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

/**
 * Accurate Central-to-South Jakarta road corridor:
 * KFC Kemayoran -> Jl. Benyamin Sueb -> Jl. Angkasa -> Jl. Gunung Sahari ->
 * Jl. Medan Merdeka Timur -> Jl. M.H. Thamrin -> Bundaran HI ->
 * Jl. Jend. Sudirman -> Semanggi -> Jl. Asia Afrika -> Senayan City
 */
const JAKARTA_ROUTE_COORDS: LatLng[] = [
  { lat: -6.1618, lng: 106.8548 }, // KFC Kemayoran
  { lat: -6.1636, lng: 106.8529 },
  { lat: -6.1665, lng: 106.8505 }, // Jl. Benyamin Sueb
  { lat: -6.1695, lng: 106.8452 }, // Jl. Angkasa
  { lat: -6.1704, lng: 106.8396 }, // Jl. Gunung Sahari
  { lat: -6.1738, lng: 106.8364 }, // Lapangan Banteng
  { lat: -6.1765, lng: 106.8312 }, // Medan Merdeka Timur / Gambir
  { lat: -6.1818, lng: 106.8276 }, // Monas South
  { lat: -6.1869, lng: 106.8235 }, // Jl. M.H. Thamrin
  { lat: -6.1948, lng: 106.8230 }, // Bundaran HI
  { lat: -6.2025, lng: 106.8226 }, // Dukuh Atas / Sudirman
  { lat: -6.2096, lng: 106.8211 }, // Setiabudi
  { lat: -6.2162, lng: 106.8174 }, // Karet / Bendungan Hilir
  { lat: -6.2207, lng: 106.8131 }, // Semanggi
  { lat: -6.2248, lng: 106.8056 }, // Sudirman / FX
  { lat: -6.2266, lng: 106.8005 }, // Jl. Asia Afrika
  { lat: -6.2273, lng: 106.7975 }, // Senayan City
];

const INITIAL_CENTER: LatLng = { lat: -6.1948, lng: 106.8245 };
const INITIAL_ZOOM = 12;

function latLngToWorldPx(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const scale = TILE_SIZE * 2 ** zoom;
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.min(0.9999, Math.max(-0.9999, sinLat));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function worldPxToLatLng(x: number, y: number, zoom: number): LatLng {
  const scale = TILE_SIZE * 2 ** zoom;
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

const LABELS = {
  en: {
    start: "Start",
    destination: "Destination",
    eta: "11.4 km · ~24 min",
    dragHint: "Drag map or zoom · Lightweight dark tiles",
  },
  id: {
    start: "Mulai",
    destination: "Tujuan",
    eta: "11,4 km · ~24 mnt",
    dragHint: "Geser peta atau zoom · Peta gelap hemat daya",
  },
  ja: {
    start: "出発",
    destination: "目的地",
    eta: "11.4 km · 約24分",
    dragHint: "ドラッグ・ズーム可能 · 軽量ダークマップ",
  },
  de: {
    start: "Start",
    destination: "Ziel",
    eta: "11,4 km · ~24 Min.",
    dragHint: "Karte ziehen oder zoomen · Energiesparende Dark-Tiles",
  },
} as const;

/**
 * Battery-friendly, zero-WebGL interactive Mercator map showcasing a real
 * Jakarta motorcycle corridor from KFC Kemayoran to Senayan City.
 * Tiles are lazy-loaded only once visible in the viewport.
 */
export function JakartaRouteLiveMap() {
  const { locale } = useI18n();
  const labels = LABELS[locale] ?? LABELS.en;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 560, h: 420 });
  const [center, setCenter] = useState<LatLng>(INITIAL_CENTER);
  const [zoom, setZoom] = useState<number>(INITIAL_ZOOM);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startWorldX: number;
    startWorldY: number;
  } | null>(null);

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
    () => latLngToWorldPx(center.lat, center.lng, zoom),
    [center.lat, center.lng, zoom],
  );

  const tiles = useMemo(() => {
    if (!isVisible) return [];
    const maxTile = 2 ** zoom;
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
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
          left: tx * TILE_SIZE - centerWorld.x + halfW,
          top: ty * TILE_SIZE - centerWorld.y + halfH,
        });
      }
    }
    return result;
  }, [centerWorld.x, centerWorld.y, isVisible, size.h, size.w, zoom]);

  const toScreen = (pt: LatLng) => {
    const world = latLngToWorldPx(pt.lat, pt.lng, zoom);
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
    [centerWorld.x, centerWorld.y, size.w, size.h, zoom],
  );

  const startPos = toScreen(START_POINT);
  const endPos = toScreen(END_POINT);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWorldX: centerWorld.x,
      startWorldY: centerWorld.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setCenter(worldPxToLatLng(drag.startWorldX - dx, drag.startWorldY - dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const resetView = () => {
    setCenter(INITIAL_CENTER);
    setZoom(INITIAL_ZOOM);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative aspect-4/3 w-full cursor-grab select-none overflow-hidden rounded-2xl border border-border bg-[#0F131B] shadow-2xl active:cursor-grabbing touch-none"
      aria-label="Live motorcycle route map from KFC Kemayoran to Senayan City"
    >
      {/* Real Dark Map Tiles via OpenStreetMap + CSS night filter (no API key, zero WebGL overhead) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          filter: "invert(1) hue-rotate(180deg) brightness(0.88) contrast(1.06) saturate(0.45)",
        }}
      >
        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.url}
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

      {/* Subtle vignette for cockpit contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E14]/80 via-transparent to-[#0B0E14]/35" />

      {/* Crimson Route Polyline (KFC Kemayoran -> Senayan City) */}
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

      {/* Start Pin: KFC Kemayoran */}
      <div
        style={{ left: `${startPos.x}px`, top: `${startPos.y}px` }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1.5"
      >
        <div className="flex flex-col items-center">
          <span className="whitespace-nowrap rounded-full border border-emerald-400/50 bg-[#0D1E17]/95 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300 shadow-lg">
            {labels.start} · {START_POINT.name}
          </span>
          <span className="mt-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow-md">
            <MapPin className="size-3.5" />
          </span>
        </div>
      </div>

      {/* Destination Pin: Senayan City */}
      <div
        style={{ left: `${endPos.x}px`, top: `${endPos.y}px` }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1.5"
      >
        <div className="flex flex-col items-center">
          <span className="whitespace-nowrap rounded-full border border-[#FF3344]/60 bg-[#1B1016]/95 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FF8A94] shadow-lg">
            {labels.destination} · {END_POINT.name}
          </span>
          <span className="mt-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#FF3344] text-white shadow-md">
            <Flag className="size-3" />
          </span>
        </div>
      </div>

      {/* Top-Right Compact Zoom & Recenter Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(16, z + 1))}
          aria-label="Zoom in"
          className="flex size-8 items-center justify-center rounded-lg border border-white/15 bg-[#121620]/90 text-white backdrop-blur-sm transition hover:border-primary hover:text-primary"
        >
          <Plus className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(10, z - 1))}
          aria-label="Zoom out"
          className="flex size-8 items-center justify-center rounded-lg border border-white/15 bg-[#121620]/90 text-white backdrop-blur-sm transition hover:border-primary hover:text-primary"
        >
          <Minus className="size-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Recenter route"
          className="flex size-8 items-center justify-center rounded-lg border border-white/15 bg-[#121620]/90 text-white backdrop-blur-sm transition hover:border-primary hover:text-primary"
        >
          <Crosshair className="size-4" />
        </button>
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
            <p className="font-mono text-[10px] text-[#9AA5B8]">{labels.dragHint}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10.5px] font-bold text-emerald-300">
            {labels.eta}
          </span>
        </div>
      </div>

      {/* OSM attribution (compact) */}
      <span className="pointer-events-none absolute top-3 left-3 z-10 rounded bg-black/55 px-1.5 py-0.5 font-mono text-[9px] text-white/60">
        © OpenStreetMap
      </span>
    </div>
  );
}
