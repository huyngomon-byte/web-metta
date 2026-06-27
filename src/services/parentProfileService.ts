import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import type { Lead } from '@/types/crm';

export interface ParentProfile {
  id: string;
  phone: string;
  parentName: string;
  email?: string;
  occupation?: string;
  workplace?: string;
  incomeRange?: string;
  knownFrom?: string;
  numberOfChildren?: string;
  address?: string;
  preferredContactChannel?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ParentProfilePageOptions = {
  page?: number;
  pageSize?: number;
  query?: string;
  incomeRange?: string;
  knownFrom?: string;
};

export type ParentProfilePageResult = {
  profiles: ParentProfile[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

const COL_PARENT_PROFILES = 'parentProfiles';
const USE_FIREBASE = isFirebaseConfigured && !!db;
let cachedProfiles: ParentProfile[] = [];

function now() {
  return new Date().toISOString();
}

function isSampleEmail(email?: string) {
  const value = String(email || '').toLowerCase();
  return value.includes('@metta.test') || value.includes('@example.com');
}

function isSampleLeadId(id?: string) {
  const value = String(id || '');
  return value.startsWith('lead-demo-stage-')
    || value.startsWith('lead-demo-priority-')
    || /^lead-[1-5]$/.test(value)
    || /^lead-x\d+$/.test(value);
}

function isSampleParentProfile(profile: Partial<ParentProfile>) {
  const text = [
    profile.id,
    profile.email,
    profile.notes,
    profile.knownFrom,
  ].map((value) => String(value || '').toLowerCase()).join(' ');
  return isSampleEmail(profile.email)
    || text.includes('metta.test')
    || text.includes('demo.stage')
    || text.includes('demo parent')
    || text.includes('demo lead');
}

function isSampleLead(lead: Partial<Lead>) {
  const text = [
    lead.initialNote,
    lead.dealNote,
    lead.lostNote,
  ].map((value) => String(value || '').toLowerCase()).join(' ');
  return isSampleLeadId(lead.id)
    || isSampleEmail(lead.email)
    || text.includes('demo lead');
}

export function normalizeParentPhone(value?: string) {
  return String(value || '').replace(/\D/g, '').replace(/^84/, '0');
}

function profileId(phone: string) {
  return `parent-${normalizeParentPhone(phone) || Date.now()}`;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => stripUndefined(item)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, stripUndefined(item)]),
    ) as T;
  }
  return value;
}

function normalizeProfile(profile: Partial<ParentProfile>): ParentProfile {
  const timestamp = now();
  const phone = normalizeParentPhone(profile.phone);
  return {
    id: profile.id || profileId(phone),
    phone,
    parentName: profile.parentName || '',
    email: profile.email || '',
    occupation: profile.occupation || '',
    workplace: profile.workplace || '',
    incomeRange: profile.incomeRange || '',
    knownFrom: profile.knownFrom || '',
    numberOfChildren: profile.numberOfChildren || '',
    address: profile.address || '',
    preferredContactChannel: profile.preferredContactChannel || '',
    notes: profile.notes || '',
    createdAt: profile.createdAt || timestamp,
    updatedAt: profile.updatedAt || timestamp,
  };
}

function mergeProfileFields(a: ParentProfile, b: ParentProfile): ParentProfile {
  const aTime = new Date(a.updatedAt || a.createdAt).getTime() || 0;
  const bTime = new Date(b.updatedAt || b.createdAt).getTime() || 0;
  const newer = bTime > aTime ? b : a;
  const older = newer === a ? b : a;
  return {
    ...older,
    ...newer,
    id: newer.id || older.id,
    phone: normalizeParentPhone(newer.phone || older.phone),
    parentName: newer.parentName || older.parentName || '',
    email: newer.email || older.email || '',
    occupation: newer.occupation || older.occupation || '',
    workplace: newer.workplace || older.workplace || '',
    incomeRange: newer.incomeRange || older.incomeRange || '',
    knownFrom: newer.knownFrom || older.knownFrom || '',
    numberOfChildren: newer.numberOfChildren || older.numberOfChildren || '',
    address: newer.address || older.address || '',
    preferredContactChannel: newer.preferredContactChannel || older.preferredContactChannel || '',
    notes: newer.notes || older.notes || '',
    createdAt: [a.createdAt, b.createdAt].filter(Boolean).sort()[0] || newer.createdAt,
    updatedAt: [a.updatedAt, b.updatedAt].filter(Boolean).sort().pop() || newer.updatedAt,
  };
}

