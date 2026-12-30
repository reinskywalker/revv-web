/**
 * Cosmetics Catalog & Immutable Lottie Asset Cache (Web)
 *
 * - Uses ETag / If-None-Match (304 Not Modified) for `/cosmetics/catalog` so returning
 *   riders never re-download unchanged catalog metadata.
 * - Uses browser CacheStorage (`revv-lottie-v1`) + in-memory Map keyed by SHA-256 `asset_hash`
 *   so each Lottie animation JSON is downloaded at most ONCE across sessions.
 * - Deduplicates concurrent fetches across all mounted `<RevvAvatar />` & `<RevvBadge />` nodes.
 */
import { useEffect, useState } from "react";
import { getApiBaseUrl, getSavedSession, tryRefreshSession } from "./api";

export interface CosmeticFrameItem {
  code: string;
  title: string;
  description: string;
  asset_key: string;
  category: string;
  source_type: string;
  condition_type: string;
  condition_target_code?: string | null;
  event_id?: string | null;
  min_tier_code?: string | null;
  required_consecutive_months: number;
  price_idr?: number | null;
  price_usd_cents?: number | null;
  effective_currency: string;
  effective_amount: number;
  is_verified_badge: boolean;
  is_animated: boolean;
  asset_hash?: string | null;
  lottie_url?: string | null;
  bundled_badge_code?: string | null;
  bundled_badge_title?: string | null;
  unlocked: boolean;
  equipped: boolean;
  granted_reason?: string | null;
  acquired_at?: string | null;
  expires_at?: string | null;
  metadata?: Record<string, unknown>;
}

export interface CosmeticBadgeItem {
  code: string;
  title: string;
  description: string;
  category: string;
  source_type: string;
  condition_type: string;
  condition_target_code?: string | null;
  event_id?: string | null;
  price_idr?: number | null;
  price_usd_cents?: number | null;
  effective_currency: string;
  effective_amount: number;
  is_animated: boolean;
  asset_hash?: string | null;
  lottie_url?: string | null;
  bundled_badge_code?: string | null;
  bundled_badge_title?: string | null;
  unlocked: boolean;
  equipped: boolean;
  granted_reason?: string | null;
  acquired_at?: string | null;
  expires_at?: string | null;
  metadata?: Record<string, unknown>;
}

export interface CosmeticsCatalogResponse {
  catalog_etag: string;
  pricing_region: string;
  currency: string;
  phone_verification_required_for_regional_pricing: boolean;
  verified_country_code?: string | null;
  equipped_frame_code?: string | null;
  frames: CosmeticFrameItem[];
  badges: CosmeticBadgeItem[];
  ui_assets?: Record<
    string,
    {
      code: string;
      category: string;
      asset_hash: string;
      lottie_url: string;
    }
  >;
}

const STORAGE_CATALOG_KEY = "revv_cosmetics_catalog_v2";
const STORAGE_ETAG_KEY = "revv_cosmetics_etag_v2";
const LOTTIE_CACHE_NAME = "revv-lottie-v2";

let memoryCatalog: CosmeticsCatalogResponse | null = null;
let memoryCatalogFetchedAt = 0;
let inflightCatalogPromise: Promise<CosmeticsCatalogResponse | null> | null = null;
const catalogSubscribers = new Set<(catalog: CosmeticsCatalogResponse | null) => void>();

function notifyCatalogSubscribers(catalog: CosmeticsCatalogResponse | null): void {
  for (const listener of catalogSubscribers) {
    listener(catalog);
  }
}

export function subscribeCosmeticsCatalog(
  listener: (catalog: CosmeticsCatalogResponse | null) => void,
): () => void {
  catalogSubscribers.add(listener);
  return () => {
    catalogSubscribers.delete(listener);
  };
}

const memoryLottieMap = new Map<string, Record<string, unknown>>();
const inflightLottieMap = new Map<string, Promise<Record<string, unknown> | null>>();

function readStoredCatalog(): { catalog: CosmeticsCatalogResponse | null; etag: string | null } {
  if (typeof window === "undefined") return { catalog: null, etag: null };
  try {
    const raw = window.localStorage.getItem(STORAGE_CATALOG_KEY);
    const etag = window.localStorage.getItem(STORAGE_ETAG_KEY);
    if (!raw) return { catalog: null, etag };
    return { catalog: JSON.parse(raw) as CosmeticsCatalogResponse, etag };
  } catch {
    return { catalog: null, etag: null };
  }
}

