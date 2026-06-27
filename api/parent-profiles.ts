import { adminAuth, adminDb } from './_firebaseAdmin.js';

type VercelRequest = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: any;
  headers?: Record<string, string | string[] | undefined>;
};

type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

type ParentProfile = {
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
};

const COL = 'parentProfiles';
const PAGE_SIZE_DEFAULT = 20;

function queryValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function cleanQueryValue(value?: string | string[]) {
  return String(queryValue(value) || '').trim();
}

function positiveInteger(value: unknown, fallback: number, max: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.min(max, Math.round(parsed)));
}

function bearer(req: VercelRequest) {
  const raw = req.headers?.authorization;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.startsWith('Bearer ') ? value.slice(7) : '';
}

async function requireLeadManager(req: VercelRequest) {
  const token = bearer(req);
  if (!token) throw new Error('Missing auth token');
  const decoded = await adminAuth().verifyIdToken(token);
  const snap = await adminDb().collection('users').doc(decoded.uid).get();
  const role = snap.exists ? snap.data()?.role : decoded.role;
  const active = snap.exists ? snap.data()?.active !== false : true;
  if (!active || !['admin', 'manager'].includes(String(role || ''))) throw new Error('Only admin or manager can manage parent profiles');
  return decoded;
}

function normalizeParentPhone(value?: string) {
  return String(value || '').replace(/\D/g, '').replace(/^84/, '0');
}

