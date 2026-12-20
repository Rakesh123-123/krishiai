import React, { Suspense, lazy, useState } from 'react';
import {
  Bell,
  Calculator,
  CloudSun,
  FlaskConical,
  History,
  Home,
  Landmark,
  Loader2,
  Menu,
  Microscope,
  Moon,
  Settings,
  Shield,
  Sprout,
  Store,
  Sun,
  Tractor,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AuthViews } from './components/AuthViews';
import { BrandLogo } from './components/BrandLogo';
import { DashboardHome } from './components/DashboardHome';
import { ErrorBoundary } from './components/ErrorBoundary';
import { KrishiBotWidget } from './components/KrishiBotWidget';
import { AppProvider, useApp, type NavPage } from './contexts/AppContext';
import type { LanguageCode } from './lib/i18n';

const CropModule = lazy(() => import('./components/CropModule').then((m) => ({ default: m.CropModule })));
const DiseaseModule = lazy(() => import('./components/DiseaseModule').then((m) => ({ default: m.DiseaseModule })));
const WeatherModule = lazy(() => import('./components/WeatherModule').then((m) => ({ default: m.WeatherModule })));
const FertilizerModule = lazy(() => import('./components/FertilizerModule').then((m) => ({ default: m.FertilizerModule })));
const MarketModule = lazy(() => import('./components/MarketModule').then((m) => ({ default: m.MarketModule })));
const MyFarmView = lazy(() => import('./components/FarmTools').then((m) => ({ default: m.MyFarmView })));
const ProfitCalculatorView = lazy(() => import('./components/FarmTools').then((m) => ({ default: m.ProfitCalculatorView })));
const GovtSchemesView = lazy(() => import('./components/FarmTools').then((m) => ({ default: m.GovtSchemesView })));
const NotificationsView = lazy(() => import('./components/FarmTools').then((m) => ({ default: m.NotificationsView })));
const HistoryView = lazy(() => import('./components/FarmTools').then((m) => ({ default: m.HistoryView })));
const SettingsAndProfileView = lazy(() =>
  import('./components/SettingsProfileAdmin').then((m) => ({ default: m.SettingsAndProfileView }))
);
const AdminDashboardView = lazy(() =>
  import('./components/SettingsProfileAdmin').then((m) => ({ default: m.AdminDashboardView }))
);