let catalogEpoch = 0;

function writeStoredCatalog(catalog: CosmeticsCatalogResponse, etag: string | null): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(catalog));
    if (etag) {
      window.localStorage.setItem(STORAGE_ETAG_KEY, etag);
    } else {
      window.localStorage.removeItem(STORAGE_ETAG_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function clearCosmeticsMemoryCache(): void {
  catalogEpoch += 1;
  memoryCatalog = null;
  memoryCatalogFetchedAt = 0;
  inflightCatalogPromise = null;
  memoryLottieMap.clear();
  inflightLottieMap.clear();
  notifyCatalogSubscribers(null);
}

/**
 * Full invalidation for country/currency changes, account switches, and admin grants:
 * clears both in-memory cache and persisted ETag/catalog in localStorage.
 */
export function invalidateCosmeticsCatalogCache(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_CATALOG_KEY);
      window.localStorage.removeItem(STORAGE_ETAG_KEY);
    } catch {
      // ignore storage errors
    }
  }
  clearCosmeticsMemoryCache();
}

function prewarmWebLotties(catalog: CosmeticsCatalogResponse): void {
  if (typeof window === "undefined" || !("caches" in window)) return;
  for (const uiAsset of Object.values(catalog.ui_assets ?? {})) {
    if (uiAsset?.asset_hash) {
      void fetchLottieByHashCached(uiAsset.asset_hash, uiAsset.lottie_url);
    }
  }
  for (const f of catalog.frames ?? []) {
    if (f.asset_hash && (f.unlocked || f.equipped)) {
      void fetchLottieByHashCached(f.asset_hash, f.lottie_url);
    }
  }
  for (const b of catalog.badges ?? []) {
    if (b.asset_hash && (b.unlocked || b.equipped)) {
      void fetchLottieByHashCached(b.asset_hash, b.lottie_url);
    }
  }
}

export async function fetchCosmeticsCatalogCached(
  forceRefresh = false,
): Promise<CosmeticsCatalogResponse | null> {
  const now = Date.now();
  if (!forceRefresh && memoryCatalog && now - memoryCatalogFetchedAt < 60_000) {
    return memoryCatalog;
  }
  if (!forceRefresh && inflightCatalogPromise) {
    return inflightCatalogPromise;
  }

  const reqEpoch = forceRefresh ? ++catalogEpoch : catalogEpoch;
  const startRiderId = getSavedSession().riderId ?? "";
  let myPromise: Promise<CosmeticsCatalogResponse | null> | null = null;
  myPromise = (async () => {
    const stored = readStoredCatalog();
    const baseUrl = getApiBaseUrl();

    const doCatalogFetch = (bearer?: string | null) => {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (bearer) {
        headers["Authorization"] = `Bearer ${bearer}`;
      }
      if (!forceRefresh && stored.etag && stored.catalog) {
        headers["If-None-Match"] = stored.etag;
      }
      return fetch(`${baseUrl}/cosmetics/catalog`, { headers });
    };

    const isStale = () => {
      if (reqEpoch !== catalogEpoch) return true;
      const curRider = getSavedSession().riderId ?? "";
      return Boolean(startRiderId && curRider && curRider !== startRiderId);
    };

    try {
      const session = getSavedSession();
      let res = await doCatalogFetch(session?.token);
      if (res.status === 401 && session?.token) {
        const refreshed = await tryRefreshSession();
        if (refreshed) {
          res = await doCatalogFetch(refreshed);
        }
      }
      if (isStale()) {
        if (inflightCatalogPromise && inflightCatalogPromise !== myPromise) {
          return inflightCatalogPromise;
        }
        return null;
      }
      if (res.status === 304 && stored.catalog) {
        memoryCatalog = stored.catalog;
        memoryCatalogFetchedAt = Date.now();
        notifyCatalogSubscribers(stored.catalog);
        prewarmWebLotties(stored.catalog);
        return stored.catalog;
      }
      if (res.status === 401 || res.status === 403) {
        invalidateCosmeticsCatalogCache();
        return null;
      }
      if (!res.ok) {
        return stored.catalog ?? memoryCatalog;
      }
      const json = (await res.json()) as { data?: CosmeticsCatalogResponse };
      if (isStale()) {
        if (inflightCatalogPromise && inflightCatalogPromise !== myPromise) {
          return inflightCatalogPromise;
        }
        return null;
      }
      const catalog = json.data ?? null;
      if (catalog) {
        const etag = res.headers.get("ETag") || catalog.catalog_etag || null;
        memoryCatalog = catalog;
        memoryCatalogFetchedAt = Date.now();
        writeStoredCatalog(catalog, etag);
        notifyCatalogSubscribers(catalog);
        prewarmWebLotties(catalog);
      }
      return catalog;
    } catch {
      return isStale() ? null : (stored.catalog ?? memoryCatalog);
    } finally {
      if (inflightCatalogPromise === myPromise) {
        inflightCatalogPromise = null;
      }
    }
  })();

  inflightCatalogPromise = myPromise;
  return myPromise;
}

