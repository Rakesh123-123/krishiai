import React, { useState } from 'react';
import {
  browserLocalPersistence,
  setPersistence,
  signInWithPopup,
} from 'firebase/auth';
import { ArrowRight, Loader2, Moon, Sun, User as UserIcon } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { auth, googleProvider } from '../lib/firebase';
import { createOrSyncUserProfile } from '../lib/firestoreService';
import type { LanguageCode } from '../lib/i18n';
import { BrandLogo } from './BrandLogo';

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const LOGIN_COPY: Record<
  LanguageCode,
  {
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    nameButton: string;
    nameRequired: string;
    orText: string;
    googleButton: string;
    saveHint: string;
    popupClosed: string;
    popupBlocked: string;
    networkError: string;
    unauthorizedDomain: string;
    genericError: string;
    googleSuccess: string;
  }
> = {
  en: {
    subtitle: 'Smart Farming, Better Future',
    nameLabel: 'Enter your name',
    namePlaceholder: 'Example: Ramesh',
    nameButton: 'Start with Name',
    nameRequired: 'Please type your name to enter.',
    orText: 'or',
    googleButton: 'Continue with Google',
    saveHint: 'Sign in with Google to save your farm records online.',
    popupClosed: 'Google sign-in was cancelled. Tap again to try.',
    popupBlocked: 'Popup was blocked. Please use your name above to start.',
    networkError: 'No internet connection. Please check and try again.',
    unauthorizedDomain:
      'Google login is not enabled for this website address yet. Please use your name above to start (site admin: add this domain in Firebase Authorized domains).',
    genericError: 'Could not sign in right now. Please try using your name.',
    googleSuccess: 'Signed in with Google!',
  },
  hi: {
    subtitle: 'स्मार्ट खेती, बेहतर भविष्य',
    nameLabel: 'अपना नाम लिखें',
    namePlaceholder: 'जैसे: रमेश',
    nameButton: 'नाम से शुरू करें',
    nameRequired: 'आगे बढ़ने के लिए कृपया अपना नाम लिखें।',
    orText: 'या',
    googleButton: 'Google से लॉगिन करें',
    saveHint: 'अपना खेती रिकॉर्ड ऑनलाइन सहेजने के लिए Google से लॉगिन करें।',
    popupClosed: 'Google लॉगिन बंद हो गया। फिर से बटन दबाएँ।',
    popupBlocked: 'पॉपअप रुक गया। ऊपर अपना नाम लिखकर शुरू करें।',
    networkError: 'इंटरनेट कनेक्शन नहीं है। जांच कर फिर कोशिश करें।',
    unauthorizedDomain:
      'इस वेबसाइट पते पर Google लॉगिन अभी चालू नहीं है। कृपया ऊपर अपना नाम लिखकर शुरू करें (एडमिन: इस डोमेन को Firebase Authorized domains में जोड़ें)।',
    genericError: 'अभी लॉगिन नहीं हो सका। कृपया अपना नाम लिखकर शुरू करें।',
    googleSuccess: 'Google से लॉगिन हो गया!',
  },
  bn: {
    subtitle: 'স্মার্ট চাষ, সুন্দর ভবিষ্যৎ',
    nameLabel: 'আপনার নাম লিখুন',
    namePlaceholder: 'যেমন: রমেশ',
    nameButton: 'নাম দিয়ে শুরু করুন',
    nameRequired: 'এগিয়ে যেতে অনুগ্রহ করে আপনার নাম লিখুন।',
    orText: 'অথবা',
    googleButton: 'Google দিয়ে লগইন করুন',
    saveHint: 'আপনার চাষের তথ্য অনলাইনে সেভ করতে Google দিয়ে লগইন করুন।',
    popupClosed: 'Google লগইন বন্ধ হয়েছে। আবার চেষ্টা করুন।',
    popupBlocked: 'পপআপ বন্ধ আছে। উপরে আপনার নাম লিখে শুরু করুন।',
    networkError: 'ইন্টারনেট সংযোগ নেই। পরীক্ষা করে আবার চেষ্টা করুন।',
    unauthorizedDomain:
      'এই ওয়েবসাইট ঠিকানায় Google লগইন এখনো চালু হয়নি। উপরে আপনার নাম লিখে শুরু করুন (অ্যাডমিন: Firebase Authorized domains-এ এই ডোমেইনটি যোগ করুন)।',
    genericError: 'এখন লগইন করা যাচ্ছে না। আপনার নাম লিখে শুরু করুন।',
    googleSuccess: 'Google দিয়ে লগইন হয়েছে!',
  },
};

