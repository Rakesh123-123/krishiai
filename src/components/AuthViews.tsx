import React, { useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Leaf,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  Sun,
  Moon,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { auth, googleProvider } from '../lib/firebase';
import { createOrSyncUserProfile } from '../lib/firestoreService';
import type { LanguageCode } from '../lib/i18n';
import { INDIAN_STATES_DISTRICTS } from '../lib/indianAgroData';

type AuthScreen = 'welcome' | 'login' | 'signup' | 'forgot';

export function AuthViews() {
  const { enterGuestMode, language, setLanguage, resolvedTheme, setThemeMode, t, notify } = useApp();
  const [screen, setScreen] = useState<AuthScreen>('welcome');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [providerSetupHelp, setProviderSetupHelp] = useState(false);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Signup state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [stateName, setStateName] = useState('West Bengal');
  const [districtName, setDistrictName] = useState('Hooghly');
  const [prefLang, setPrefLang] = useState<LanguageCode>(language);
  const [farmLocation, setFarmLocation] = useState('');
  const [landArea, setLandArea] = useState('');

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setProviderSetupHelp(false);
    setLoading(true);
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithPopup(auth, googleProvider);
      await createOrSyncUserProfile({
        uid: cred.user.uid,
        fullName: cred.user.displayName || 'Farmer',
        email: cred.user.email || '',
        photoUrl: cred.user.photoURL || '',
        emailVerified: cred.user.emailVerified,
        preferredLanguage: language,
      });
      notify('success', 'Signed in with Google successfully.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Google sign-in popup was closed before completing.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setProviderSetupHelp(false);

    const identifier = loginIdentifier.trim();
    if (!identifier || !loginPassword) {
      setErrorMsg('Please enter your email address and password.');
      return;
    }
    if (!identifier.includes('@')) {
      setErrorMsg(
        'Mobile-only sign-in requires SMS OTP setup in Firebase Console. Please enter your registered email address or use Google Login.'
      );
      return;
    }

    setLoading(true);
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, identifier, loginPassword);
      notify('success', 'Welcome back to KrishiAI.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setProviderSetupHelp(true);
        setErrorMsg(
          'Email/Password sign-in is not yet enabled in Firebase Console for this project. Use Google Login below or enable Email/Password in Firebase Authentication.'
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setErrorMsg('Invalid email or password. Please check your credentials or reset your password.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setProviderSetupHelp(false);

    if (!fullName.trim() || !signupEmail.trim() || !mobile.trim()) {
      setErrorMsg('Full name, mobile number, and email address are required.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.replace(/\D/g, '').slice(-10))) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, signupEmail.trim(), signupPassword);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      await createOrSyncUserProfile({
        uid: cred.user.uid,
        fullName: fullName.trim(),
        email: signupEmail.trim(),
        mobile: mobile.trim(),
        state: stateName,
        district: districtName,
        farmLocation: farmLocation.trim() || `${districtName}, ${stateName}`,
        landArea: Number(landArea) || 0,
        preferredLanguage: prefLang,
        emailVerified: cred.user.emailVerified,
      });
      setLanguage(prefLang);
      sendEmailVerification(cred.user).catch(() => {});
      notify('success', 'Account created! A verification email has been sent.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setProviderSetupHelp(true);
        setErrorMsg(
          'Email/Password registration is not enabled yet in Firebase Console. Please use Google Sign-In or enable Email/Password under Firebase Console -> Authentication -> Sign-in method.'
        );
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg('An account with this email already exists. Please log in instead.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Account creation failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetSent(true);
      notify('success', 'Password reset email sent.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  const districts = INDIAN_STATES_DISTRICTS[stateName] || ['Central'];

  return (
    <div className="min-h-screen flex flex-col bg-[#f7faf7] dark:bg-[#071a10] text-[#0d2818] dark:text-[#f2faf5]">
      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <button
          onClick={() => setScreen('welcome')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-[#14532d] text-white flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">KrishiAI</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-emerald-950/5 dark:bg-emerald-100/10">
            {(['en', 'hi', 'bn'] as LanguageCode[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  language === lang
                    ? 'bg-white dark:bg-[#163d28] text-[#14532d] dark:text-white shadow-xs'
                    : 'text-emerald-950/70 dark:text-emerald-100/70 hover:text-[#0d2818] dark:hover:text-white'
                }`}
              >
                {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिं' : 'বাং'}
              </button>
            ))}
          </div>

          <button
            onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-emerald-900/15 dark:border-emerald-200/15 bg-white dark:bg-[#0f2b1c] hover:bg-emerald-50 dark:hover:bg-[#163d28] transition-colors"
          >
            {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 lg:py-10 flex items-center">
        {screen === 'welcome' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs font-medium tracking-wide text-[#15803d] dark:text-emerald-300 flex items-center gap-2">
                <span>{t.tagline}</span>
                <span aria-hidden="true">·</span>
                <span>India Agritech Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-balance">
                {t.welcomeTitle}
              </h1>

              <p className="text-base sm:text-lg text-emerald-950/75 dark:text-emerald-100/80 max-w-xl leading-relaxed">
                {t.welcomeDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setErrorMsg('');
                    setScreen('login');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  {t.login}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setErrorMsg('');
                    setScreen('signup');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-[#113220] border border-emerald-900/20 dark:border-emerald-200/20 hover:bg-emerald-50 dark:hover:bg-[#163d28] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  {t.createAccount}
                </button>

                <button
                  onClick={enterGuestMode}
                  className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-[#15803d] dark:text-emerald-300 hover:underline whitespace-nowrap shrink-0"
                >
                  {t.continueGuest}
                </button>
              </div>

              <p className="text-xs text-emerald-950/60 dark:text-emerald-100/60 max-w-lg">
                {t.guestNotice}
              </p>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10">
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#14532d] dark:text-emerald-300">24 Crops</div>
                  <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">ML Suitability Engine</div>
                </div>
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#14532d] dark:text-emerald-300">Live</div>
                  <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">Open-Meteo Weather</div>
                </div>
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#14532d] dark:text-emerald-300">3 Languages</div>
                  <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">English · हिन्दी · বাংলা</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex items-stretch">
              <div className="relative w-full min-h-[280px] lg:min-h-[460px] rounded-3xl overflow-hidden border border-emerald-900/10 dark:border-emerald-200/10 bg-[#14532d]">
                <img
                  src="/src/assets/images/welcome_hero_farm_1797402399937.jpg"
                  alt="Sunlit Indian terraced rice fields"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071a10]/85 via-[#071a10]/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <div className="flex items-center gap-2 text-xs text-emerald-200 mb-1.5">
                    <Leaf className="w-4 h-4" />
                    <span>KrishiAI Agronomic Intelligence</span>
                  </div>
                  <p className="text-lg sm:text-xl font-semibold leading-snug">
                    Soil analysis, vision leaf diagnosis, and weather-timed field guidance in one place.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {screen !== 'welcome' && (
          <div className="w-full max-w-xl mx-auto bg-white dark:bg-[#0f2b1c] border border-emerald-900/12 dark:border-emerald-200/15 rounded-3xl p-6 sm:p-8 shadow-sm">
            <button
              onClick={() => {
                setErrorMsg('');
                setProviderSetupHelp(false);
                setScreen(screen === 'forgot' ? 'login' : 'welcome');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-950/70 dark:text-emerald-100/70 hover:text-[#14532d] dark:hover:text-white mb-5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-sm">
                {errorMsg}
              </div>
            )}

            {providerSetupHelp && (
              <div className="mb-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/60 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5">
                  <Info className="w-4 h-4" />
                  Firebase Email/Password Provider Setup
                </div>
                <p>
                  To allow Email & Password accounts, open Firebase Console &rarr; Authentication &rarr; Sign-in method and enable <strong>Email/Password</strong>. Google Sign-In works immediately without extra setup.
                </p>
              </div>
            )}

            {screen === 'login' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Welcome back</h2>
                  <p className="text-sm text-emerald-950/70 dark:text-emerald-100/70 mt-1">
                    Sign in to access your saved farms, scans, and KrishiBot history.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-[#163d28] border border-emerald-900/15 dark:border-emerald-200/20 hover:bg-emerald-100 dark:hover:bg-[#1b4b32] text-sm font-semibold transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#15803d] dark:text-emerald-300" />
                  Continue with Google
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-emerald-900/10 dark:border-emerald-200/10" />
                  <span className="px-3 text-xs text-emerald-950/50 dark:text-emerald-100/50">or email login</span>
                  <div className="flex-grow border-t border-emerald-900/10 dark:border-emerald-200/10" />
                </div>

                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Email address or Mobile number</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3.5 top-3 text-emerald-950/45 dark:text-emerald-100/45" />
                      <input
                        type="text"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="farmer@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#16a34a]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-3 text-emerald-950/45 dark:text-emerald-100/45" />
                      <input
                        type={showLoginPass ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#16a34a]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass(!showLoginPass)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-2.5 text-emerald-950/55 dark:text-emerald-100/55"
                      >
                        {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded accent-[#15803d]"
                      />
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setResetSent(false);
                        setScreen('forgot');
                      }}
                      className="text-[#15803d] dark:text-emerald-300 font-medium hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold text-sm transition-colors disabled:opacity-60"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.login}
                  </button>
                </form>

                <div className="text-center text-xs text-emerald-950/70 dark:text-emerald-100/70 pt-2">
                  New to KrishiAI?{' '}
                  <button
                    onClick={() => {
                      setErrorMsg('');
                      setScreen('signup');
                    }}
                    className="font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            )}

            {screen === 'signup' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Create Farmer Account</h2>
                  <p className="text-sm text-emerald-950/70 dark:text-emerald-100/70 mt-1">
                    Register your farm profile for tailored recommendations and saved reports.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-[#163d28] border border-emerald-900/15 dark:border-emerald-200/20 hover:bg-emerald-100 dark:hover:bg-[#1b4b32] text-sm font-semibold transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#15803d] dark:text-emerald-300" />
                  Quick Register with Google
                </button>

                <form onSubmit={handleSignup} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium mb-1">Full Name *</label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 absolute left-3 top-3 text-emerald-950/45 dark:text-emerald-100/45" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ramesh Mondal"
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Mobile Number *</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3 top-3 text-emerald-950/45 dark:text-emerald-100/45" />
                        <input
                          type="tel"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="9876543210"
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="farmer@example.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium mb-1">Password *</label>
                      <div className="relative">
                        <input
                          type={showSignupPass ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Min 6 chars"
                          className="w-full pl-3.5 pr-9 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPass(!showSignupPass)}
                          className="absolute right-2.5 top-2.5 text-emerald-950/55 dark:text-emerald-100/55"
                        >
                          {showSignupPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Confirm Password *</label>
                      <input
                        type={showSignupPass ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium mb-1">State</label>
                      <select
                        value={stateName}
                        onChange={(e) => {
                          const s = e.target.value;
                          setStateName(s);
                          setDistrictName((INDIAN_STATES_DISTRICTS[s] || ['Central'])[0]);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                      >
                        {Object.keys(INDIAN_STATES_DISTRICTS).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">District</label>
                      <select
                        value={districtName}
                        onChange={(e) => setDistrictName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                      >
                        {districts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium mb-1">Language</label>
                      <select
                        value={prefLang}
                        onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                        className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                      >
                        <option value="en">English</option>
                        <option value="hi">हिन्दी (Hindi)</option>
                        <option value="bn">বাংলা (Bengali)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Farm Location</label>
                      <div className="relative">
                        <MapPin className="w-3.5 h-3.5 absolute left-2.5 top-3 text-emerald-950/45 dark:text-emerald-100/45" />
                        <input
                          type="text"
                          value={farmLocation}
                          onChange={(e) => setFarmLocation(e.target.value)}
                          placeholder="Village / Block"
                          className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Land Area (Acres)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={landArea}
                        onChange={(e) => setLandArea(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3 py-2 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold text-sm transition-colors disabled:opacity-60 mt-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.createAccount}
                  </button>
                </form>

                <div className="text-center text-xs text-emerald-950/70 dark:text-emerald-100/70">
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setErrorMsg('');
                      setScreen('login');
                    }}
                    className="font-semibold text-[#15803d] dark:text-emerald-300 hover:underline"
                  >
                    {t.login}
                  </button>
                </div>
              </div>
            )}

            {screen === 'forgot' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Reset Password</h2>
                <p className="text-sm text-emerald-950/70 dark:text-emerald-100/70">
                  Enter your registered email address and we will send a password reset link.
                </p>
                {resetSent ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-[#163d28] border border-emerald-200 dark:border-emerald-700 text-sm">
                    Reset link sent to <strong>{resetEmail}</strong>. Check your inbox and spam folder.
                  </div>
                ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="farmer@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7faf7] dark:bg-[#071a10] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold text-sm transition-colors"
                    >
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Send Reset Link
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
