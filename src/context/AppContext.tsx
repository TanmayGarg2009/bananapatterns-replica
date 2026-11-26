import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

export interface UserProfile {
  email: string;
  name: string;
  initials: string;
  trialDaysLeft: number;
}

export interface UniverseStock {
  isin: string;
  slug: string;
  name: string;
  symbol: string;
  industry: string;
  subgroup: string;
  price: number;
  changePct: number;
  rs: number;
  quad: string;
  stage: string;
  baseLabel: string;
  pivot: number;
}

export interface UniverseIndustry {
  name: string;
  slug: string;
  rs: number;
  mom: number;
  quad: string;
  count: number;
  freshCount: number;
  leaders: number;
}

export interface Watchlist {
  id: string;
  name: string;
  isins: string[];
}

interface AppContextValue {
  user: UserProfile | null;
  loadingAuth: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  stocks: UniverseStock[];
  industries: UniverseIndustry[];
  watchlists: Watchlist[];
  notes: Record<string, string>;
  activeDrawerSlug: string | null;
  openStockDrawer: (isinOrSlug: string) => void;
  closeStockDrawer: () => void;
  authModal: { open: boolean; mode: 'signin' | 'signup'; reason?: string };
  openAuthModal: (mode?: 'signin' | 'signup', reason?: string) => void;
  closeAuthModal: () => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  toggleStar: (isin: string) => Promise<void>;
  saveNote: (isin: string, text: string) => Promise<void>;
  updateWatchlists: (wls: Watchlist[]) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [stocks, setStocks] = useState<UniverseStock[]>([]);
  const [industries, setIndustries] = useState<UniverseIndustry[]>([]);
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [activeDrawerSlug, setActiveDrawerSlug] = useState<string | null>(null);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'signin' | 'signup'; reason?: string }>({
    open: false,
    mode: 'signup',
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('bp-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bp-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const me = await apiFetch<{ loggedIn: boolean; user?: UserProfile }>('/api/me');
      if (me.loggedIn && me.user) {
        setUser(me.user);
        const prefs = await apiFetch<{ watchlists: Watchlist[]; notes: Record<string, string> }>('/api/prefs');
        setWatchlists(prefs.watchlists || []);
        setNotes(prefs.notes || {});
      } else {
        setUser(null);
        setWatchlists([]);
        setNotes({});
      }
    } catch {
      setUser(null);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
    apiFetch<{ stocks: UniverseStock[]; industries: UniverseIndustry[] }>('/api/universe_meta')
      .then((res) => {
        setStocks(res.stocks || []);
        setIndustries(res.industries || []);
      })
      .catch(() => {});
  }, [refreshSession]);

  const openStockDrawer = useCallback((isinOrSlug: string) => {
    setActiveDrawerSlug(isinOrSlug);
  }, []);

  const closeStockDrawer = useCallback(() => {
    setActiveDrawerSlug(null);
  }, []);

  const openAuthModal = useCallback((mode: 'signin' | 'signup' = 'signup', reason?: string) => {
    setAuthModal({ open: true, mode, reason });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWatchlists([]);
    setNotes({});
  }, []);

  const toggleStar = useCallback(
    async (isin: string) => {
      if (!user) {
        openAuthModal('signup', 'Sign up free to save stocks to your watchlist.');
        return;
      }
      const res = await apiFetch<{ watchlists: Watchlist[] }>('/api/prefs', {
        method: 'POST',
        body: JSON.stringify({ toggleStarIsin: isin }),
      });
      setWatchlists(res.watchlists);
    },
    [user, openAuthModal],
  );

  const saveNote = useCallback(
    async (isin: string, text: string) => {
      if (!user) {
        openAuthModal('signup', 'Sign up free to save private notes on stocks.');
        return;
      }
      const res = await apiFetch<{ notes: Record<string, string> }>('/api/prefs', {
        method: 'POST',
        body: JSON.stringify({ noteIsin: isin, noteText: text }),
      });
      setNotes(res.notes);
    },
    [user, openAuthModal],
  );

  const updateWatchlists = useCallback(
    async (wls: Watchlist[]) => {
      if (!user) {
        openAuthModal('signup', 'Sign up free to manage watchlists.');
        return;
      }
      const res = await apiFetch<{ watchlists: Watchlist[] }>('/api/prefs', {
        method: 'POST',
        body: JSON.stringify({ watchlists: wls }),
      });
      setWatchlists(res.watchlists);
    },
    [user, openAuthModal],
  );

  return (
    <AppContext.Provider
      value={{
        user,
        loadingAuth,
        theme,
        toggleTheme,
        stocks,
        industries,
        watchlists,
        notes,
        activeDrawerSlug,
        openStockDrawer,
        closeStockDrawer,
        authModal,
        openAuthModal,
        closeAuthModal,
        refreshSession,
        logout,
        toggleStar,
        saveNote,
        updateWatchlists,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
