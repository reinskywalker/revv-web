import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  checkUrlForAuthTokens,
  clearSavedSession,
  extractJwtSub,
  fetchMyProfile,
  getSavedSession,
  logoutSession,
  saveAuthSession,
  syncSsoSessionFromCookie,
  type AuthTokens,
  type RiderProfile,
} from "./api";
import { invalidateCosmeticsCatalogCache } from "./cosmetics-cache";

interface AuthContextValue {
  user: RiderProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (tokens: AuthTokens, username?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<RiderProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function hasFreshJwt(token: string | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return false;
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp * 1000 > Date.now() + 60_000;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<RiderProfile | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const lastFocusSyncAtRef = useRef(0);

  const refreshUser = useCallback(async (): Promise<RiderProfile | null> => {
    const session = getSavedSession();
    if (!session.token) {
      setHasToken(false);
      setUser(null);
      return null;
    }

    setHasToken(true);
    try {
      const prof = await fetchMyProfile();
      setUser(prof);
      return prof;
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "statusCode" in err &&
        (err as { statusCode?: unknown }).statusCode === 401
      ) {
        clearSavedSession();
        invalidateCosmeticsCatalogCache();
        setHasToken(false);
        setUser(null);
      }
      return null;
    }
  }, []);

  const login = useCallback(async (tokens: AuthTokens, username?: string) => {
    invalidateCosmeticsCatalogCache();
    saveAuthSession(tokens.access_token, tokens.refresh_token, username);
    setHasToken(Boolean(tokens.access_token));
    try {
      const prof = await fetchMyProfile();
      setUser(prof);
    } catch {
      // Fallback: minimal profile from username
      if (username) {
        setUser({
          id: "",
          username,
          name: username,
          role: "member",
          is_phone_verified: false,
          is_email_verified: false,
        });
      }
    }
  }, []);

  const logout = useCallback(() => {
    void logoutSession();
    invalidateCosmeticsCatalogCache();
    setHasToken(false);
    setUser(null);
  }, []);

  useEffect(() => {
    // Check if redirect contains tokens in query params
    checkUrlForAuthTokens();

    const runSync = async (isFocusTrigger = false) => {
      const prevSession = getSavedSession();
      if (isFocusTrigger) {
        const now = Date.now();
        if (now - lastFocusSyncAtRef.current < 30_000 && hasFreshJwt(prevSession.token)) {
          return;
        }
        lastFocusSyncAtRef.current = now;
      } else {
        lastFocusSyncAtRef.current = Date.now();
      }
      const prevSub = extractJwtSub(prevSession.token);
      const ssoToken = await syncSsoSessionFromCookie();
      if (ssoToken) {
        const nextSub = extractJwtSub(ssoToken);
        if (prevSub && nextSub && prevSub !== nextSub) {
          invalidateCosmeticsCatalogCache();
        }
        setHasToken(true);
        await refreshUser();
      } else {
        const session = getSavedSession();
        setHasToken(Boolean(session.token));
        if (session.token) {
          await refreshUser();
        } else {
          if (prevSession.token) {
            invalidateCosmeticsCatalogCache();
          }
          setUser(null);
        }
      }
    };

    void runSync().finally(() => setIsLoading(false));

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible" && window.location.pathname !== "/login") {
        void runSync(true);
      }
    };
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [refreshUser]);

  const isAuthenticated = !!user || hasToken;

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
      refreshUser,
    }),
    [user, isAuthenticated, isLoading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
