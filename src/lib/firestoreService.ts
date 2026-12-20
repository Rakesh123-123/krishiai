import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type { LanguageCode } from './i18n';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  mobile: string;
  state: string;
  district: string;
  farmLocation: string;
  landArea: number;
  preferredLanguage: LanguageCode;
  themePreference: ThemePreference;
  photoUrl: string;
  role: 'farmer' | 'admin';
  accountStatus: 'active' | 'suspended';
  notificationsEnabled: boolean;
  weatherAlertsEnabled: boolean;
  priceAlertsEnabled: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FarmPlot {
  id: string;
  ownerId: string;
  farmName: string;
  landArea: number;
  areaUnit: 'acres' | 'hectares' | 'bigha';
  soilType: string;
  currentCrops: string;
  sowingDate: string;
  harvestDate: string;
  state: string;
  district: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CropRecItem {
  cropName: string;
  suitabilityScore: number;
  soilCompatibility: string;
  durationDays: string;
  sowingPeriod: string;
  waterNeed: string;
  expectedYieldRange: string;
  estimatedExpensesInr: string;
  estimatedProfitInr: string;
  growingGuide: string;
  mlReason: string;
}

export interface CropRecommendationRecord {
  id: string;
  ownerId: string;
  soilType: string;
  soilPh: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  state: string;
  district: string;
  season: string;
  landArea: number;
  topCrop: string;
  suitabilityScore: number;
  summary: string;
  recommendedCrops: CropRecItem[];
  isFavorite: boolean;
  createdAt?: Timestamp;
}

export interface DiseaseScanRecord {
  id: string;
  ownerId: string;
  cropType: string;
  status: 'healthy' | 'infected' | 'unclear';
  diseaseName: string;
  confidence: number;
  severity: string;
  symptoms: string[];
  causes: string[];
  organicTreatments: string[];
  chemicalTreatments: string[];
  prevention: string[];
  careInstructions: string;
  createdAt?: Timestamp;
}

export interface FertilizerPlanRecord {
  id: string;
  ownerId: string;
  crop: string;
  soilType: string;
  landArea: number;
  soilPh: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  growthStage: string;
  ureaKg: number;
  dapKg: number;
  mopKg: number;
  estimatedCostInr: number;
  organicOptions: string[];
  scheduleNotes: string;
  safetyNotes: string;
  createdAt?: Timestamp;
}

export interface ProfitCalculationRecord {
  id: string;
  ownerId: string;
  cropName: string;
  landArea: number;
  seedsExpense: number;
  fertilizerExpense: number;
  labourExpense: number;
  irrigationExpense: number;
  otherExpense: number;
  estimatedProduction: number;
  sellingPrice: number;
  totalInvestment: number;
  estimatedRevenue: number;
  netProfit: number;
  createdAt?: Timestamp;
}

export interface UserNotificationRecord {
  id: string;
  ownerId: string;
  title: string;
  message: string;
  category: 'weather' | 'irrigation' | 'fertilizer' | 'harvest' | 'market' | 'system';
  dueDate: string;
  isRead: boolean;
  createdAt?: Timestamp;
}

export interface ChatMessageRecord {
  id: string;
  ownerId: string;
  role: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
  createdAt?: Timestamp;
}

export interface MarketFavoriteRecord {
  id: string;
  ownerId: string;
  kind: 'crop' | 'market';
  name: string;
  state: string;
  district: string;
  targetPrice: number;
  createdAt?: Timestamp;
}

export interface KnowledgeArticleRecord {
  id: string;
  title: string;
  category: 'tip' | 'crop_guide' | 'fertilizer_guide' | 'alert';
  summary: string;
  content: string;
  cropTag: string;
  season: string;
  authorEmail: string;
  published: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SupportTicketRecord {
  id: string;
  ownerId: string;
  userEmail: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt?: Timestamp;
}

export interface AiUsageLogRecord {
  id: string;
  ownerId: string;
  feature: 'crop_ml' | 'disease_vision' | 'fertilizer_ai' | 'krishibot';
  createdAt?: Timestamp;
}

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

const clip = (val: string | undefined, max: number) => (val || '').slice(0, max);

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function checkIsAdmin(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (emailVerified && email === ADMIN_BOOTSTRAP_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

const normalizeLang = (lang: unknown): LanguageCode =>
  lang === 'hi' || lang === 'bn' ? lang : 'en';

const normalizeTheme = (theme: unknown): ThemePreference =>
  theme === 'light' || theme === 'dark' ? theme : 'system';

export async function createOrSyncUserProfile(params: {
  uid: string;
  fullName: string;
  email: string;
  mobile?: string;
  state?: string;
  district?: string;
  farmLocation?: string;
  landArea?: number;
  preferredLanguage?: LanguageCode;
  themePreference?: ThemePreference;
  photoUrl?: string;
  emailVerified?: boolean;
}): Promise<UserProfile> {
  const path = `users/${params.uid}`;
  try {
    const existing = await getDoc(doc(db, 'users', params.uid));
    if (existing.exists()) {
      return existing.data() as UserProfile;
    }

    const isBootstrapAdmin = Boolean(params.emailVerified && params.email === ADMIN_BOOTSTRAP_EMAIL);
    const payload = {
      uid: params.uid,
      fullName: clip(params.fullName || 'Farmer', 100) || 'Farmer',
      email: clip(params.email, 150),
      mobile: clip(params.mobile, 20),
      state: clip(params.state, 80),
      district: clip(params.district, 80),
      farmLocation: clip(params.farmLocation, 120),
      landArea: Math.max(0, Math.min(100000, Number(params.landArea) || 0)),
      preferredLanguage: normalizeLang(params.preferredLanguage),
      themePreference: normalizeTheme(params.themePreference),
      photoUrl: clip(params.photoUrl, 500),
      role: isBootstrapAdmin ? ('admin' as const) : ('farmer' as const),
      accountStatus: 'active' as const,
      notificationsEnabled: true,
      weatherAlertsEnabled: true,
      priceAlertsEnabled: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', params.uid), payload);
    const created = await getDoc(doc(db, 'users', params.uid));
    return created.data() as UserProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      | 'fullName'
      | 'email'
      | 'mobile'
      | 'state'
      | 'district'
      | 'farmLocation'
      | 'landArea'
      | 'preferredLanguage'
      | 'themePreference'
      | 'photoUrl'
      | 'notificationsEnabled'
      | 'weatherAlertsEnabled'
      | 'priceAlertsEnabled'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.fullName !== undefined) clean.fullName = clip(updates.fullName, 100) || 'Farmer';
    if (updates.email !== undefined) clean.email = clip(updates.email, 150);
    if (updates.mobile !== undefined) clean.mobile = clip(updates.mobile, 20);
    if (updates.state !== undefined) clean.state = clip(updates.state, 80);
    if (updates.district !== undefined) clean.district = clip(updates.district, 80);
    if (updates.farmLocation !== undefined) clean.farmLocation = clip(updates.farmLocation, 120);
    if (updates.landArea !== undefined) clean.landArea = Math.max(0, Math.min(100000, Number(updates.landArea) || 0));
    if (updates.preferredLanguage !== undefined) clean.preferredLanguage = normalizeLang(updates.preferredLanguage);
    if (updates.themePreference !== undefined) clean.themePreference = normalizeTheme(updates.themePreference);
    if (updates.photoUrl !== undefined) clean.photoUrl = clip(updates.photoUrl, 500);
    if (updates.notificationsEnabled !== undefined) clean.notificationsEnabled = Boolean(updates.notificationsEnabled);
    if (updates.weatherAlertsEnabled !== undefined) clean.weatherAlertsEnabled = Boolean(updates.weatherAlertsEnabled);
    if (updates.priceAlertsEnabled !== undefined) clean.priceAlertsEnabled = Boolean(updates.priceAlertsEnabled);

    await updateDoc(doc(db, 'users', uid), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteUserProfileDoc(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Generic owner-scoped subcollection list helper (always includes where('ownerId', '==', uid) and limit)
async function listUserSubcollection<T extends { createdAt?: Timestamp }>(
  uid: string,
  subcol: string,
  maxItems = 40
): Promise<T[]> {
  const path = `users/${uid}/${subcol}`;
  try {
    const q = query(
      collection(db, 'users', uid, subcol),
      where('ownerId', '==', uid),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as T)
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export const listFarms = (uid: string) => listUserSubcollection<FarmPlot>(uid, 'farms', 30);
export const listCropRecommendations = (uid: string) =>
  listUserSubcollection<CropRecommendationRecord>(uid, 'cropRecommendations', 30);
export const listDiseaseScans = (uid: string) =>
  listUserSubcollection<DiseaseScanRecord>(uid, 'diseaseScans', 30);
export const listFertilizerPlans = (uid: string) =>
  listUserSubcollection<FertilizerPlanRecord>(uid, 'fertilizerPlans', 30);
export const listProfitCalculations = (uid: string) =>
  listUserSubcollection<ProfitCalculationRecord>(uid, 'profitCalculations', 30);
export const listNotifications = (uid: string) =>
  listUserSubcollection<UserNotificationRecord>(uid, 'notifications', 40);
export const listMarketFavorites = (uid: string) =>
  listUserSubcollection<MarketFavoriteRecord>(uid, 'marketFavorites', 40);

export async function listChatMessages(uid: string): Promise<ChatMessageRecord[]> {
  const items = await listUserSubcollection<ChatMessageRecord>(uid, 'chatMessages', 50);
  return items.reverse();
}

export async function saveFarmPlot(
  uid: string,
  farm: Omit<FarmPlot, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeId('farm');
  const path = `users/${uid}/farms/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'farms', id), {
        farmName: clip(farm.farmName, 100),
        landArea: Math.max(0.01, Number(farm.landArea) || 1),
        areaUnit: farm.areaUnit,
        soilType: clip(farm.soilType, 60),
        currentCrops: clip(farm.currentCrops, 200),
        sowingDate: clip(farm.sowingDate, 30),
        harvestDate: clip(farm.harvestDate, 30),
        state: clip(farm.state, 80),
        district: clip(farm.district, 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'farms', id), {
        id,
        ownerId: uid,
        farmName: clip(farm.farmName, 100),
        landArea: Math.max(0.01, Number(farm.landArea) || 1),
        areaUnit: farm.areaUnit,
        soilType: clip(farm.soilType, 60),
        currentCrops: clip(farm.currentCrops, 200),
        sowingDate: clip(farm.sowingDate, 30),
        harvestDate: clip(farm.harvestDate, 30),
        state: clip(farm.state, 80),
        district: clip(farm.district, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserSubdoc(uid: string, subcol: string, id: string): Promise<void> {
  const path = `users/${uid}/${subcol}/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, subcol, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCropRecommendation(
  uid: string,
  rec: Omit<CropRecommendationRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('rec');
  const path = `users/${uid}/cropRecommendations/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'cropRecommendations', id), {
      id,
      ownerId: uid,
      soilType: clip(rec.soilType, 60),
      soilPh: Number(rec.soilPh) || 6.5,
      nitrogen: Number(rec.nitrogen) || 0,
      phosphorus: Number(rec.phosphorus) || 0,
      potassium: Number(rec.potassium) || 0,
      temperature: Number(rec.temperature) || 25,
      humidity: Number(rec.humidity) || 60,
      rainfall: Number(rec.rainfall) || 80,
      state: clip(rec.state, 80),
      district: clip(rec.district, 80),
      season: clip(rec.season, 40),
      landArea: Number(rec.landArea) || 1,
      topCrop: clip(rec.topCrop, 80),
      suitabilityScore: Math.max(0, Math.min(100, Number(rec.suitabilityScore) || 0)),
      summary: clip(rec.summary, 2000),
      recommendedCrops: (rec.recommendedCrops || []).slice(0, 5),
      isFavorite: Boolean(rec.isFavorite),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleCropRecFavorite(uid: string, id: string, isFavorite: boolean): Promise<void> {
  const path = `users/${uid}/cropRecommendations/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'cropRecommendations', id), { isFavorite });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveDiseaseScan(
  uid: string,
  scan: Omit<DiseaseScanRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('scan');
  const path = `users/${uid}/diseaseScans/${id}`;
  const clipArr = (arr: string[]) => (arr || []).slice(0, 10).map((s) => clip(s, 400));
  try {
    await setDoc(doc(db, 'users', uid, 'diseaseScans', id), {
      id,
      ownerId: uid,
      cropType: clip(scan.cropType, 80),
      status: scan.status,
      diseaseName: clip(scan.diseaseName, 120) || 'Unknown',
      confidence: Math.max(0, Math.min(100, Number(scan.confidence) || 0)),
      severity: clip(scan.severity, 40),
      symptoms: clipArr(scan.symptoms),
      causes: clipArr(scan.causes),
      organicTreatments: clipArr(scan.organicTreatments),
      chemicalTreatments: clipArr(scan.chemicalTreatments),
      prevention: clipArr(scan.prevention),
      careInstructions: clip(scan.careInstructions, 1500),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveFertilizerPlan(
  uid: string,
  plan: Omit<FertilizerPlanRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('fert');
  const path = `users/${uid}/fertilizerPlans/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'fertilizerPlans', id), {
      id,
      ownerId: uid,
      crop: clip(plan.crop, 80),
      soilType: clip(plan.soilType, 60),
      landArea: Math.max(0.01, Number(plan.landArea) || 1),
      soilPh: Number(plan.soilPh) || 6.5,
      nitrogen: Number(plan.nitrogen) || 0,
      phosphorus: Number(plan.phosphorus) || 0,
      potassium: Number(plan.potassium) || 0,
      growthStage: clip(plan.growthStage, 60),
      ureaKg: Math.max(0, Number(plan.ureaKg) || 0),
      dapKg: Math.max(0, Number(plan.dapKg) || 0),
      mopKg: Math.max(0, Number(plan.mopKg) || 0),
      estimatedCostInr: Math.max(0, Number(plan.estimatedCostInr) || 0),
      organicOptions: (plan.organicOptions || []).slice(0, 10).map((s) => clip(s, 400)),
      scheduleNotes: clip(plan.scheduleNotes, 2000),
      safetyNotes: clip(plan.safetyNotes, 1000),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveProfitCalculation(
  uid: string,
  calc: Omit<ProfitCalculationRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('calc');
  const path = `users/${uid}/profitCalculations/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'profitCalculations', id), {
      id,
      ownerId: uid,
      cropName: clip(calc.cropName, 80),
      landArea: Number(calc.landArea) || 1,
      seedsExpense: Number(calc.seedsExpense) || 0,
      fertilizerExpense: Number(calc.fertilizerExpense) || 0,
      labourExpense: Number(calc.labourExpense) || 0,
      irrigationExpense: Number(calc.irrigationExpense) || 0,
      otherExpense: Number(calc.otherExpense) || 0,
      estimatedProduction: Number(calc.estimatedProduction) || 0,
      sellingPrice: Number(calc.sellingPrice) || 0,
      totalInvestment: Number(calc.totalInvestment) || 0,
      estimatedRevenue: Number(calc.estimatedRevenue) || 0,
      netProfit: Number(calc.netProfit) || 0,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function createUserNotification(
  uid: string,
  notif: Omit<UserNotificationRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('notif');
  const path = `users/${uid}/notifications/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notifications', id), {
      id,
      ownerId: uid,
      title: clip(notif.title, 140),
      message: clip(notif.message, 500),
      category: notif.category,
      dueDate: clip(notif.dueDate, 30),
      isRead: Boolean(notif.isRead),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markNotificationRead(uid: string, id: string, isRead: boolean): Promise<void> {
  const path = `users/${uid}/notifications/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', id), { isRead });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveChatMessage(
  uid: string,
  msg: Omit<ChatMessageRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('msg');
  const path = `users/${uid}/chatMessages/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'chatMessages', id), {
      id,
      ownerId: uid,
      role: msg.role,
      text: clip(msg.text, 4000) || '...',
      language: msg.language,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveMarketFavorite(
  uid: string,
  fav: Omit<MarketFavoriteRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const id = makeId('fav');
  const path = `users/${uid}/marketFavorites/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'marketFavorites', id), {
      id,
      ownerId: uid,
      kind: fav.kind,
      name: clip(fav.name, 120),
      state: clip(fav.state, 80),
      district: clip(fav.district, 80),
      targetPrice: Number(fav.targetPrice) || 0,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function logAiUsage(uid: string, feature: AiUsageLogRecord['feature']): Promise<void> {
  const id = makeId('ai');
  const path = `aiUsageLogs/${id}`;
  try {
    await setDoc(doc(db, 'aiUsageLogs', id), {
      id,
      ownerId: uid,
      feature,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-blocking usage log; still report cleanly in console
    console.warn('AI usage log skipped:', err, path);
  }
}

export async function listPublishedArticles(): Promise<KnowledgeArticleRecord[]> {
  const path = 'knowledgeArticles';
  try {
    const q = query(
      collection(db, 'knowledgeArticles'),
      where('published', '==', true),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as KnowledgeArticleRecord)
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitSupportTicket(
  uid: string,
  userEmail: string,
  subject: string,
  message: string
): Promise<string> {
  const id = makeId('tkt');
  const path = `supportTickets/${id}`;
  try {
    await setDoc(doc(db, 'supportTickets', id), {
      id,
      ownerId: uid,
      userEmail: clip(userEmail, 150),
      subject: clip(subject, 160),
      message: clip(message, 2000),
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// Admin operations
export async function adminListUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminUpdateUser(
  targetUid: string,
  updates: Partial<Pick<UserProfile, 'role' | 'accountStatus'>>
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminListAllArticles(): Promise<KnowledgeArticleRecord[]> {
  const path = 'knowledgeArticles';
  try {
    const q = query(collection(db, 'knowledgeArticles'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as KnowledgeArticleRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveArticle(
  article: Omit<KnowledgeArticleRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeId('art');
  const path = `knowledgeArticles/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'knowledgeArticles', id), {
        title: clip(article.title, 160),
        category: article.category,
        summary: clip(article.summary, 600),
        content: clip(article.content, 4000),
        cropTag: clip(article.cropTag, 60),
        season: clip(article.season, 40),
        published: Boolean(article.published),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'knowledgeArticles', id), {
        id,
        title: clip(article.title, 160),
        category: article.category,
        summary: clip(article.summary, 600),
        content: clip(article.content, 4000),
        cropTag: clip(article.cropTag, 60),
        season: clip(article.season, 40),
        authorEmail: clip(article.authorEmail, 150),
        published: Boolean(article.published),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adminDeleteArticle(id: string): Promise<void> {
  const path = `knowledgeArticles/${id}`;
  try {
    await deleteDoc(doc(db, 'knowledgeArticles', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function adminListAiLogs(): Promise<AiUsageLogRecord[]> {
  const path = 'aiUsageLogs';
  try {
    const q = query(collection(db, 'aiUsageLogs'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AiUsageLogRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminListSupportTickets(): Promise<SupportTicketRecord[]> {
  const path = 'supportTickets';
  try {
    const q = query(collection(db, 'supportTickets'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SupportTicketRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminResolveSupportTicket(id: string): Promise<void> {
  const path = `supportTickets/${id}`;
  try {
    await updateDoc(doc(db, 'supportTickets', id), { status: 'resolved' });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