function mergeProfiles(items: ParentProfile[]) {
  const map = new Map<string, ParentProfile>();
  items
    .map(normalizeProfile)
    .filter((item) => normalizeParentPhone(item.phone))
    .filter((item) => !isSampleParentProfile(item))
    .forEach((item) => {
      const key = normalizeParentPhone(item.phone) || item.id;
      const existing = map.get(key);
      map.set(key, existing ? mergeProfileFields(existing, item) : item);
    });
  return Array.from(map.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function dispatchUpdate() {
  window.dispatchEvent(new Event('metta-parent-profiles-updated'));
}

function readLocalProfiles(): ParentProfile[] {
  return cachedProfiles;
}

function writeLocalProfiles(items: ParentProfile[], notify = true) {
  cachedProfiles = mergeProfiles(items).slice(0, 1000);
  if (notify) dispatchUpdate();
}

async function parentProfilesApi<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  body?: unknown,
  params?: URLSearchParams,
): Promise<T | null> {
  const token = await auth?.currentUser?.getIdToken().catch(() => '');
  if (!token) throw new Error('Missing auth token for parent profile sync.');
  const queryString = params?.toString();
  const response = await fetch(`/api/parent-profiles${queryString ? `?${queryString}` : ''}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(payload.error || 'Parent profile sync failed.');
  }
  return response.json().catch(() => ({})) as Promise<T>;
}

async function writeFirestoreProfile(profile: ParentProfile) {
  if (!USE_FIREBASE) return;
  await setDoc(doc(db!, COL_PARENT_PROFILES, profile.id), stripUndefined(profile), { merge: true });
}

async function deleteFirestoreProfile(id: string) {
  if (!USE_FIREBASE) return;
  await deleteDoc(doc(db!, COL_PARENT_PROFILES, id));
}

async function readFirestoreProfiles() {
  if (!USE_FIREBASE) return [];
  const snap = await getDocs(query(collection(db!, COL_PARENT_PROFILES), orderBy('updatedAt', 'desc')));
  const profiles = snap.docs.map((item) => normalizeProfile({ ...item.data(), id: item.id }));
  const sampleProfiles = profiles.filter(isSampleParentProfile);
  if (sampleProfiles.length) {
    await Promise.all(sampleProfiles.map((item) => deleteFirestoreProfile(item.id).catch(() => {})));
  }
  return mergeProfiles(profiles.filter((item) => !isSampleParentProfile(item)));
}

async function readRemoteProfiles() {
  const apiPayload = await parentProfilesApi<{ profiles?: ParentProfile[] }>('GET').catch((error) => {
    console.warn('[ParentProfiles] API read failed, trying Firestore:', error);
    return null;
  });
  if (apiPayload?.profiles) return mergeProfiles(apiPayload.profiles);
  return readFirestoreProfiles();
}

async function writeRemoteProfile(profile: ParentProfile) {
  const apiPayload = await parentProfilesApi<{ profile?: ParentProfile; skipped?: boolean }>('POST', profile).catch((error) => {
    console.warn('[ParentProfiles] API save failed, trying Firestore:', error);
    return null;
  });
  if (apiPayload) return;
  await writeFirestoreProfile(profile);
}

async function deleteRemoteProfile(id: string) {
  const apiPayload = await parentProfilesApi<{ ok?: boolean }>('DELETE', { id }).catch((error) => {
    console.warn('[ParentProfiles] API delete failed, trying Firestore:', error);
    return null;
  });
  if (apiPayload) return;
  await deleteFirestoreProfile(id);
}

async function syncProfilesToRemote(profiles: ParentProfile[]) {
  const apiPayload = await parentProfilesApi<{ profiles?: ParentProfile[] }>('PUT', { profiles }).catch((error) => {
    console.warn('[ParentProfiles] API bulk sync failed, trying Firestore:', error);
    return null;
  });
  if (apiPayload) return;
  if (!USE_FIREBASE) return;
  await Promise.all(profiles.map((profile) => writeFirestoreProfile(profile).catch((error) => {
    console.warn('[ParentProfiles] Firestore write failed:', error);
  })));
}

function localProfilesPage(options: ParentProfilePageOptions = {}): ParentProfilePageResult {
  const pageSize = Math.max(1, Math.min(100, Math.round(options.pageSize || 20)));
  const requestedPage = Math.max(1, Math.round(options.page || 1));
  const keyword = String(options.query || '').trim().toLowerCase();
  const profiles = readLocalProfiles().filter((profile) => {
    const haystack = [
      profile.parentName,
      profile.phone,
      profile.email,
      profile.occupation,
      profile.workplace,
      profile.incomeRange,
      profile.knownFrom,
      profile.numberOfChildren,
      profile.address,
      profile.notes,
    ].join(' ').toLowerCase();
    if (keyword && !haystack.includes(keyword)) return false;
    if (options.incomeRange && profile.incomeRange !== options.incomeRange) return false;
    if (options.knownFrom && profile.knownFrom !== options.knownFrom) return false;
    return true;
  });
  const total = profiles.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  return {
    profiles: profiles.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    total,
    totalPages,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
  };
}

export const parentProfileService = {
  getProfilesPage: async (options: ParentProfilePageOptions = {}): Promise<ParentProfilePageResult> => {
    if (!USE_FIREBASE) return localProfilesPage(options);
    const pageSize = Math.max(1, Math.min(100, Math.round(options.pageSize || 20)));
    const requestedPage = Math.max(1, Math.round(options.page || 1));
    const params = new URLSearchParams({
      page: String(requestedPage),
      pageSize: String(pageSize),
    });
    if (options.query) params.set('q', options.query);
    if (options.incomeRange) params.set('incomeRange', options.incomeRange);
    if (options.knownFrom) params.set('knownFrom', options.knownFrom);
    const payload = await parentProfilesApi<Partial<ParentProfilePageResult> & { error?: string }>('GET', undefined, params);
    if (!payload || !Array.isArray(payload.profiles)) throw new Error('Không tải được trang hồ sơ phụ huynh.');
    const profiles = payload.profiles.map((profile) => ({ ...normalizeProfile(profile), ...profile }));
    const result = {
      profiles,
      page: Number(payload.page || requestedPage),
      pageSize: Number(payload.pageSize || pageSize),
      total: Number(payload.total || 0),
      totalPages: Number(payload.totalPages || 1),
      hasPrevious: Boolean(payload.hasPrevious),
      hasNext: Boolean(payload.hasNext),
    };
    writeLocalProfiles(profiles, false);
    return result;
  },

  getProfiles: async () => {
    if (!USE_FIREBASE) return readLocalProfiles();
    const profiles = await readRemoteProfiles();
    writeLocalProfiles(profiles, false);
    return profiles;
  },

  saveProfile: async (profile: Partial<ParentProfile>) => {
    const timestamp = now();
    const phone = normalizeParentPhone(profile.phone);
    if (!phone) throw new Error('Parent phone is required.');
    const profiles = await parentProfileService.getProfiles();
    const existing = profiles.find((item) => normalizeParentPhone(item.phone) === phone || item.id === profile.id);
    const saved = normalizeProfile({
      ...existing,
      ...profile,
      id: existing?.id || profile.id || profileId(phone),
      phone,
      createdAt: existing?.createdAt || profile.createdAt || timestamp,
      updatedAt: timestamp,
    });
    await writeRemoteProfile(saved);
    const nextProfiles = mergeProfiles([saved, ...profiles.filter((item) => item.id !== saved.id && normalizeParentPhone(item.phone) !== phone)]);
    writeLocalProfiles(nextProfiles);
    return saved;
  },

  deleteProfile: async (id: string) => {
    const profiles = await parentProfileService.getProfiles();
    await deleteRemoteProfile(id);
    writeLocalProfiles(profiles.filter((item) => item.id !== id));
    return true;
  },

  seedFromLeads: async (leads: Lead[]) => {
    const profiles = await parentProfileService.getProfiles();
    const known = new Set(profiles.map((item) => normalizeParentPhone(item.phone)));
    const generated = leads
      .filter((lead) => !isSampleLead(lead) && normalizeParentPhone(lead.phone) && !known.has(normalizeParentPhone(lead.phone)))
      .map((lead) => normalizeProfile({
        id: profileId(lead.phone),
        phone: normalizeParentPhone(lead.phone),
        parentName: lead.parentName || lead.fullName || '',
        email: lead.email || '',
        occupation: '',
        workplace: '',
        incomeRange: '',
        knownFrom: lead.source || '',
        numberOfChildren: '',
        address: '',
        preferredContactChannel: 'Phone/Zalo',
        notes: '',
        createdAt: lead.createdAt || now(),
        updatedAt: lead.updatedAt || now(),
      }));
    if (!generated.length) return profiles;
    const nextProfiles = mergeProfiles([...profiles, ...generated]);
    await syncProfilesToRemote(generated);
    writeLocalProfiles(nextProfiles);
    return nextProfiles;
  },
};
