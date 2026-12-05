import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getTranslations,
  isRtlLanguage,
  isValidLanguageCode,
  type LanguageCode,
  type TranslationKeys,
} from '../i18n';
import type {
  B2BInquiry,
  Brand,
  Category,
  DashboardMetrics,
  MediaAsset,
  Product,
  PublicCatalogResponse,
} from '../types/catalog';

interface AdminOverviewData {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  media: MediaAsset[];
  inquiries: B2BInquiry[];
  metrics: DashboardMetrics;
}

interface AuthStatusInfo {
  needsSetup: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  loaded: boolean;
}

interface AppContextValue {
  currentPath: string;
  searchParams: URLSearchParams;
  navigate: (to: string) => void;

  // Internationalization
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationKeys;
  isRtl: boolean;

  // Public synchronized catalog
  catalog: PublicCatalogResponse;
  loadingCatalog: boolean;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;

  // Public B2B shortlist
  favoriteIds: number[];
  toggleFavorite: (productId: number) => void;

  // Admin auth (strictly in-memory token, never persisted in localStorage)
  adminToken: string | null;
  adminUsername: string | null;
  authStatus: AuthStatusInfo;
  refreshAuthStatus: () => Promise<void>;
  setAdminSession: (token: string, username: string) => void;
  logoutAdmin: () => Promise<void>;

  // Back-office overview data & verified save notices
  adminData: AdminOverviewData | null;
  loadingAdmin: boolean;
  refreshAdminData: (overrideToken?: string) => Promise<void>;
  adminNotice: string | null;
  setAdminNotice: (notice: string | null) => void;
  broadcastCatalogSync: () => void;
}

const emptyCatalog: PublicCatalogResponse = {
  products: [],
  categories: [],
  brands: [],
  metrics: {
    publishedCount: 0,
    categoryCount: 0,
    brandCount: 0,
    featuredCount: 0,
  },
};

const AppContext = createContext<AppContextValue | null>(null);

function parseLocation(): { pathname: string; search: URLSearchParams } {
  const rawPath = window.location.pathname || '/';
  const pathname = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : '/';
  return {
    pathname,
    search: new URLSearchParams(window.location.search),
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initial = parseLocation();
  const [currentPath, setCurrentPath] = useState<string>(initial.pathname);
  const [searchParams, setSearchParams] = useState<URLSearchParams>(initial.search);

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem('sgo_lang');
      return isValidLanguageCode(saved) ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [catalog, setCatalog] = useState<PublicCatalogResponse>(emptyCatalog);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusInfo>({
    needsSetup: false,
    mode: 'unclaimed',
    loaded: false,
  });

  const [adminData, setAdminData] = useState<AdminOverviewData | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState<boolean>(false);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const navigate = useCallback((to: string) => {
    const targetUrl = new URL(to, window.location.origin);
    const nextPath = targetUrl.pathname.length > 1 ? targetUrl.pathname.replace(/\/+$/, '') : '/';
    const nextFull = `${nextPath}${targetUrl.search}`;
    if (window.location.pathname + window.location.search !== nextFull) {
      window.history.pushState({}, '', nextFull);
    }
    setCurrentPath(nextPath);
    setSearchParams(new URLSearchParams(targetUrl.search));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation();
      setCurrentPath(parsed.pathname);
      setSearchParams(parsed.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setLanguage = useCallback((nextLang: LanguageCode) => {
    setLanguageState(nextLang);
    try {
      window.localStorage.setItem('sgo_lang', nextLang);
    } catch {
      // Ignore storage error
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = getTranslations(language);
  const isRtl = isRtlLanguage(language);

  const toggleFavorite = useCallback((productId: number) => {
    setFavoriteIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      setCatalogError(null);
      const res = await fetch('/api/public/catalog', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load catalog data.');
      }
      const data = (await res.json()) as PublicCatalogResponse;
      setCatalog(data);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to reach catalog server.');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          needsSetup: boolean;
          mode: 'env' | 'claimed' | 'unclaimed';
          authenticated: boolean;
          username: string | null;
        };
        setAuthStatus({ needsSetup: data.needsSetup, mode: data.mode, loaded: true });
        if (!data.authenticated && adminToken) {
          setAdminToken(null);
          setAdminUsername(null);
          setAdminData(null);
        }
      }
    } catch {
      setAuthStatus((prev) => ({ ...prev, loaded: true }));
    }
  }, [adminToken]);

  const refreshAdminData = useCallback(
    async (overrideToken?: string) => {
      const token = overrideToken ?? adminToken;
      if (!token) return;
      setLoadingAdmin(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        if (res.status === 401) {
          setAdminToken(null);
          setAdminUsername(null);
          setAdminData(null);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as AdminOverviewData;
          setAdminData(data);
        } else {
          throw new Error('Failed to refresh dashboard catalog.');
        }
      } finally {
        setLoadingAdmin(false);
      }
    },
    [adminToken],
  );

  const broadcastCatalogSync = useCallback(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('sgo-catalog-sync');
        ch.postMessage({ updatedAt: Date.now() });
        ch.close();
      } catch {
        // Ignore BroadcastChannel unavailability
      }
    }
  }, []);

  const setAdminSession = useCallback(
    (token: string, username: string) => {
      setAdminToken(token);
      setAdminUsername(username);
      setAuthStatus((prev) => ({ ...prev, needsSetup: false }));
      void refreshAdminData(token);
    },
    [refreshAdminData],
  );

  const logoutAdmin = useCallback(async () => {
    if (adminToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network error during logout cleanup
      }
    }
    setAdminToken(null);
    setAdminUsername(null);
    setAdminData(null);
    navigate('/admin');
  }, [adminToken, navigate]);

  useEffect(() => {
    void refreshCatalog();
    void refreshAuthStatus();
  }, [refreshCatalog, refreshAuthStatus]);

  // Live cross-tab & server-push synchronization between Back-Office (/admin) and Public Website
  useEffect(() => {
    let eventSource: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      eventSource = new EventSource('/api/public/events');
      eventSource.addEventListener('catalog-updated', () => {
        void refreshCatalog();
      });
    }

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('sgo-catalog-sync');
      channel.onmessage = () => {
        void refreshCatalog();
      };
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshCatalog();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      eventSource?.close();
      channel?.close();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refreshCatalog]);

  return (
    <AppContext.Provider
      value={{
        currentPath,
        searchParams,
        navigate,
        language,
        setLanguage,
        t,
        isRtl,
        catalog,
        loadingCatalog,
        catalogError,
        refreshCatalog,
        favoriteIds,
        toggleFavorite,
        adminToken,
        adminUsername,
        authStatus,
        refreshAuthStatus,
        setAdminSession,
        logoutAdmin,
        adminData,
        loadingAdmin,
        refreshAdminData,
        adminNotice,
        setAdminNotice,
        broadcastCatalogSync,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
