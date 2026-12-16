import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  checkIsAdmin,
  createOrSyncUserProfile,
  listChatMessages,
  listCropRecommendations,
  listDiseaseScans,
  listFarms,
  listFertilizerPlans,
  listMarketFavorites,
  listNotifications,
  listProfitCalculations,
  listPublishedArticles,
  updateUserProfile,
  type ChatMessageRecord,
  type CropRecommendationRecord,
  type DiseaseScanRecord,
  type FarmPlot,
  type FertilizerPlanRecord,
  type KnowledgeArticleRecord,
  type MarketFavoriteRecord,
  type ProfitCalculationRecord,
  type ThemePreference,
  type UserNotificationRecord,
  type UserProfile,
} from '../lib/firestoreService';
import { TRANSLATIONS, type LanguageCode } from '../lib/i18n';

export type NavPage =
  | 'dashboard'
  | 'crops'
  | 'disease'
  | 'weather'
  | 'fertilizer'
  | 'market'
  | 'my-farm'
  | 'profit'
  | 'schemes'
  | 'history'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'admin';

export interface LiveWeatherSnapshot {
  locationName: string;
  query?: string;
  latitude?: number;
  longitude?: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  rainProbabilityMax: number;
  fieldSummary: string;
}

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  isGuest: boolean;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  logoutUser: () => Promise<void>;
  refreshUserData: () => Promise<void>;

  themeMode: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemePreference) => void;

  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (typeof TRANSLATIONS)['en'];

  farms: FarmPlot[];
  cropHistory: CropRecommendationRecord[];
  diseaseHistory: DiseaseScanRecord[];
  fertilizerHistory: FertilizerPlanRecord[];
  profitHistory: ProfitCalculationRecord[];
  notifications: UserNotificationRecord[];
  chatMessages: ChatMessageRecord[];
  marketFavorites: MarketFavoriteRecord[];
  knowledgeArticles: KnowledgeArticleRecord[];

  weatherSnapshot: LiveWeatherSnapshot | null;
  setWeatherSnapshot: (w: LiveWeatherSnapshot | null, persist?: boolean) => void;
  refreshWeatherForLocation: (query?: string, persist?: boolean) => Promise<boolean>;
  refreshWeatherByCoords: (lat: number, lon: number, persist?: boolean) => Promise<boolean>;

  isKrishiBotOpen: boolean;
  setIsKrishiBotOpen: (open: boolean) => void;

  toasts: ToastNotice[];
  notify: (type: ToastNotice['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(() => localStorage.getItem('krishiai_guest') === '1');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');

  const [themeMode, setThemeModeState] = useState<ThemePreference>(
    () => (localStorage.getItem('krishiai_theme') as ThemePreference) || 'system'
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  const [language, setLanguageState] = useState<LanguageCode>(
    () => (localStorage.getItem('krishiai_lang') as LanguageCode) || 'en'
  );

  const [farms, setFarms] = useState<FarmPlot[]>([]);
  const [cropHistory, setCropHistory] = useState<CropRecommendationRecord[]>([]);
  const [diseaseHistory, setDiseaseHistory] = useState<DiseaseScanRecord[]>([]);
  const [fertilizerHistory, setFertilizerHistory] = useState<FertilizerPlanRecord[]>([]);
  const [profitHistory, setProfitHistory] = useState<ProfitCalculationRecord[]>([]);
  const [notifications, setNotifications] = useState<UserNotificationRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessageRecord[]>([]);
  const [marketFavorites, setMarketFavorites] = useState<MarketFavoriteRecord[]>([]);
  const [knowledgeArticles, setKnowledgeArticles] = useState<KnowledgeArticleRecord[]>([]);

  const [weatherSnapshot, setWeatherSnapshotState] = useState<LiveWeatherSnapshot | null>(null);
  const [isKrishiBotOpen, setIsKrishiBotOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const setWeatherSnapshot = useCallback((w: LiveWeatherSnapshot | null, persist = true) => {
    setWeatherSnapshotState(w);
    if (w && persist) {
      try {
        localStorage.setItem(
          'krishiai_weather_place',
          JSON.stringify(
            w.query
              ? { query: w.query }
              : w.latitude !== undefined && w.longitude !== undefined
              ? { lat: w.latitude, lon: w.longitude }
              : { query: w.locationName.split(',')[0]?.trim() }
          )
        );
      } catch {
        // Ignore storage quota issues
      }
    }
  }, []);

  const notify = useCallback((type: ToastNotice['type'], message: string) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Listen to OS color scheme changes for System Default theme
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);

  const setThemeMode = useCallback(
    (mode: ThemePreference) => {
      setThemeModeState(mode);
      localStorage.setItem('krishiai_theme', mode);
      if (firebaseUser) {
        updateUserProfile(firebaseUser.uid, { themePreference: mode }).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      localStorage.setItem('krishiai_lang', lang);
      if (firebaseUser) {
        updateUserProfile(firebaseUser.uid, { preferredLanguage: lang }).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const refreshWeatherForLocation = useCallback(
    async (query?: string, persist = false): Promise<boolean> => {
      try {
        const target = query?.trim() || 'Kolkata';
        const res = await fetch(`/api/weather?q=${encodeURIComponent(target)}`);
        if (!res.ok) return false;
        const data = await res.json();
        setWeatherSnapshot(
          {
            locationName: data.locationName,
            query: target,
            latitude: data.latitude,
            longitude: data.longitude,
            temperature: data.current.temperature,
            feelsLike: data.current.feelsLike,
            humidity: data.current.humidity,
            windSpeed: data.current.windSpeed,
            condition: data.current.condition,
            rainProbabilityMax: data.today.rainProbabilityMax,
            fieldSummary: data.farmingAdvice.fieldSummary,
          },
          persist
        );
        return true;
      } catch {
        return false;
      }
    },
    [setWeatherSnapshot]
  );

  const refreshWeatherByCoords = useCallback(
    async (lat: number, lon: number, persist = true): Promise<boolean> => {
      try {
        const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
        if (!res.ok) return false;
        const data = await res.json();
        setWeatherSnapshot(
          {
            locationName: data.locationName,
            latitude: data.latitude,
            longitude: data.longitude,
            temperature: data.current.temperature,
            feelsLike: data.current.feelsLike,
            humidity: data.current.humidity,
            windSpeed: data.current.windSpeed,
            condition: data.current.condition,
            rainProbabilityMax: data.today.rainProbabilityMax,
            fieldSummary: data.farmingAdvice.fieldSummary,
          },
          persist
        );
        return true;
      } catch {
        return false;
      }
    },
    [setWeatherSnapshot]
  );

  const loadUserRecords = useCallback(async (user: User) => {
    try {
      const profile = await createOrSyncUserProfile({
        uid: user.uid,
        fullName: user.displayName || user.email?.split('@')[0] || 'Farmer',
        email: user.email || '',
        photoUrl: user.photoURL || '',
        emailVerified: user.emailVerified,
        preferredLanguage: (localStorage.getItem('krishiai_lang') as LanguageCode) || 'en',
        themePreference: (localStorage.getItem('krishiai_theme') as ThemePreference) || 'system',
      });
      setUserProfile(profile);

      if (profile.preferredLanguage) {
        setLanguageState(profile.preferredLanguage);
        localStorage.setItem('krishiai_lang', profile.preferredLanguage);
      }
      if (profile.themePreference) {
        setThemeModeState(profile.themePreference);
        localStorage.setItem('krishiai_theme', profile.themePreference);
      }

      const adminStatus = await checkIsAdmin(user.uid, user.email, user.emailVerified);
      setIsAdmin(adminStatus || profile.role === 'admin');

      const [
        userFarms,
        recs,
        scans,
        ferts,
        profits,
        notifs,
        chats,
        favs,
        articles,
      ] = await Promise.all([
        listFarms(user.uid).catch(() => []),
        listCropRecommendations(user.uid).catch(() => []),
        listDiseaseScans(user.uid).catch(() => []),
        listFertilizerPlans(user.uid).catch(() => []),
        listProfitCalculations(user.uid).catch(() => []),
        listNotifications(user.uid).catch(() => []),
        listChatMessages(user.uid).catch(() => []),
        listMarketFavorites(user.uid).catch(() => []),
        listPublishedArticles().catch(() => []),
      ]);

      setFarms(userFarms);
      setCropHistory(recs);
      setDiseaseHistory(scans);
      setFertilizerHistory(ferts);
      setProfitHistory(profits);
      setNotifications(notifs);
      setChatMessages(chats);
      setMarketFavorites(favs);
      setKnowledgeArticles(articles);

      let savedPlace: { query?: string; lat?: number; lon?: number } | null = null;
      try {
        const raw = localStorage.getItem('krishiai_weather_place');
        if (raw) savedPlace = JSON.parse(raw);
      } catch {
        savedPlace = null;
      }

      if (savedPlace?.lat !== undefined && savedPlace?.lon !== undefined) {
        refreshWeatherByCoords(savedPlace.lat, savedPlace.lon, false);
      } else if (savedPlace?.query) {
        refreshWeatherForLocation(savedPlace.query, false);
      } else {
        const weatherLoc = profile.district || profile.state || 'New Delhi';
        refreshWeatherForLocation(weatherLoc, false);
      }
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  }, [refreshWeatherByCoords, refreshWeatherForLocation]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setIsGuest(false);
        localStorage.removeItem('krishiai_guest');
        await loadUserRecords(user);
      } else {
        setUserProfile(null);
        setIsAdmin(false);
        setFarms([]);
        setCropHistory([]);
        setDiseaseHistory([]);
        setFertilizerHistory([]);
        setProfitHistory([]);
        setNotifications([]);
        setChatMessages([]);
        setMarketFavorites([]);
        listPublishedArticles()
          .then(setKnowledgeArticles)
          .catch(() => setKnowledgeArticles([]));
        let savedPlace: { query?: string; lat?: number; lon?: number } | null = null;
        try {
          const raw = localStorage.getItem('krishiai_weather_place');
          if (raw) savedPlace = JSON.parse(raw);
        } catch {
          savedPlace = null;
        }
        if (savedPlace?.lat !== undefined && savedPlace?.lon !== undefined) {
          refreshWeatherByCoords(savedPlace.lat, savedPlace.lon, false);
        } else {
          refreshWeatherForLocation(savedPlace?.query || 'New Delhi', false);
        }
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadUserRecords, refreshWeatherByCoords, refreshWeatherForLocation]);

  const refreshUserData = useCallback(async () => {
    if (firebaseUser) {
      await loadUserRecords(firebaseUser);
    } else {
      const articles = await listPublishedArticles().catch(() => []);
      setKnowledgeArticles(articles);
    }
  }, [firebaseUser, loadUserRecords]);

  const enterGuestMode = useCallback(() => {
    setIsGuest(true);
    localStorage.setItem('krishiai_guest', '1');
    setActivePage('dashboard');
    let savedPlace: { query?: string; lat?: number; lon?: number } | null = null;
    try {
      const raw = localStorage.getItem('krishiai_weather_place');
      if (raw) savedPlace = JSON.parse(raw);
    } catch {
      savedPlace = null;
    }
    if (savedPlace?.lat !== undefined && savedPlace?.lon !== undefined) {
      refreshWeatherByCoords(savedPlace.lat, savedPlace.lon, false);
    } else {
      refreshWeatherForLocation(savedPlace?.query || 'New Delhi', false);
    }
    notify('info', 'Continuing as Guest with limited read/calculator access.');
  }, [notify, refreshWeatherByCoords, refreshWeatherForLocation]);

  const exitGuestMode = useCallback(() => {
    setIsGuest(false);
    localStorage.removeItem('krishiai_guest');
  }, []);

  const logoutUser = useCallback(async () => {
    await signOut(auth);
    setIsGuest(false);
    localStorage.removeItem('krishiai_guest');
    setActivePage('dashboard');
    notify('success', 'Logged out securely.');
  }, [notify]);

  const t = useMemo(() => TRANSLATIONS[language], [language]);

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        isGuest,
        userProfile,
        isAdmin,
        activePage,
        setActivePage,
        enterGuestMode,
        exitGuestMode,
        logoutUser,
        refreshUserData,
        themeMode,
        resolvedTheme,
        setThemeMode,
        language,
        setLanguage,
        t,
        farms,
        cropHistory,
        diseaseHistory,
        fertilizerHistory,
        profitHistory,
        notifications,
        chatMessages,
        marketFavorites,
        knowledgeArticles,
        weatherSnapshot,
        setWeatherSnapshot,
        refreshWeatherForLocation,
        refreshWeatherByCoords,
        isKrishiBotOpen,
        setIsKrishiBotOpen,
        toasts,
        notify,
        dismissToast,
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
