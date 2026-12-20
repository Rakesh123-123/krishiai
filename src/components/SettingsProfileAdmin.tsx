import React, { useEffect, useState } from 'react';
import {
  deleteUser,
  sendEmailVerification,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import {
  CheckCircle2,
  FileText,
  HelpCircle,
  Loader2,
  Lock,
  LogOut,
  MailCheck,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../contexts/AppContext';
import {
  adminDeleteArticle,
  adminListAiLogs,
  adminListAllArticles,
  adminListSupportTickets,
  adminListUsers,
  adminResolveSupportTicket,
  adminSaveArticle,
  adminUpdateUser,
  createUserNotification,
  deleteUserProfileDoc,
  submitSupportTicket,
  updateUserProfile,
  type AiUsageLogRecord,
  type KnowledgeArticleRecord,
  type SupportTicketRecord,
  type ThemePreference,
  type UserProfile,
} from '../lib/firestoreService';
import type { LanguageCode } from '../lib/i18n';
import { INDIAN_STATES_DISTRICTS } from '../lib/indianAgroData';

export function SettingsAndProfileView({ initialTab = 'profile' }: { initialTab?: 'profile' | 'settings' }) {
  const {
    firebaseUser,
    isGuest,
    userProfile,
    themeMode,
    setThemeMode,
    language,
    setLanguage,
    t,
    refreshUserData,
    refreshWeatherForLocation,
    logoutUser,
    exitGuestMode,
    notify,
  } = useApp();

  const [subTab, setSubTab] = useState<'profile' | 'settings' | 'legal' | 'support'>(
    initialTab === 'settings' ? 'settings' : 'profile'
  );

  // Profile fields
  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [mobile, setMobile] = useState(userProfile?.mobile || '');
  const [stateName, setStateName] = useState(userProfile?.state || 'West Bengal');
  const [districtName, setDistrictName] = useState(userProfile?.district || 'Hooghly');
  const [farmLocation, setFarmLocation] = useState(userProfile?.farmLocation || '');
  const [landArea, setLandArea] = useState(String(userProfile?.landArea || ''));
  const [photoUrl, setPhotoUrl] = useState(userProfile?.photoUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password change
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // Support ticket
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [sendingSupport, setSendingSupport] = useState(false);

  // Inline delete confirmation (replaces blocking window.confirm)
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    setSubTab(initialTab === 'settings' ? 'settings' : 'profile');
  }, [initialTab]);

  useEffect(() => {
    if (userProfile) {
      setFullName(userProfile.fullName);
      setMobile(userProfile.mobile);
      setStateName(userProfile.state || 'West Bengal');
      setDistrictName(userProfile.district || 'Hooghly');
      setFarmLocation(userProfile.farmLocation || '');
      setLandArea(String(userProfile.landArea || ''));
      setPhotoUrl(userProfile.photoUrl || '');
    }
  }, [userProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSavingProfile(true);
    try {
      await updateUserProfile(firebaseUser.uid, {
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        state: stateName,
        district: districtName,
        farmLocation: farmLocation.trim(),
        landArea: Number(landArea) || 0,
        photoUrl: photoUrl.trim(),
        preferredLanguage: language,
      });
      await updateProfile(firebaseUser, {
        displayName: fullName.trim(),
        photoURL: photoUrl.trim() || null,
      }).catch(() => {});
      const locationChanged =
        stateName !== (userProfile?.state || '') ||
        districtName !== (userProfile?.district || '');
      if (locationChanged && (districtName || stateName)) {
        await refreshWeatherForLocation(
          districtName ? `${districtName}, ${stateName}` : stateName,
          true
        );
      }
      await refreshUserData(true);
      notify('success', 'Farmer profile updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (newPassword.length < 6) {
      notify('error', 'New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      notify('error', 'Passwords do not match.');
      return;
    }
    setChangingPass(true);
    try {
      await updatePassword(firebaseUser, newPassword);
      setNewPassword('');
      setConfirmNewPassword('');
      notify('success', 'Password updated successfully.');
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? `${err.message} (For Google accounts or old sessions, sign out and log back in first.)`
          : 'Could not update password.'
      );
    } finally {
      setChangingPass(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!firebaseUser) return;
    setDeletingAccount(true);
    try {
      await deleteUserProfileDoc(firebaseUser.uid);
      await deleteUser(firebaseUser);
      notify('success', 'Account deleted.');
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Please re-login before deleting your account.'
      );
    } finally {
      setDeletingAccount(false);
      setConfirmingDelete(false);
    }
  };

  const handleSendSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      notify('info', 'Please sign in to submit a support request.');
      return;
    }
    if (!supportSubject.trim() || !supportMessage.trim()) return;
    setSendingSupport(true);
    try {
      await submitSupportTicket(
        firebaseUser.uid,
        firebaseUser.email || '',
        supportSubject.trim(),
        supportMessage.trim()
      );
      setSupportSubject('');
      setSupportMessage('');
      notify('success', 'Support ticket sent to KrishiAI team.');
    } finally {
      setSendingSupport(false);
    }
  };

  const districts = INDIAN_STATES_DISTRICTS[stateName] || ['Central'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#567257] dark:text-emerald-300">
            {t.profileSubheading}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">{t.profileTitle}</h1>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-emerald-950/5 dark:bg-emerald-100/10">
          {[
            { id: 'profile', label: t.tabFarmerProfile },
            { id: 'settings', label: t.tabThemePrefs },
            { id: 'legal', label: t.tabLegal },
            { id: 'support', label: t.tabSupport },
          ].map((tabItem) => (
            <button
              key={tabItem.id}
              onClick={() => setSubTab(tabItem.id as typeof subTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === tabItem.id
                  ? 'bg-[#FAFCF8] dark:bg-[#2D3F31] text-[#718F72] dark:text-white shadow-xs'
                  : 'text-emerald-950/70 dark:text-emerald-100/70'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {isGuest || !firebaseUser ? (
            <div className="lg:col-span-12 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-8 space-y-4">
              <h2 className="text-xl font-bold">{t.guestSessionActive}</h2>
              <p className="text-sm text-emerald-950/75 dark:text-emerald-100/75">
                {t.guestProfileDesc}
              </p>
              <button
                onClick={exitGuestMode}
                className="px-5 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-sm font-semibold"
              >
                {t.goToLogin}
              </button>
            </div>
          ) : (
            <>
              <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-7 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
              >
                <div className="flex items-center gap-4 pb-4 border-b border-emerald-900/10 dark:border-emerald-200/10">
                  <div className="w-16 h-16 rounded-2xl bg-[#718F72] text-white flex items-center justify-center text-xl font-bold overflow-hidden shrink-0">
                    {photoUrl ? (
                      <img src={photoUrl} alt={fullName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      (fullName || 'F').charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-lg">{userProfile?.fullName}</div>
                    <div className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
                      {firebaseUser.email} · {t.roleLabel}: {userProfile?.role}
                    </div>
                    {!firebaseUser.emailVerified && (
                      <button
                        type="button"
                        onClick={async () => {
                          await sendEmailVerification(firebaseUser);
                          notify('success', 'Verification email sent.');
                        }}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                      >
                        <MailCheck className="w-3.5 h-3.5" />
                        {t.verifyEmailBtn}
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">{t.fullName}</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t.mobileNumber}</label>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t.state}</label>
                    <select
                      value={stateName}
                      onChange={(e) => {
                        const s = e.target.value;
                        setStateName(s);
                        setDistrictName((INDIAN_STATES_DISTRICTS[s] || ['Central'])[0]);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    >
                      {Object.keys(INDIAN_STATES_DISTRICTS).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t.district}</label>
                    <select
                      value={districtName}
                      onChange={(e) => setDistrictName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    >
                      {districts.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t.farmVillageLabel}</label>
                    <input
                      type="text"
                      value={farmLocation}
                      onChange={(e) => setFarmLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t.totalLandAreaLabel}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={landArea}
                      onChange={(e) => setLandArea(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">{t.profilePhotoUrl}</label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-sm font-semibold"
                >
                  {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t.saveProfileBtn}
                </button>
              </form>

              <div className="lg:col-span-5 space-y-6">
                <form
                  onSubmit={handleChangePassword}
                  className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
                >
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#567257] dark:text-emerald-300" />
                    {t.changePasswordTitle}
                  </h3>
                  <input
                    type="password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t.newPassPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                  />
                  <input
                    type="password"
                    minLength={6}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder={t.confirmPassPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={changingPass}
                    className="w-full min-h-[40px] rounded-xl bg-emerald-50 dark:bg-[#2D3F31] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-semibold"
                  >
                    {changingPass ? t.updatingLabel : t.updatePasswordBtn}
                  </button>
                </form>

                <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3">
                  <h3 className="text-base font-bold">{t.sessionControlTitle}</h3>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={logoutUser}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      {t.logout}
                    </button>
                    {!confirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold"
                      >
                        <Trash2 className="w-4 h-4" />
                        {t.deleteAccountBtn}
                      </button>
                    ) : (
                      <div className="w-full p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 space-y-2.5">
                        <p className="text-xs text-red-800 dark:text-red-200 font-medium">
                          {language === 'hi'
                            ? 'क्या आप वाकई अपना KrishiAI खाता हमेशा के लिए हटाना चाहते हैं?'
                            : language === 'bn'
                            ? 'আপনি কি নিশ্চিত যে আপনি স্থায়ীভাবে আপনার KrishiAI অ্যাকাউন্ট মুছে ফেলতে চান?'
                            : 'Permanently delete your KrishiAI profile and account?'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={deletingAccount}
                            onClick={handleDeleteAccount}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60"
                          >
                            {deletingAccount && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            {language === 'hi' ? 'हाँ, हटाएं' : language === 'bn' ? 'হ্যাঁ, মুছুন' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            disabled={deletingAccount}
                            onClick={() => setConfirmingDelete(false)}
                            className="px-3 py-1.5 rounded-lg bg-[#FAFCF8] dark:bg-[#212E24] border border-emerald-900/15 dark:border-emerald-200/15 text-xs font-semibold"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {subTab === 'settings' && (
        <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-6 max-w-3xl">
          <div className="space-y-2">
            <h3 className="text-base font-bold">{t.themePrefTitle}</h3>
            <p className="text-xs text-emerald-950/65 dark:text-emerald-100/65">
              {t.themePrefDesc}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(['light', 'dark', 'system'] as ThemePreference[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setThemeMode(mode)}
                  className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    themeMode === mode
                      ? 'bg-[#718F72] text-white border-[#718F72]'
                      : 'bg-[#E9EFE6] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15'
                  }`}
                >
                  {mode === 'light' ? t.themeLight : mode === 'dark' ? t.themeDark : t.themeSystem}{' '}
                  {t.modeSuffix}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10">
            <h3 className="text-base font-bold">{t.prefLangTitle}</h3>
            <div className="flex flex-wrap gap-2">
              {[
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी (Hindi)' },
                { code: 'bn', label: 'বাংলা (Bengali)' },
              ].map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code as LanguageCode)}
                  className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    language === l.code
                      ? 'bg-[#718F72] text-white border-[#718F72]'
                      : 'bg-[#E9EFE6] dark:bg-[#1A241C] border-emerald-900/15 dark:border-emerald-200/15'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {firebaseUser && userProfile && (
            <div className="space-y-3 pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10">
              <h3 className="text-base font-bold">{t.notifPrefsTitle}</h3>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] text-sm cursor-pointer">
                <span>{t.weatherStormAlerts}</span>
                <input
                  type="checkbox"
                  checked={userProfile.weatherAlertsEnabled}
                  onChange={async (e) => {
                    await updateUserProfile(firebaseUser.uid, { weatherAlertsEnabled: e.target.checked });
                    refreshUserData(true);
                  }}
                  className="accent-[#567257]"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] text-sm cursor-pointer">
                <span>{t.mandiPriceAlerts}</span>
                <input
                  type="checkbox"
                  checked={userProfile.priceAlertsEnabled}
                  onChange={async (e) => {
                    await updateUserProfile(firebaseUser.uid, { priceAlertsEnabled: e.target.checked });
                    refreshUserData(true);
                  }}
                  className="accent-[#567257]"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {subTab === 'legal' && (
        <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-5 max-w-3xl text-sm">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#718F72]" /> {t.privacyPolicyTitle}
            </h3>
            <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-1.5 leading-relaxed">
              {t.privacyPolicyBody}
            </p>
          </div>
          <div className="pt-4 border-t border-emerald-900/10 dark:border-emerald-200/10">
            <h3 className="text-lg font-bold">{t.termsDisclaimerTitle}</h3>
            <p className="text-xs text-emerald-950/75 dark:text-emerald-100/75 mt-1.5 leading-relaxed">
              {t.termsDisclaimerBody}
            </p>
          </div>
        </div>
      )}

      {subTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#718F72]" /> {t.helpCentreTitle}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="font-semibold">{t.helpQ1}</div>
                <p className="opacity-75 mt-0.5">{t.helpA1}</p>
              </div>
              <div>
                <div className="font-semibold">{t.helpQ2}</div>
                <p className="opacity-75 mt-0.5">{t.helpA2}</p>
              </div>
              <div>
                <div className="font-semibold">{t.helpQ3}</div>
                <p className="opacity-75 mt-0.5">{t.helpA3}</p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSendSupport}
            className="lg:col-span-6 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">{t.contactSupportTitle}</h3>
            <input
              type="text"
              required
              value={supportSubject}
              onChange={(e) => setSupportSubject(e.target.value)}
              placeholder={t.supportSubjectPlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
            <textarea
              required
              rows={4}
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder={t.supportMsgPlaceholder}
              className="w-full px-3.5 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
            />
            <button
              type="submit"
              disabled={sendingSupport}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-sm font-semibold"
            >
              {sendingSupport ? t.submittingLabel : t.sendSupportTicket}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminDashboardView() {
  const { isAdmin, firebaseUser, refreshUserData, notify } = useApp();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticleRecord[]>([]);
  const [aiLogs, setAiLogs] = useState<AiUsageLogRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [healthStatus, setHealthStatus] = useState<{
    geminiConfigured: boolean;
    marketApiConfigured: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  // Article editor
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState<'tip' | 'crop_guide' | 'fertilizer_guide' | 'alert'>('tip');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artCropTag, setArtCropTag] = useState('');

  // Broadcast alert to specific user
  const [targetUserId, setTargetUserId] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [uList, aList, logs, tList, healthRes] = await Promise.all([
        adminListUsers().catch(() => []),
        adminListAllArticles().catch(() => []),
        adminListAiLogs().catch(() => []),
        adminListSupportTickets().catch(() => []),
        fetch('/api/health').then((r) => r.json()).catch(() => null),
      ]);
      setUsers(uList);
      setArticles(aList);
      setAiLogs(logs);
      setTickets(tList);
      setHealthStatus(healthRes);
      if (uList[0] && !targetUserId) setTargetUserId(uList[0].uid);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-red-300 dark:border-red-800 p-8 text-center space-y-2">
        <Shield className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-sm text-emerald-950/75 dark:text-emerald-100/75">
          Only verified KrishiAI administrators may access this panel.
        </p>
      </div>
    );
  }

  const aiChartData = [
    { feature: 'Crop ML', count: aiLogs.filter((l) => l.feature === 'crop_ml').length },
    { feature: 'Disease Vision', count: aiLogs.filter((l) => l.feature === 'disease_vision').length },
    { feature: 'Fertilizer AI', count: aiLogs.filter((l) => l.feature === 'fertilizer_ai').length },
    { feature: 'KrishiBot', count: aiLogs.filter((l) => l.feature === 'krishibot').length },
  ];

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artSummary.trim() || !artContent.trim()) return;
    await adminSaveArticle({
      title: artTitle.trim(),
      category: artCategory,
      summary: artSummary.trim(),
      content: artContent.trim(),
      cropTag: artCropTag.trim() || 'General',
      season: 'All',
      authorEmail: firebaseUser?.email || 'admin',
      published: true,
    });
    setArtTitle('');
    setArtSummary('');
    setArtContent('');
    setArtCropTag('');
    await loadAdminData();
    await refreshUserData();
    notify('success', 'Farming article published.');
  };

  const handleSendAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId || !alertTitle.trim() || !alertMsg.trim()) return;
    await createUserNotification(targetUserId, {
      title: alertTitle.trim(),
      message: alertMsg.trim(),
      category: 'system',
      dueDate: new Date().toISOString().slice(0, 10),
      isRead: false,
    });
    setAlertTitle('');
    setAlertMsg('');
    notify('success', 'Notification delivered to farmer.');
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-[#567257] dark:text-emerald-300">
          Role-Based Administration &amp; Telemetry
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">Admin Control Dashboard</h1>
      </div>

      {loading ? (
        <div className="p-8 flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-[#718F72]" />
          Loading admin analytics...
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-5">
              <div className="text-xs opacity-70">Total Registered Farmers</div>
              <div className="text-3xl font-bold tabular-nums mt-1">{users.length}</div>
            </div>
            <div className="rounded-2xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-5">
              <div className="text-xs opacity-70">Active Accounts</div>
              <div className="text-3xl font-bold tabular-nums mt-1 text-[#718F72]">
                {users.filter((u) => u.accountStatus === 'active').length}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-5">
              <div className="text-xs opacity-70">AI Calls Logged</div>
              <div className="text-3xl font-bold tabular-nums mt-1">{aiLogs.length}</div>
            </div>
            <div className="rounded-2xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-5">
              <div className="text-xs opacity-70">Market API Status</div>
              <div className="text-sm font-bold mt-2">
                {healthStatus?.marketApiConfigured ? 'AGMARKNET Connected' : 'Key Not Configured'}
              </div>
            </div>
          </div>

          {/* AI Usage Chart + User Management */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3">
              <h2 className="text-lg font-bold">AI Module Usage Analytics</h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={aiChartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                    <XAxis dataKey="feature" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="Calls" fill="#718F72" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-[#718F72]" />
                Farmer User Management
              </h2>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-emerald-900/10 dark:border-emerald-200/10 opacity-70">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Location</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10">
                    {users.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold">{u.fullName}</div>
                          <div className="opacity-65">{u.email}</div>
                        </td>
                        <td className="py-2.5 pr-3">{u.district}, {u.state}</td>
                        <td className="py-2.5 pr-3 capitalize">{u.accountStatus} · {u.role}</td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={async () => {
                              const nextStatus = u.accountStatus === 'active' ? 'suspended' : 'active';
                              await adminUpdateUser(u.uid, { accountStatus: nextStatus });
                              loadAdminData();
                              notify('success', `User ${nextStatus}.`);
                            }}
                            className="text-xs font-semibold text-[#567257] dark:text-emerald-300 hover:underline"
                          >
                            {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Content & Notification Management */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handlePublishArticle}
              className="lg:col-span-6 rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3"
            >
              <h2 className="text-lg font-bold">Publish Farming Article / Crop Guide</h2>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value as typeof artCategory)}
                  className="px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                >
                  <option value="tip">Farming Tip</option>
                  <option value="crop_guide">Crop Information</option>
                  <option value="fertilizer_guide">Fertilizer Guide</option>
                  <option value="alert">Advisory Alert</option>
                </select>
                <input
                  type="text"
                  value={artCropTag}
                  onChange={(e) => setArtCropTag(e.target.value)}
                  placeholder="Crop tag (e.g. Paddy)"
                  className="px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                />
              </div>
              <input
                type="text"
                required
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Article title"
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
              <input
                type="text"
                required
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="One-line summary shown on dashboard"
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
              <textarea
                required
                rows={3}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Detailed farming guidance..."
                className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs font-semibold"
              >
                Publish Article
              </button>

              {articles.length > 0 && (
                <div className="pt-3 border-t border-emerald-900/10 dark:border-emerald-200/10 space-y-2 max-h-40 overflow-y-auto">
                  {articles.map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium truncate pr-2">{a.title}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteArticle(a.id);
                          loadAdminData();
                          refreshUserData();
                        }}
                        className="text-red-600 hover:underline shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={handleSendAlert}
                className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3"
              >
                <h2 className="text-lg font-bold">Send Notification to Farmer</h2>
                <select
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                >
                  {users.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.fullName} ({u.email || u.uid})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  placeholder="Alert title"
                  className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                />
                <input
                  type="text"
                  required
                  value={alertMsg}
                  onChange={(e) => setAlertMsg(e.target.value)}
                  placeholder="Alert message"
                  className="w-full px-3 py-2 rounded-xl bg-[#E9EFE6] dark:bg-[#1A241C] border border-emerald-900/15 dark:border-emerald-200/15 text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#718F72] hover:bg-[#5D7A5E] text-white text-xs font-semibold"
                >
                  Send Alert
                </button>
              </form>

              <div className="rounded-3xl bg-[#FAFCF8] dark:bg-[#253429] border border-emerald-900/12 dark:border-emerald-200/15 p-6 space-y-3">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#718F72]" />
                  Support Tickets ({tickets.length})
                </h3>
                {tickets.length === 0 ? (
                  <p className="text-xs opacity-70">No open support tickets.</p>
                ) : (
                  <div className="divide-y divide-emerald-900/10 dark:divide-emerald-200/10 text-xs max-h-48 overflow-y-auto">
                    {tickets.map((tkt) => (
                      <div key={tkt.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold">{tkt.subject}</div>
                          <div className="opacity-70">{tkt.userEmail} · {tkt.message}</div>
                        </div>
                        {tkt.status === 'open' ? (
                          <button
                            onClick={async () => {
                              await adminResolveSupportTicket(tkt.id);
                              loadAdminData();
                              notify('success', 'Ticket marked resolved.');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-[#2D3F31] font-semibold shrink-0"
                          >
                            Resolve
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#718F72] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