function KrishiAppShell() {
  const {
    authReady,
    firebaseUser,
    isGuest,
    guestName,
    userProfile,
    isAdmin,
    activePage,
    setActivePage,
    exitGuestMode,
    resolvedTheme,
    setThemeMode,
    language,
    setLanguage,
    notifications,
    toasts,
    dismissToast,
    t,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#E9EFE6] dark:bg-[#1A241C] text-[#26362A] dark:text-[#EEF3EC]">
        <BrandLogo size="lg" />
        <div className="flex items-center gap-2 text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-[#718F72]" />
          {t.loadingApp}
        </div>
      </div>
    );
  }

  if (!firebaseUser && !isGuest) {
    return (
      <>
        <AuthViews />
        <ToastStack toasts={toasts} dismiss={dismissToast} />
      </>
    );
  }

  const bottomFiveNav: Array<{
    page: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { page: 'crops', label: t.crops, icon: Sprout },
    { page: 'disease', label: t.disease, icon: Microscope },
    { page: 'weather', label: t.weather, icon: CloudSun },
    { page: 'fertilizer', label: t.fertilizer, icon: FlaskConical },
    { page: 'market', label: t.market, icon: Store },
  ];

  const secondaryNav: Array<{
    page: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { page: 'my-farm', label: t.myFarm, icon: Tractor },
    { page: 'profit', label: t.profitCalc, icon: Calculator },
    { page: 'schemes', label: t.schemes, icon: Landmark },
    { page: 'history', label: t.history, icon: History },
    { page: 'notifications', label: t.notifications, icon: Bell },
    { page: 'settings', label: t.settings, icon: Settings },
  ];

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navigate = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#E9EFE6] dark:bg-[#1A241C] text-[#26362A] dark:text-[#EEF3EC]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col justify-between border-r border-emerald-900/10 dark:border-emerald-200/10 bg-[#FAFCF8] dark:bg-[#212E24] p-5 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          <button
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-3 text-left w-full"
          >
            <BrandLogo size="md" />
            <div>
              <div className="text-lg font-bold tracking-tight leading-none">KrishiAI</div>
              <div className="text-[11px] text-[#567257] dark:text-emerald-300 mt-0.5">
                {t.tagline}
              </div>
            </div>
          </button>

          <nav className="space-y-1">
            <button
              onClick={() => navigate('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activePage === 'dashboard'
                  ? 'bg-[#718F72] text-white'
                  : 'hover:bg-emerald-50 dark:hover:bg-[#2D3F31]'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              {t.dashboard}
            </button>

            <div className="pt-3 pb-1 px-3.5 text-[11px] font-semibold text-emerald-950/50 dark:text-emerald-100/50">
              {t.primaryModules}
            </div>
            {bottomFiveNav.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.page;
              return (
                <button
                  key={item.page}
                  onClick={() => navigate(item.page)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#718F72] text-white'
                      : 'hover:bg-emerald-50 dark:hover:bg-[#2D3F31]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}

            <div className="pt-3 pb-1 px-3.5 text-[11px] font-semibold text-emerald-950/50 dark:text-emerald-100/50">
              {t.farmAndTools}
            </div>
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.page;
              return (
                <button
                  key={item.page}
                  onClick={() => navigate(item.page)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#718F72] text-white'
                      : 'hover:bg-emerald-50 dark:hover:bg-[#2D3F31]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.page === 'notifications' && unreadCount > 0 && (
                    <span className="text-xs font-mono tabular-nums">{unreadCount}</span>
                  )}
                </button>
              );
            })}

            {isAdmin && (
              <button
                onClick={() => navigate('admin')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  activePage === 'admin'
                    ? 'bg-[#718F72] text-white'
                    : 'text-[#567257] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-[#2D3F31]'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" />
                {t.admin}
              </button>
            )}
          </nav>
        </div>

        <button
          onClick={() => navigate('profile')}
          className="mt-6 pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10 flex items-center gap-3 text-left w-full hover:opacity-85"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-[#2D3F31] text-[#718F72] dark:text-emerald-200 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
            {userProfile?.photoUrl ? (
              <img src={userProfile.photoUrl} alt="Farmer" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              (userProfile?.fullName || guestName || (isGuest ? 'G' : 'F')).charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">
              {isGuest ? guestName || t.guestMode : userProfile?.fullName || t.farmerProfileLabel}
            </div>
            <div className="text-[11px] opacity-65 truncate">
              {isGuest ? (guestName ? t.farmer : t.limitedAccess) : `${userProfile?.district || 'India'}`}
            </div>
          </div>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Top Bar (3-zone clean contract) */}
        <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#212E24]/90 backdrop-blur-md border-b border-emerald-900/10 dark:border-emerald-200/10 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-emerald-50 dark:hover:bg-[#2D3F31]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-2 text-base font-bold tracking-tight whitespace-nowrap shrink-0 md:hidden"
            >
              <BrandLogo size="xs" />
              <span>KrishiAI</span>
            </button>
            <span className="hidden md:inline text-sm font-semibold truncate">
              {{
                dashboard: t.dashboard,
                crops: t.crops,
                disease: t.disease,
                weather: t.weather,
                fertilizer: t.fertilizer,
                market: t.market,
                'my-farm': t.myFarm,
                profit: t.profitCalc,
                schemes: t.schemes,
                history: t.history,
                notifications: t.notifications,
                profile: t.profile,
                settings: t.settings,
                admin: t.admin,
              }[activePage]}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              aria-label="Language"
              className="px-2.5 py-1.5 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-medium"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="bn">বাংলা</option>
            </select>

            <button
              onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle dark or light mode"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15"
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isGuest ? (
              <button
                onClick={exitGuestMode}
                className="px-3.5 py-2 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {t.login}
              </button>
            ) : (
              <button
                onClick={() => navigate('profile')}
                aria-label="Profile"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-[#2D3F31] text-[#718F72] dark:text-emerald-200"
              >
                <UserIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* Active Page Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6">
          <Suspense
            fallback={
              <div className="min-h-[260px] flex items-center justify-center gap-2 text-sm text-emerald-950/70 dark:text-emerald-100/70">
                <Loader2 className="w-5 h-5 animate-spin text-[#718F72]" />
                <span>{t.loadingApp}</span>
              </div>
            }
          >
            {activePage === 'dashboard' && <DashboardHome />}
            {activePage === 'crops' && <CropModule />}
            {activePage === 'disease' && <DiseaseModule />}
            {activePage === 'weather' && <WeatherModule />}
            {activePage === 'fertilizer' && <FertilizerModule />}
            {activePage === 'market' && <MarketModule />}
            {activePage === 'my-farm' && <MyFarmView />}
            {activePage === 'profit' && <ProfitCalculatorView />}
            {activePage === 'schemes' && <GovtSchemesView />}
            {activePage === 'notifications' && <NotificationsView />}
            {activePage === 'history' && <HistoryView />}
            {activePage === 'profile' && <SettingsAndProfileView initialTab="profile" />}
            {activePage === 'settings' && <SettingsAndProfileView initialTab="settings" />}
            {activePage === 'admin' && <AdminDashboardView />}
          </Suspense>
        </main>
      </div>

      {/* Mobile Secondary Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex bg-black/45 backdrop-blur-xs">
          <div className="w-72 bg-[#FAFCF8] dark:bg-[#212E24] h-full p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold">{t.krishiAiMenu}</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => navigate('dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    activePage === 'dashboard' ? 'bg-[#718F72] text-white' : ''
                  }`}
                >
                  <Home className="w-4 h-4" />
                  {t.dashboard}
                </button>
                {secondaryNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.page}
                      onClick={() => navigate(item.page)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        activePage === item.page ? 'bg-[#718F72] text-white' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
                <button
                  onClick={() => navigate('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    activePage === 'profile' ? 'bg-[#718F72] text-white' : ''
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                  {t.profile}
                </button>
                {isAdmin && (
                  <button
                    onClick={() => navigate('admin')}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      activePage === 'admin' ? 'bg-[#718F72] text-white' : ''
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    {t.admin}
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Fixed Bottom Navigation Bar (Mobile — Exact 5 Primary Sections) */}
      <nav
        aria-label="Primary Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#212E24]/95 backdrop-blur-md border-t border-emerald-900/12 dark:border-emerald-200/15 grid grid-cols-5 items-center"
      >
        {bottomFiveNav.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.page;
          return (
            <button
              key={item.page}
              onClick={() => navigate(item.page)}
              className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                active
                  ? 'text-[#718F72] dark:text-emerald-300 font-bold bg-emerald-50/70 dark:bg-[#2D3F31]'
                  : 'text-emerald-950/65 dark:text-emerald-100/65'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-none whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Floating KrishiBot AI Robot */}
      <KrishiBotWidget />

      {/* Toast Notifications */}
      <ToastStack toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}

function ToastStack({
  toasts,
  dismiss,
}: {
  toasts: Array<{ id: string; type: 'success' | 'error' | 'info'; message: string }>;
  dismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={`cursor-pointer px-4 py-3 rounded-2xl shadow-lg text-xs font-medium border ${
            t.type === 'error'
              ? 'bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-100 border-red-300 dark:border-red-700'
              : t.type === 'success'
              ? 'bg-emerald-50 dark:bg-[#718F72] text-[#26362A] dark:text-white border-emerald-300 dark:border-emerald-600'
              : 'bg-[#FAFCF8] dark:bg-[#253429] text-[#26362A] dark:text-white border-emerald-900/15 dark:border-emerald-200/20'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <KrishiAppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