export function AuthViews() {
  const {
    enterGuestMode,
    language,
    setLanguage,
    resolvedTheme,
    setThemeMode,
    notify,
  } = useApp();

  const copy = LOGIN_COPY[language] || LOGIN_COPY.en;
  const [farmerName, setFarmerName] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleNameLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const trimmed = farmerName.trim();
    if (!trimmed) {
      setErrorMsg(copy.nameRequired);
      return;
    }
    enterGuestMode(trimmed);
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setErrorMsg('');
    setGoogleLoading(true);
    try {
      await setPersistence(auth, browserLocalPersistence).catch(() => {});
      const cred = await signInWithPopup(auth, googleProvider);
      await createOrSyncUserProfile({
        uid: cred.user.uid,
        fullName: cred.user.displayName || cred.user.email?.split('@')[0] || 'Farmer',
        email: cred.user.email || '',
        photoUrl: cred.user.photoURL || '',
        emailVerified: cred.user.emailVerified,
        preferredLanguage: language,
      }).catch(() => {});
      notify('success', copy.googleSuccess);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(copy.popupClosed);
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(copy.popupBlocked);
      } else if (code === 'auth/network-request-failed') {
        setErrorMsg(copy.networkError);
      } else if (code === 'auth/unauthorized-domain' || code === 'auth/operation-not-allowed') {
        setErrorMsg(copy.unauthorizedDomain);
      } else {
        setErrorMsg(copy.genericError);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#E9EFE6] dark:bg-[#1A241C] text-[#26362A] dark:text-[#EEF3EC] px-4 py-5">
      {/* Minimal Top Bar */}
      <div className="w-full max-w-md mx-auto flex items-center justify-end gap-2">
        <button
          onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle light or dark mode"
          className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 hover:bg-emerald-50 dark:hover:bg-[#2D3F31] transition-colors"
        >
          {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      {/* Single Simple Centered Card */}
      <main className="flex-1 flex items-center justify-center py-6">
        <div className="w-full max-w-md bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 rounded-3xl p-7 sm:p-9 shadow-sm space-y-6">
          {/* Logo & Greeting */}
          <div className="flex flex-col items-center text-center space-y-2.5">
            <BrandLogo size="lg" className="w-20 h-20" />
            <h1 className="text-3xl font-bold tracking-tight">KrishiAI</h1>
            <p className="text-sm text-emerald-950/70 dark:text-emerald-100/75">
              {copy.subtitle}
            </p>
          </div>

          {/* Big Clear Language Buttons */}
          <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C]">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'bn', label: 'বাংলা' },
              ] as Array<{ code: LanguageCode; label: string }>
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setLanguage(item.code);
                  setErrorMsg('');
                }}
                className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors ${
                  language === item.code
                    ? 'bg-[#FAFCF8] dark:bg-[#2D3F31] text-[#26362A] dark:text-white shadow-xs'
                    : 'text-emerald-950/70 dark:text-emerald-100/70 hover:text-[#26362A] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-sm text-center">
              {errorMsg}
            </div>
          )}

          {/* Option 1: Simple Name Login */}
          <form onSubmit={handleNameLogin} className="space-y-3">
            <label
              htmlFor="farmer-name-input"
              className="block text-base font-semibold text-center sm:text-left"
            >
              {copy.nameLabel}
            </label>
            <div className="relative">
              <UserIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#567257] dark:text-emerald-300" />
              <input
                id="farmer-name-input"
                type="text"
                value={farmerName}
                onChange={(e) => {
                  setFarmerName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder={copy.namePlaceholder}
                autoComplete="given-name"
                className="w-full min-h-[54px] pl-12 pr-4 py-3 rounded-2xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-base font-medium placeholder:text-emerald-950/45 dark:placeholder:text-emerald-100/45 focus:outline-none focus:ring-2 focus:ring-[#718F72]"
              />
            </div>

            <button
              type="submit"
              disabled={googleLoading}
              className="w-full min-h-[54px] flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-base font-bold transition-colors disabled:opacity-60 shadow-xs"
            >
              <span>{copy.nameButton}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          {/* Simple Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-emerald-900/12 dark:bg-emerald-200/15" />
            <span className="text-sm font-medium text-emerald-950/55 dark:text-emerald-100/55">
              {copy.orText}
            </span>
            <div className="flex-1 h-px bg-emerald-900/12 dark:bg-emerald-200/15" />
          </div>

          {/* Option 2: Google Login */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full min-h-[54px] flex items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-[#E9EFE6] dark:bg-[#2D3F31] hover:bg-emerald-100 dark:hover:bg-[#374C3C] border border-emerald-900/15 dark:border-emerald-200/20 text-[#26362A] dark:text-white text-base font-bold transition-colors disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#718F72] dark:text-emerald-300" />
            ) : (
              <GoogleIcon />
            )}
            <span>{copy.googleButton}</span>
          </button>

          <p className="text-xs text-center text-emerald-950/60 dark:text-emerald-100/60 leading-relaxed">
            {copy.saveHint}
          </p>
        </div>
      </main>
    </div>
  );
}