function unique(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function profileId(phone: string) {
  return `parent-${normalizeParentPhone(phone) || Date.now()}`;
}

function isSampleEmail(email?: string) {
  const value = String(email || '').toLowerCase();
  return value.includes('@metta.test') || value.includes('@example.com');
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

function normalizeProfile(input: Partial<ParentProfile>): ParentProfile {
  const timestamp = new Date().toISOString();
  const phone = normalizeParentPhone(input.phone);
  return {
    id: input.id || profileId(phone),
    phone,
    parentName: String(input.parentName || '').trim(),
    email: String(input.email || '').trim(),
    occupation: String(input.occupation || '').trim(),
    workplace: String(input.workplace || '').trim(),
    incomeRange: String(input.incomeRange || '').trim(),
    knownFrom: String(input.knownFrom || '').trim(),
    numberOfChildren: String(input.numberOfChildren || '').trim(),
    address: String(input.address || '').trim(),
    preferredContactChannel: String(input.preferredContactChannel || '').trim(),
    notes: String(input.notes || '').trim(),
    createdAt: input.createdAt || timestamp,
    updatedAt: input.updatedAt || timestamp,
  };
}

async function cleanSampleProfiles() {
  const db = adminDb();
  const snap = await db.collection(COL).get();
  const sampleDocs = snap.docs.filter((docSnap) => isSampleParentProfile({ id: docSnap.id, ...docSnap.data() }));
  if (!sampleDocs.length) return 0;
  const batch = db.batch();
  sampleDocs.forEach((docSnap) => batch.delete(docSnap.ref));
  await batch.commit();
  return sampleDocs.length;
}

function leadSummaryFromDocs(docs: FirebaseFirestore.QueryDocumentSnapshot[]) {
  const map = new Map<string, {
    leadIds: string[];
    leadCount: number;
    children: string[];
    courses: string[];
    sources: string[];
    centers: string[];
  }>();

  docs.forEach((docSnap) => {
    const data = docSnap.data() || {};
    const phone = normalizeParentPhone(String(data.phone || ''));
    if (!phone) return;
    const current = map.get(phone) || {
      leadIds: [],
      leadCount: 0,
      children: [],
      courses: [],
      sources: [],
      centers: [],
    };
    current.leadIds.push(String(data.id || docSnap.id));
    current.leadCount = current.leadIds.length;
    const studentName = String(data.studentName || data.fullName || '').trim();
    const course = String(data.interestedCourse || '').trim();
    const source = String(data.source || '').trim();
    const center = String(data.centerName || '').trim();
    if (studentName && !current.children.includes(studentName)) current.children.push(studentName);
    if (course && !current.courses.includes(course)) current.courses.push(course);
    if (source && !current.sources.includes(source)) current.sources.push(source);
    if (center && !current.centers.includes(center)) current.centers.push(center);
    map.set(phone, current);
  });

  return map;
}

async function enrichProfilesWithLeads(
  db: FirebaseFirestore.Firestore,
  profiles: ParentProfile[],
) {
  const phones = unique(profiles.map((profile) => normalizeParentPhone(profile.phone)));
  if (!phones.length) return profiles.map((profile) => ({
    ...profile,
    leadIds: [],
    leadCount: 0,
    children: [],
    courses: [],
    sources: [],
    centers: [],
  }));

  const leadDocs: FirebaseFirestore.QueryDocumentSnapshot[] = [];
  for (let index = 0; index < phones.length; index += 30) {
    const chunk = phones.slice(index, index + 30);
    const snap = await db.collection('leads')
      .where('phone', 'in', chunk)
      .select('id', 'phone', 'fullName', 'studentName', 'interestedCourse', 'source', 'centerName')
      .get();
    leadDocs.push(...snap.docs);
  }
  const summaryByPhone = leadSummaryFromDocs(leadDocs);

  return profiles.map((profile) => {
    const summary = summaryByPhone.get(normalizeParentPhone(profile.phone)) || {
      leadIds: [],
      leadCount: 0,
      children: [],
      courses: [],
      sources: [],
      centers: [],
    };
    return { ...profile, ...summary };
  });
}

async function readPagedProfiles(req: VercelRequest, res: VercelResponse) {
  const db = adminDb();
  const pageSize = positiveInteger(req.query?.pageSize, PAGE_SIZE_DEFAULT, 100);
  const requestedPage = positiveInteger(req.query?.page, 1, 100_000);
  const keyword = cleanQueryValue(req.query?.q).toLowerCase();
  const incomeRange = cleanQueryValue(req.query?.incomeRange);
  const knownFrom = cleanQueryValue(req.query?.knownFrom);
  const hasClientFilter = Boolean(keyword || incomeRange || knownFrom);

  if (hasClientFilter) {
    const snap = await db.collection(COL).orderBy('updatedAt', 'desc').get();
    const allProfiles = snap.docs
      .map((docSnap) => normalizeProfile({ ...docSnap.data(), id: docSnap.id }))
      .filter((profile) => !isSampleParentProfile(profile))
      .filter((profile) => {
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
        if (incomeRange && profile.incomeRange !== incomeRange) return false;
        if (knownFrom && profile.knownFrom !== knownFrom) return false;
        return true;
      });
    const total = allProfiles.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(requestedPage, totalPages);
    const profiles = await enrichProfilesWithLeads(db, allProfiles.slice((page - 1) * pageSize, page * pageSize));
    return res.status(200).json({
      profiles,
      page,
      pageSize,
      total,
      totalPages,
      hasPrevious: page > 1,
      hasNext: page < totalPages,
    });
  }

  const totalSnap = await db.collection(COL).count().get();
  const total = Number(totalSnap.data().count || 0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const snap = await db.collection(COL)
    .orderBy('updatedAt', 'desc')
    .offset((page - 1) * pageSize)
    .limit(pageSize)
    .get();
  const profiles = await enrichProfilesWithLeads(
    db,
    snap.docs
      .map((docSnap) => normalizeProfile({ ...docSnap.data(), id: docSnap.id }))
      .filter((profile) => !isSampleParentProfile(profile)),
  );

  return res.status(200).json({
    profiles,
    page,
    pageSize,
    total,
    totalPages,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await requireLeadManager(req);
    const db = adminDb();

    if (req.method === 'GET') {
      if (req.query?.page || req.query?.pageSize) {
        return await readPagedProfiles(req, res);
      }

      const snap = await db.collection(COL).orderBy('updatedAt', 'desc').get();
      const profiles = snap.docs
        .map((docSnap) => normalizeProfile({ ...docSnap.data(), id: docSnap.id }))
        .filter((profile) => !isSampleParentProfile(profile));
      return res.status(200).json({ profiles });
    }

    if (req.method === 'POST') {
      const profile = normalizeProfile(req.body || {});
      if (!profile.phone) return res.status(400).json({ error: 'Parent phone is required' });
      if (isSampleParentProfile(profile)) return res.status(200).json({ skipped: true });
      await db.collection(COL).doc(profile.id).set(stripUndefined(profile), { merge: true });
      return res.status(200).json({ profile });
    }

    if (req.method === 'PUT') {
      const profiles: ParentProfile[] = Array.isArray(req.body?.profiles) ? req.body.profiles.map(normalizeProfile) : [];
      const cleanProfiles = profiles.filter((profile) => profile.phone && !isSampleParentProfile(profile));
      for (let i = 0; i < cleanProfiles.length; i += 450) {
        const batch = db.batch();
        cleanProfiles.slice(i, i + 450).forEach((profile) => {
          batch.set(db.collection(COL).doc(profile.id), stripUndefined(profile), { merge: true });
        });
        await batch.commit();
      }
      return res.status(200).json({ profiles: cleanProfiles });
    }

    if (req.method === 'DELETE') {
      const id = String(req.body?.id || '');
      if (!id) return res.status(400).json({ error: 'Missing parent profile id' });
      await db.collection(COL).doc(id).delete();
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : 'Forbidden' });
  }
}
