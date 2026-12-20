import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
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
  guestName: string;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  enterGuestMode: (name?: string) => void;
  exitGuestMode: () => void;
  logoutUser: () => Promise<void>;
  refreshUserData: (includeProfile?: boolean) => Promise<void>;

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

function normalizeLang(value: string | null | undefined): LanguageCode {
  return value === 'hi' || value === 'bn' ? value : 'en';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(() => localStorage.getItem('krishiai_guest') === '1');
  const [guestName, setGuestName] = useState(() => localStorage.getItem('krishiai_guest_name') || '');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');

  const [themeMode, setThemeModeState] = useState<ThemePreference>(() => {
    const stored = localStorage.getItem('krishiai_theme');
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  const [language, setLanguageState] = useState<LanguageCode>(() =>
    normalizeLang(localStorage.getItem('krishiai_lang'))
  );
  const languageRef = useRef<LanguageCode>(language);
  languageRef.current = language;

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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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
      const normalized = normalizeLang(lang);
      setLanguageState(normalized);
      languageRef.current = normalized;
      localStorage.setItem('krishiai_lang', normalized);
      if (firebaseUser) {
        updateUserProfile(firebaseUser.uid, { preferredLanguage: normalized }).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const weatherSnapshotRef = useRef<LiveWeatherSnapshot | null>(null);
  weatherSnapshotRef.current = weatherSnapshot;

  const refreshWeatherForLocation = useCallback(
    async (query?: string, persist = false): Promise<boolean> => {
      try {
        const target = query?.trim() || 'Kolkata';
        const lang = languageRef.current;
        const res = await fetch(`/api/weather?q=${encodeURIComponent(target)}&lang=${lang}`);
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
        const lang = languageRef.current;
        const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}&lang=${lang}`);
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

  // Refresh localized weather summary whenever the user switches language (server cache makes this instant)
  const prevLangRef = useRef<LanguageCode>(language);
  useEffect(() => {
    if (prevLangRef.current === language) return;
    prevLangRef.current = language;
    const snap = weatherSnapshotRef.current;
    if (!snap) return;
    if (snap.query) {
      refreshWeatherForLocation(snap.query, false);
    } else if (snap.latitude !== undefined && snap.longitude !== undefined) {
      refreshWeatherByCoords(snap.latitude, snap.longitude, false);
    }
  }, [language, refreshWeatherByCoords, refreshWeatherForLocation]);

  const loadCollections = useCallback(async (uid: string) => {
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
      listFarms(uid).catch(() => []),
      listCropRecommendations(uid).catch(() => []),
      listDiseaseScans(uid).catch(() => []),
      listFertilizerPlans(uid).catch(() => []),
      listProfitCalculations(uid).catch(() => []),
      listNotifications(uid).catch(() => []),
      listChatMessages(uid).catch(() => []),
      listMarketFavorites(uid).catch(() => []),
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
  }, []);

  const loadUserRecords = useCallback(async (user: User) => {
    try {
      const storedLangRaw = localStorage.getItem('krishiai_lang');
      const storedThemeRaw = localStorage.getItem('krishiai_theme');
      const localLang = normalizeLang(storedLangRaw);
      const localTheme: ThemePreference =
        storedThemeRaw === 'light' || storedThemeRaw === 'dark' || storedThemeRaw === 'system'
          ? storedThemeRaw
          : 'system';

      const [profile, adminStatus] = await Promise.all([
        createOrSyncUserProfile({
          uid: user.uid,
          fullName: user.displayName || user.email?.split('@')[0] || 'Farmer',
          email: user.email || '',
          photoUrl: user.photoURL || '',
          emailVerified: user.emailVerified,
          preferredLanguage: localLang,
          themePreference: localTheme,
        }),
        checkIsAdmin(user.uid, user.email, user.emailVerified).catch(() => false),
        loadCollections(user.uid),
      ]);
      setUserProfile(profile);
      setIsAdmin(adminStatus || profile.role === 'admin');

      // Respect an explicit local choice; only adopt Firestore language when none was saved locally
      if (!storedLangRaw && profile.preferredLanguage) {
        const syncedLang = normalizeLang(profile.preferredLanguage);
        setLanguageState(syncedLang);
        languageRef.current = syncedLang;
        localStorage.setItem('krishiai_lang', syncedLang);
      } else if (storedLangRaw && profile.preferredLanguage !== localLang) {
        updateUserProfile(user.uid, { preferredLanguage: localLang }).catch(() => {});
      }

      if (!storedThemeRaw && profile.themePreference) {
        setThemeModeState(profile.themePreference);
        localStorage.setItem('krishiai_theme', profile.themePreference);
      }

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
  }, [loadCollections, refreshWeatherByCoords, refreshWeatherForLocation]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      try {
        setFirebaseUser(user);
        if (user) {
          setIsGuest(false);
          setGuestName('');
          localStorage.removeItem('krishiai_guest');
          localStorage.removeItem('krishiai_guest_name');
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
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [loadUserRecords, refreshWeatherByCoords, refreshWeatherForLocation]);

  const refreshUserData = useCallback(async (includeProfile = false) => {
    if (firebaseUser) {
      if (includeProfile) {
        const storedLang = normalizeLang(localStorage.getItem('krishiai_lang'));
        const storedThemeRaw = localStorage.getItem('krishiai_theme');
        const storedTheme: ThemePreference =
          storedThemeRaw === 'light' || storedThemeRaw === 'dark' || storedThemeRaw === 'system'
            ? storedThemeRaw
            : 'system';
        const [profile] = await Promise.all([
          createOrSyncUserProfile({
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Farmer',
            email: firebaseUser.email || '',
            photoUrl: firebaseUser.photoURL || '',
            emailVerified: firebaseUser.emailVerified,
            preferredLanguage: storedLang,
            themePreference: storedTheme,
          }).catch(() => null),
          loadCollections(firebaseUser.uid),
        ]);
        if (profile) setUserProfile(profile);
      } else {
        await loadCollections(firebaseUser.uid);
      }
    } else {
      const articles = await listPublishedArticles().catch(() => []);
      setKnowledgeArticles(articles);
    }
  }, [firebaseUser, loadCollections]);

  const enterGuestMode = useCallback((name?: string) => {
    const cleanName = (name || '').trim().slice(0, 60);
    setIsGuest(true);
    setGuestName(cleanName);
    localStorage.setItem('krishiai_guest', '1');
    if (cleanName) {
      localStorage.setItem('krishiai_guest_name', cleanName);
    } else {
      localStorage.removeItem('krishiai_guest_name');
    }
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
    const lang = languageRef.current;
    notify(
      'success',
      cleanName
        ? lang === 'hi'
          ? `नमस्ते ${cleanName}! स्वागत है।`
          : lang === 'bn'
          ? `নমস্কার ${cleanName}! স্বাগতম।`
          : `Welcome, ${cleanName}!`
        : lang === 'hi'
        ? 'स्वागत है! आप अतिथि के रूप में जुड़े हैं।'
        : lang === 'bn'
        ? 'স্বাগতম! আপনি অতিথি হিসেবে প্রবেশ করেছেন।'
        : 'Welcome! Continuing in simple mode.'
    );
  }, [notify, refreshWeatherByCoords, refreshWeatherForLocation]);

  const exitGuestMode = useCallback(() => {
    setIsGuest(false);
    setGuestName('');
    localStorage.removeItem('krishiai_guest');
    localStorage.removeItem('krishiai_guest_name');
  }, []);

  const logoutUser = useCallback(async () => {
    await signOut(auth);
    setIsGuest(false);
    setGuestName('');
    localStorage.removeItem('krishiai_guest');
    localStorage.removeItem('krishiai_guest_name');
    setActivePage('dashboard');
    notify('success', 'Logged out securely.');
  }, [notify]);

  const t = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.en, [language]);

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        isGuest,
        guestName,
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