export async function fetchLottieByHashCached(
  assetHash: string,
  lottieUrl?: string | null,
): Promise<Record<string, unknown> | null> {
  const hash = assetHash.trim().toLowerCase();
  if (!hash) return null;

  const memHit = memoryLottieMap.get(hash);
  if (memHit) return memHit;

  const existingPromise = inflightLottieMap.get(hash);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    const baseOrigin = getApiBaseUrl().replace(/\/api\/v1\/?$/, "");
    let targetUrl = `${getApiBaseUrl()}/cosmetics/lottie/${encodeURIComponent(hash)}`;
    if (lottieUrl) {
      if (lottieUrl.startsWith("/")) {
        targetUrl = `${baseOrigin}${lottieUrl}`;
      } else if (lottieUrl.startsWith("http")) {
        // Reject third-party Lottie URLs outside the configured API origin.
        try {
          if (new URL(lottieUrl).origin === new URL(baseOrigin).origin) {
            targetUrl = lottieUrl;
          }
        } catch {
          // Fall back to canonical API endpoint for malformed URLs.
        }
      }
    }

    if (typeof window !== "undefined" && "caches" in window) {
      try {
        const cache = await window.caches.open(LOTTIE_CACHE_NAME);
        const cachedResp = await cache.match(targetUrl);
        if (cachedResp) {
          const parsed = (await cachedResp.json()) as Record<string, unknown>;
          if (parsed && typeof parsed === "object" && Array.isArray(parsed["layers"])) {
            memoryLottieMap.set(hash, parsed);
            return parsed;
          }
          await cache.delete(targetUrl);
        }
      } catch {
        // CacheStorage may be disabled in private browsing
      }
    }

    try {
      const resp = await fetch(targetUrl, { headers: { Accept: "application/json" } });
      if (!resp.ok) return null;
      const cloned = resp.clone();
      const parsed = (await resp.json()) as Record<string, unknown>;
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed["layers"])) {
        return null;
      }
      memoryLottieMap.set(hash, parsed);
      if (typeof window !== "undefined" && "caches" in window) {
        window.caches
          .open(LOTTIE_CACHE_NAME)
          .then((cache) => cache.put(targetUrl, cloned))
          .catch(() => {});
      }
      return parsed;
    } catch {
      return null;
    } finally {
      inflightLottieMap.delete(hash);
    }
  })();

  inflightLottieMap.set(hash, promise);
  return promise;
}

export function useCosmeticsCatalog(): CosmeticsCatalogResponse | null {
  const [catalog, setCatalog] = useState<CosmeticsCatalogResponse | null>(() => {
    return memoryCatalog ?? readStoredCatalog().catalog;
  });

  useEffect(() => {
    let active = true;
    const unsub = subscribeCosmeticsCatalog((next) => {
      if (active) setCatalog(next);
    });
    void fetchCosmeticsCatalogCached().then((data) => {
      if (active && data) {
        setCatalog(data);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  return catalog;
}

export function useLottieAsset(
  assetHash?: string | null,
  lottieUrl?: string | null,
): Record<string, unknown> | null {
  const [data, setData] = useState<Record<string, unknown> | null>(() => {
    const key = assetHash?.trim().toLowerCase();
    return key ? (memoryLottieMap.get(key) ?? null) : null;
  });

  useEffect(() => {
    const key = assetHash?.trim().toLowerCase();
    if (!key) {
      setData(null);
      return;
    }
    const mem = memoryLottieMap.get(key);
    if (mem) {
      setData(mem);
      return;
    }
    let active = true;
    void fetchLottieByHashCached(key, lottieUrl).then((loaded) => {
      if (active) setData(loaded);
    });
    return () => {
      active = false;
    };
  }, [assetHash, lottieUrl]);

  return data;
}
