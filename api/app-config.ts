import { createHash } from 'crypto';
import { adminAuth, adminDb } from './_firebaseAdmin.js';
import leadImportHandler from './_leadImport.js';
import {
  PUBLIC_CONTENT_CACHE_TAG,
  clearPublicSeoCaches,
  sendBlogPage,
  sendPublicBlogPost,
  sendPublicBlogPosts,
  sendSitemap,
} from './_publicSeoServer.js';

type PublicCmsDocument = {
  id: string;
  [key: string]: unknown;
};

type PublicCmsSnapshot = {
  pages: PublicCmsDocument[];
  sections: PublicCmsDocument[];
  settings: Record<string, unknown> | null;
  generatedAt: string;
  source?: string;
  schemaVersion?: number;
  stale?: boolean;
  staleReason?: string;
};

type VercelRequest = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: any;
  headers?: Record<string, string | string[] | undefined>;
};

type VercelResponse = {
  setHeader?: (name: string, value: string) => void;
  status: (code: number) => VercelResponse;
  send?: (body: string) => void;
  json: (body: unknown) => void;
};

type AppConfigUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  active: boolean;
};

const PUBLIC_CMS_NO_STORE_HEADER = 'no-store, max-age=0, must-revalidate';
// CDN giữ 30 ngày; mỗi lần lưu CMS/blog sẽ làm mới qua PUT publicCms (xem PUBLIC_CONTENT_CACHE_TAG).
const PUBLIC_CMS_CACHE_HEADER = 'public, max-age=30, s-maxage=2592000, stale-while-revalidate=86400';
// Bản lấy từ bộ nhớ có thể cũ hơn lần lưu gần nhất nên CDN chỉ giữ 1 phút.
const PUBLIC_CMS_MEMORY_CACHE_HEADER = 'public, max-age=30, s-maxage=60, stale-while-revalidate=300';
const PUBLIC_CMS_MEMORY_TTL_MS = 5 * 60 * 1000;
const PUBLIC_CMS_MEMORY_STALE_MS = 30 * 60 * 1000;
const LEAD_PAGE_SIZE = 100;
const LEAD_PAGE_DEFAULT_SINCE_DAYS = 30;
const LEAD_PAGE_CACHE_SCHEMA = 2;
const LEAD_PAGE_CURSOR_CACHE_SCHEMA = 1;
const LEAD_PAGE_CACHE_TTL_MS = 30_000;
const LEAD_DATABASE_SUMMARY_CACHE_SCHEMA = 1;
const LEAD_DATABASE_SUMMARY_CACHE_TTL_MS = 60_000;
const LEAD_ASSIGNMENT_GROUPS = ['all', 'unassigned', 'stale', 'returned', 'assigned'] as const;
const LEAD_STATUSES = [
  'Lead mới',
  'Đã liên hệ',
  'Chưa nghe máy',
  'Đã hẹn tư vấn',
  'Đã tư vấn/Đặt lịch test',
  'Đã test/Học thử',
  'Đã báo phí/Chờ chốt',
  'Đã đăng ký học',
  'Mất lead',
] as const;
const DASHBOARD_SUMMARY_CACHE_SCHEMA = 1;
const DASHBOARD_SUMMARY_CACHE_TTL_MS = 60_000;
const DASHBOARD_SUMMARY_CACHE_MAX_BYTES = 900_000;
const DASHBOARD_SUMMARY_CACHE_CHUNK_BYTES = 700_000;
const DASHBOARD_SUMMARY_CACHE_MAX_CHUNKS = 100;
const DASHBOARD_LEAD_FIELDS = [
  'id',
  'fullName',
  'parentName',
  'studentName',
  'phone',
  'email',
  'age',
  'source',
  'referralPhone',
  'interestedCourse',
  'centerName',
  'status',
  'assignedTo',
  'assignedToName',
  'assignedStatus',
  'failedAssignedTo',
  'failedAssignedToName',
  'followUpDate',
  'createdAt',
  'updatedAt',
  'convertedToStudentId',
  'priorityLevel',
  'dealSize',
  'discountPercent',
  'expectedRevenue',
  'revenue',
  'pendingReason',
  'lostReason',
  'stageHistory',
] as const;

type LeadAssignmentGroup = typeof LEAD_ASSIGNMENT_GROUPS[number];

type LeadPageFilters = {
  assignedTo: string;
  status: string;
  source: string;
  centerName: string;
  course: string;
  search: string;
  dateFrom: string;
  dateTo: string;
};

type LeadPageCursorToken = {
  schema: number;
  scopeHash: string;
  page: number;
  docId: string;
  latestUpdatedAt: string;
  total: number;
};

type DashboardSummaryFilters = {
  sales: string;
  source: string;
  course: string;
  center: string;
};

type LeadDatabaseSummaryFilters = {
  dateFrom: string;
  dateTo: string;
};

const configFields: Record<string, 'configs'> = {
  leadCenterConfigs: 'configs',
  leadSourceConfigs: 'configs',
};

const activeUserReadableConfigs = new Set(['leadCenterConfigs', 'leadSourceConfigs']);

let publicCmsMemoryCache: { snapshot: PublicCmsSnapshot; expiresAt: number; staleUntil: number } | null = null;
let publicCmsReadInFlight: Promise<PublicCmsSnapshot> | null = null;
const dashboardMemoryCache = new Map<string, { payload: unknown; expiresAt: number }>();
const leadDatabaseSummaryMemoryCache = new Map<string, { payload: unknown; expiresAt: number }>();

function bearer(req: VercelRequest) {
  const raw = req.headers?.authorization;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.startsWith('Bearer ') ? value.slice(7) : '';
}

function queryValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function cleanQueryValue(value?: string | string[]) {
  return String(queryValue(value) || '').trim();
}

function normalizeLeadSearchText(value = '') {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLeadSearchPhone(value = '') {
  return String(value || '').replace(/\D/g, '').replace(/^84/, '0');
}

function leadMatchesSearch(data: Record<string, any>, rawQuery?: string) {
  const query = String(rawQuery || '').trim();
  if (!query) return true;
  const textQuery = normalizeLeadSearchText(query);
  const haystack = normalizeLeadSearchText(
    `${data.fullName || ''} ${data.parentName || ''} ${data.studentName || ''} ${data.email || ''}`,
  );
  if (textQuery && haystack.includes(textQuery)) return true;
  const phoneQuery = normalizeLeadSearchPhone(query);
  return phoneQuery.length >= 3 && normalizeLeadSearchPhone(data.phone || '').includes(phoneQuery);
}

function serializable(data: Record<string, unknown> | undefined, id: string): PublicCmsDocument {
  return {
    id,
    ...(data || {}),
  };
}

async function readPublicCmsSnapshot(): Promise<PublicCmsSnapshot> {
  const db = adminDb();
  const [pagesSnap, sectionsSnap, settingsSnap] = await Promise.all([
    db.collection('pages').where('status', '==', 'published').get(),
    db.collection('pageSections').where('visible', '==', true).get(),
    db.doc('siteSettings/main').get(),
  ]);

  const pages = pagesSnap.docs.map((doc) => serializable(doc.data(), doc.id));
  const publishedPageIds = new Set(pages.map((page) => String(page.id)));
  const sections = sectionsSnap.docs
    .map((doc) => serializable(doc.data(), doc.id))
    .filter((section) => publishedPageIds.has(String(section.pageId || '')))
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

  return {
    pages,
    sections,
    settings: settingsSnap.exists ? settingsSnap.data() || null : null,
    generatedAt: new Date().toISOString(),
    source: 'firestore',
    schemaVersion: 1,
  };
}

async function readCachedPublicCmsSnapshot(forceRefresh = false): Promise<{ snapshot: PublicCmsSnapshot; cache: 'fresh' | 'refreshed' | 'stale' }> {
  const nowMs = Date.now();
  if (!forceRefresh && publicCmsMemoryCache && publicCmsMemoryCache.expiresAt > nowMs) {
    return { snapshot: publicCmsMemoryCache.snapshot, cache: 'fresh' };
  }

  if (!publicCmsReadInFlight) {
    publicCmsReadInFlight = readPublicCmsSnapshot()
      .then((snapshot) => {
        publicCmsMemoryCache = {
          snapshot,
          expiresAt: Date.now() + PUBLIC_CMS_MEMORY_TTL_MS,
          staleUntil: Date.now() + PUBLIC_CMS_MEMORY_STALE_MS,
        };
        return snapshot;
      })
      .finally(() => {
        publicCmsReadInFlight = null;
      });
  }

  try {
    return { snapshot: await publicCmsReadInFlight, cache: 'refreshed' };
  } catch (error) {
    if (publicCmsMemoryCache && publicCmsMemoryCache.staleUntil > nowMs) {
      return {
        snapshot: {
          ...publicCmsMemoryCache.snapshot,
          stale: true,
          staleReason: error instanceof Error ? error.message : 'Firestore read failed',
        },
        cache: 'stale',
      };
    }
    throw error;
  }
}

function invalidatePublicCmsCache() {
  publicCmsMemoryCache = null;
  publicCmsReadInFlight = null;
}

function rememberDashboardPayload(key: string, payload: unknown) {
  dashboardMemoryCache.set(key, { payload, expiresAt: Date.now() + 60_000 });
  if (dashboardMemoryCache.size > 100) {
    const oldestKey = dashboardMemoryCache.keys().next().value as string | undefined;
    if (oldestKey) dashboardMemoryCache.delete(oldestKey);
  }
}

function rememberLeadDatabaseSummaryPayload(key: string, payload: unknown) {
  leadDatabaseSummaryMemoryCache.set(key, { payload, expiresAt: Date.now() + LEAD_DATABASE_SUMMARY_CACHE_TTL_MS });
  if (leadDatabaseSummaryMemoryCache.size > 100) {
    const oldestKey = leadDatabaseSummaryMemoryCache.keys().next().value as string | undefined;
    if (oldestKey) leadDatabaseSummaryMemoryCache.delete(oldestKey);
  }
}

async function requireActiveUser(req: VercelRequest): Promise<AppConfigUser> {
  const token = bearer(req);
  if (!token) throw new Error('Missing auth token');
  const decoded = await adminAuth().verifyIdToken(token);
  const snap = await adminDb().collection('users').doc(decoded.uid).get();
  const data = snap.exists ? snap.data() || {} : {};
  const role = data.role || decoded.role;
  const active = snap.exists ? data.active !== false : true;
  if (!active) throw new Error('Inactive user');
  return {
    id: decoded.uid,
    email: String(data.email || decoded.email || ''),
    fullName: String(data.fullName || decoded.name || decoded.email || decoded.uid),
    role: String(role || ''),
    active,
  };
}

function isLeadManager(user: AppConfigUser) {
  return user.active && ['admin', 'manager'].includes(user.role);
}

function canManageCms(user: AppConfigUser) {
  return user.active && ['admin', 'manager', 'design'].includes(user.role);
}

function canReadAppConfig(id: string, user: AppConfigUser) {
  return isLeadManager(user) || activeUserReadableConfigs.has(id);
}

function requireManagerAccess(user: AppConfigUser) {
  if (!isLeadManager(user)) throw new Error('Only admin or manager can manage app config');
}

function positiveInteger(value: unknown, fallback: number, max: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.min(max, Math.round(parsed)));
}

function dateBoundaryToComparableIso(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
}

function leadPageDateStart(value?: string) {
  if (!value) return '';
  const normalized = value.length === 10 ? `${value}T00:00:00.000+07:00` : value;
  return dateBoundaryToComparableIso(normalized);
}

function leadPageDateEnd(value?: string) {
  if (!value) return '';
  const normalized = value.length === 10 ? `${value}T23:59:59.999+07:00` : value;
  return dateBoundaryToComparableIso(normalized);
}

function readLeadPageFilters(req: VercelRequest, sinceDays: number): LeadPageFilters {
  const fallbackDate = new Date();
  fallbackDate.setDate(fallbackDate.getDate() - sinceDays);
  return {
    assignedTo: cleanQueryValue(req.query?.assignedTo),
    status: cleanQueryValue(req.query?.status),
    source: cleanQueryValue(req.query?.source),
    centerName: cleanQueryValue(req.query?.centerName),
    course: cleanQueryValue(req.query?.course),
    search: cleanQueryValue(req.query?.search),
    dateFrom: leadPageDateStart(cleanQueryValue(req.query?.dateFrom)) || fallbackDate.toISOString(),
    dateTo: leadPageDateEnd(cleanQueryValue(req.query?.dateTo)),
  };
}

function buildLeadPageQuery(
  db: FirebaseFirestore.Firestore,
  user: AppConfigUser,
  filters: LeadPageFilters,
  statusOverride?: string,
) {
  let baseQuery: FirebaseFirestore.Query = db.collection('leads');
  if (user.role === 'sales') {
    baseQuery = baseQuery.where('assignedTo', '==', user.id);
  } else if (filters.assignedTo) {
    baseQuery = baseQuery.where('assignedTo', '==', filters.assignedTo);
  }

  const status = statusOverride ?? filters.status;
  if (status) baseQuery = baseQuery.where('status', '==', status);
  if (filters.source) baseQuery = baseQuery.where('source', '==', filters.source);
  if (filters.centerName) baseQuery = baseQuery.where('centerName', '==', filters.centerName);
  if (filters.course) baseQuery = baseQuery.where('interestedCourse', '==', filters.course);
  baseQuery = baseQuery.where('createdAt', '>=', filters.dateFrom);
  if (filters.dateTo) baseQuery = baseQuery.where('createdAt', '<=', filters.dateTo);
  return baseQuery.orderBy('createdAt', 'desc');
}

async function countLeadStatuses(db: FirebaseFirestore.Firestore, user: AppConfigUser, filters: LeadPageFilters) {
  const statuses = filters.status
    ? LEAD_STATUSES.filter((status) => status === filters.status)
    : LEAD_STATUSES;
  const entries = await Promise.all(statuses.map(async (status) => {
    const snap = await buildLeadPageQuery(db, user, filters, status).count().get();
    return [status, snap.data().count] as const;
  }));
  const counted = new Map<string, number>(entries);
  return Object.fromEntries(LEAD_STATUSES.map((status) => [status, counted.get(status) || 0]));
}

function leadDatabaseSummaryFilters(req: VercelRequest, sinceDays: number): LeadDatabaseSummaryFilters {
  const fallbackDate = new Date();
  fallbackDate.setDate(fallbackDate.getDate() - sinceDays);
  return {
    dateFrom: leadPageDateStart(cleanQueryValue(req.query?.dateFrom)) || fallbackDate.toISOString(),
    dateTo: leadPageDateEnd(cleanQueryValue(req.query?.dateTo)),
  };
}

function leadDatabaseSummaryCacheKey(user: AppConfigUser, filters: LeadDatabaseSummaryFilters) {
  const scope = user.role === 'sales' ? `sales:${user.id}` : 'all';
  const raw = JSON.stringify({ schema: LEAD_DATABASE_SUMMARY_CACHE_SCHEMA, scope, filters });
  return `leadDatabaseSummary_${createHash('sha256').update(raw).digest('hex')}`;
}

function normalizePhone(value?: unknown) {
  return String(value || '').replace(/\D/g, '').replace(/^84/, '0');
}

function isReferralSource(value?: unknown) {
  return String(value || '').trim().toLowerCase() === 'referral';
}

function moneyValue(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function discountValue(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(100, Math.max(0, parsed));
}

function discountedMoneyValue(lead: Record<string, any>) {
  const dealSize = moneyValue(lead.dealSize);
  if (!dealSize) return 0;
  const discountPercent = discountValue(lead.discountPercent);
  return Math.round(dealSize * (100 - discountPercent) / 100);
}

function uniqueSorted(values: unknown[]) {
  return Array.from(new Set(values.map((value) => String(value || '').trim()).filter(Boolean)))
    .sort((a, b) => a.localeCompare(b, 'vi'));
}

function leadPageScopeHash(input: {
  user: AppConfigUser;
  filters: LeadPageFilters;
  pageSize: number;
  sinceDays: number;
}) {
  return createHash('sha1')
    .update(JSON.stringify({
      role: input.user.role,
      uid: input.user.role === 'sales' ? input.user.id : '',
      filters: input.filters,
      pageSize: input.pageSize,
      sinceDays: input.sinceDays,
    }))
    .digest('hex')
    .slice(0, 32);
}

function leadPageCacheKey(input: {
  scopeHash: string;
  requestedPage: number;
}) {
  const hash = createHash('sha1')
    .update(JSON.stringify({
      scopeHash: input.scopeHash,
      requestedPage: input.requestedPage,
    }))
    .digest('hex')
    .slice(0, 32);
  return `leadPage_${hash}`;
}

function leadPageCursorCacheKey(scopeHash: string) {
  return `leadPageCursors_${scopeHash}`;
}

function cacheAgeMs(cached: Record<string, any>) {
  const generatedAt = Date.parse(String(cached.generatedAt || ''));
  if (!Number.isFinite(generatedAt)) return Number.POSITIVE_INFINITY;
  return Date.now() - generatedAt;
}

function encodeLeadPageCursor(cursor: Omit<LeadPageCursorToken, 'schema'>) {
  return Buffer.from(JSON.stringify({ schema: LEAD_PAGE_CURSOR_CACHE_SCHEMA, ...cursor })).toString('base64url');
}

function decodeLeadPageCursor(value?: string): LeadPageCursorToken | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as Partial<LeadPageCursorToken>;
    if (
      parsed.schema !== LEAD_PAGE_CURSOR_CACHE_SCHEMA
      || typeof parsed.scopeHash !== 'string'
      || typeof parsed.docId !== 'string'
      || typeof parsed.latestUpdatedAt !== 'string'
      || !Number.isInteger(parsed.page)
      || !Number.isInteger(parsed.total)
    ) return null;
    const page = Number(parsed.page);
    const total = Number(parsed.total);
    return {
      schema: parsed.schema,
      scopeHash: parsed.scopeHash,
      page,
      docId: parsed.docId,
      latestUpdatedAt: parsed.latestUpdatedAt,
      total,
    };
  } catch {
    return null;
  }
}

function leadPageCursorIsUsable(
  cursor: LeadPageCursorToken | null,
  input: { scopeHash: string; latestUpdatedAt: string; total: number; page: number },
) {
  return Boolean(
    cursor
    && cursor.scopeHash === input.scopeHash
    && cursor.latestUpdatedAt === input.latestUpdatedAt
    && cursor.total === input.total
    && cursor.page > 1
    && cursor.page <= input.page
    && cursor.docId,
  );
}

function readCachedLeadPageCursors(
  cached: Record<string, any>,
  input: { scopeHash: string; latestUpdatedAt: string; total: number; page: number },
) {
  if (
    cached.schema !== LEAD_PAGE_CURSOR_CACHE_SCHEMA
    || cached.latestUpdatedAt !== input.latestUpdatedAt
    || Number(cached.total || 0) !== input.total
    || cacheAgeMs(cached) > LEAD_PAGE_CACHE_TTL_MS
  ) return [];

  const rawCursors = cached.cursors && typeof cached.cursors === 'object' ? cached.cursors : {};
  return Object.values(rawCursors)
    .map((value) => decodeLeadPageCursor(String(value || '')))
    .filter((cursor): cursor is LeadPageCursorToken => leadPageCursorIsUsable(cursor, input))
    .sort((a, b) => b.page - a.page);
}

function leadDocMatchesPageScope(data: FirebaseFirestore.DocumentData, user: AppConfigUser, filters: LeadPageFilters) {
  if (user.role === 'sales' && String(data.assignedTo || '') !== user.id) return false;
  if (user.role !== 'sales' && filters.assignedTo && String(data.assignedTo || '') !== filters.assignedTo) return false;
  if (filters.status && String(data.status || '') !== filters.status) return false;
  if (filters.source && String(data.source || '') !== filters.source) return false;
  if (filters.centerName && String(data.centerName || '') !== filters.centerName) return false;
  if (filters.course && String(data.interestedCourse || '') !== filters.course) return false;
  if (!leadMatchesSearch(data, filters.search)) return false;
  const createdAt = String(data.createdAt || '');
  if (!createdAt || createdAt < filters.dateFrom) return false;
  if (filters.dateTo && createdAt > filters.dateTo) return false;
  return true;
}

function statusCountsForLeadDocs(docs: FirebaseFirestore.QueryDocumentSnapshot[], activeStatus?: string) {
  const counts = Object.fromEntries(LEAD_STATUSES.map((status) => [status, 0])) as Record<string, number>;
  docs.forEach((doc) => {
    const status = String(doc.data().status || '');
    if (activeStatus && status !== activeStatus) return;
    if (status) counts[status] = (counts[status] || 0) + 1;
  });
  return counts;
}

async function writeLeadPageCache(input: {
  db: FirebaseFirestore.Firestore;
  cacheKey: string;
  cacheRef: FirebaseFirestore.DocumentReference;
  latestUpdatedAt: string;
  total: number;
  payload: Record<string, unknown>;
}) {
  const generatedAt = new Date().toISOString();
  const payload = { ...input.payload, cached: false, generatedAt };
  const payloadSize = dashboardPayloadSize(payload);

  if (payloadSize <= DASHBOARD_SUMMARY_CACHE_MAX_BYTES) {
    await input.cacheRef.set({
      schema: LEAD_PAGE_CACHE_SCHEMA,
      latestUpdatedAt: input.latestUpdatedAt,
      total: input.total,
      generatedAt,
      chunkCount: 0,
      payload,
    });
    return;
  }

  const chunks = splitDashboardPayload(payload);
  if (chunks.length > DASHBOARD_SUMMARY_CACHE_MAX_CHUNKS) return;
  const batch = input.db.batch();
  batch.set(input.cacheRef, {
    schema: LEAD_PAGE_CACHE_SCHEMA,
    latestUpdatedAt: input.latestUpdatedAt,
    total: input.total,
    generatedAt,
    chunkCount: chunks.length,
    payload: null,
  });
  chunks.forEach((payloadJson, index) => {
    batch.set(input.db.collection('appCache').doc(dashboardCacheChunkId(input.cacheKey, index)), {
      cacheKey: input.cacheKey,
      index,
      payloadJson,
      updatedAt: generatedAt,
    });
  });
  await batch.commit();
}

async function readLeadNumberedPage(req: VercelRequest, res: VercelResponse) {
  const user = await requireActiveUser(req);
  if (!['admin', 'manager', 'sales'].includes(user.role)) throw new Error('User cannot read leads');

  const requestedPage = positiveInteger(queryValue(req.query?.page), 1, 100_000);
  const pageSize = positiveInteger(queryValue(req.query?.pageSize), LEAD_PAGE_SIZE, LEAD_PAGE_SIZE);
  const sinceDays = positiveInteger(queryValue(req.query?.sinceDays), LEAD_PAGE_DEFAULT_SINCE_DAYS, 3_650);
  const filters = readLeadPageFilters(req, sinceDays);
  const requestedCursorToken = cleanQueryValue(req.query?.cursorToken);

  const db = adminDb();
  const baseQuery = buildLeadPageQuery(db, user, filters);
  if (filters.search) {
    const searchSnap = await baseQuery.get();
    const matchedDocs = searchSnap.docs.filter((doc) => leadMatchesSearch(doc.data(), filters.search));
    const total = matchedDocs.length;
    const totalPages = Math.ceil(total / pageSize);
    const page = totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;
    const pageOffset = (page - 1) * pageSize;
    const pageDocs = matchedDocs.slice(pageOffset, pageOffset + pageSize);
    return res.status(200).json({
      leads: pageDocs.map((item) => ({ ...item.data(), id: item.id })),
      page,
      pageSize,
      total,
      totalPages,
      statusCounts: statusCountsForLeadDocs(matchedDocs, filters.status),
      hasPrevious: page > 1,
      hasNext: page < totalPages,
      nextPageCursor: null,
    });
  }

  const scopeHash = leadPageScopeHash({ user, filters, pageSize, sinceDays });
  const cacheKey = leadPageCacheKey({ scopeHash, requestedPage });
  const cacheRef = db.collection('appCache').doc(cacheKey);
  const cursorCacheRef = db.collection('appCache').doc(leadPageCursorCacheKey(scopeHash));

  const [latestSnap, countSnap, cacheSnap, cursorCacheSnap] = await Promise.all([
    db.collection('leads').orderBy('updatedAt', 'desc').limit(1).select('updatedAt', 'createdAt').get(),
    baseQuery.count().get(),
    cacheRef.get().catch(() => null),
    cursorCacheRef.get().catch(() => null),
  ]);
  const latestDoc = latestSnap.docs[0]?.data() || {};
  const latestUpdatedAt = String(latestDoc.updatedAt || latestDoc.createdAt || '');
  const total = countSnap.data().count;
  const totalPages = Math.ceil(total / pageSize);
  const page = totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;
  const pageOffset = (page - 1) * pageSize;
  const cached = cacheSnap?.exists ? cacheSnap.data() || {} : {};
  const cursorCache = cursorCacheSnap?.exists ? cursorCacheSnap.data() || {} : {};
  if (
    cached.schema === LEAD_PAGE_CACHE_SCHEMA
    && cached.latestUpdatedAt === latestUpdatedAt
    && Number(cached.total || 0) === total
    && cacheAgeMs(cached) <= LEAD_PAGE_CACHE_TTL_MS
  ) {
    const cachedPayload = await readCachedAppPayload(db, cacheKey, cached);
    if (cachedPayload) {
      return res.status(200).json({ ...(cachedPayload as Record<string, unknown>), cached: true });
    }
  }

  const statusCounts = await countLeadStatuses(db, user, filters);
  const requestedCursor = decodeLeadPageCursor(requestedCursorToken);
  const validCursorInput = { scopeHash, latestUpdatedAt, total, page };
  const cachedCursors = readCachedLeadPageCursors(cursorCache, validCursorInput);
  const selectedCursor = [
    ...(leadPageCursorIsUsable(requestedCursor, validCursorInput) ? [requestedCursor as LeadPageCursorToken] : []),
    ...cachedCursors,
  ].sort((a, b) => b.page - a.page)[0] || null;

  let pageQuery = baseQuery;
  let cursorUsed = false;
  if (selectedCursor) {
    const cursorSnap = await db.collection('leads').doc(selectedCursor.docId).get().catch(() => null);
    if (cursorSnap?.exists && leadDocMatchesPageScope(cursorSnap.data() || {}, user, filters)) {
      const remainingOffset = Math.max(0, page - selectedCursor.page) * pageSize;
      pageQuery = baseQuery.startAfter(cursorSnap);
      if (remainingOffset) pageQuery = pageQuery.offset(remainingOffset);
      cursorUsed = true;
    }
  }

  if (!cursorUsed) pageQuery = baseQuery.offset(pageOffset);
  let pageSnap = await pageQuery.limit(pageSize).get();
  if (cursorUsed && pageSnap.empty && total > pageOffset) {
    pageSnap = await baseQuery.offset(pageOffset).limit(pageSize).get();
    cursorUsed = false;
  }
  const leads = pageSnap.docs.map((item) => ({ ...item.data(), id: item.id }));
  const lastDoc = pageSnap.docs[pageSnap.docs.length - 1];
  const nextPageCursor = lastDoc && page < totalPages
    ? { token: encodeLeadPageCursor({ scopeHash, page: page + 1, docId: lastDoc.id, latestUpdatedAt, total }) }
    : null;
  const payload = {
    leads,
    page,
    pageSize,
    total,
    totalPages,
    statusCounts,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
    nextPageCursor,
  };

  await Promise.all([
    writeLeadPageCache({ db, cacheKey, cacheRef, latestUpdatedAt, total, payload })
      .catch((error) => {
        console.warn('[LeadPage] Cache write failed:', error);
      }),
    nextPageCursor
      ? (() => {
        const cursorPayload = {
        schema: LEAD_PAGE_CURSOR_CACHE_SCHEMA,
        latestUpdatedAt,
        total,
        generatedAt: new Date().toISOString(),
        cursors: { [String(page + 1)]: nextPageCursor.token },
        };
        const canMergeCursorCache = cursorCache.schema === LEAD_PAGE_CURSOR_CACHE_SCHEMA
          && cursorCache.latestUpdatedAt === latestUpdatedAt
          && Number(cursorCache.total || 0) === total;
        return (canMergeCursorCache
          ? cursorCacheRef.set(cursorPayload, { merge: true })
          : cursorCacheRef.set(cursorPayload)).catch((error) => {
          console.warn('[LeadPage] Cursor cache write failed:', error);
        });
      })()
      : Promise.resolve(),
  ]);

  return res.status(200).json(payload);
}

async function readLeadDatabaseSummary(req: VercelRequest, res: VercelResponse) {
  const user = await requireActiveUser(req);
  if (!['admin', 'manager', 'sales'].includes(user.role)) throw new Error('User cannot read lead database');

  const sinceDays = positiveInteger(queryValue(req.query?.sinceDays), LEAD_PAGE_DEFAULT_SINCE_DAYS, 3_650);
  const filters = leadDatabaseSummaryFilters(req, sinceDays);
  const db = adminDb();
  const baseFilters: LeadPageFilters = {
    assignedTo: '',
    status: '',
    source: '',
    centerName: '',
    course: '',
    search: '',
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  };
  const visibleBase = buildLeadPageQuery(db, user, baseFilters);
  const cacheKey = leadDatabaseSummaryCacheKey(user, filters);
  const memoryCached = leadDatabaseSummaryMemoryCache.get(cacheKey);
  if (memoryCached && memoryCached.expiresAt > Date.now()) {
    return res.status(200).json({ ...(memoryCached.payload as Record<string, unknown>), cached: true, memoryCached: true });
  }

  const cacheRef = db.collection('appCache').doc(cacheKey);
  const [latestSnap, visibleCountSnap, cacheSnap] = await Promise.all([
    db.collection('leads').orderBy('updatedAt', 'desc').limit(1).select('updatedAt', 'createdAt').get(),
    visibleBase.count().get(),
    cacheRef.get().catch(() => null),
  ]);
  const latestDoc = latestSnap.docs[0]?.data() || {};
  const latestUpdatedAt = String(latestDoc.updatedAt || latestDoc.createdAt || '');
  const visibleLeadCount = Number(visibleCountSnap.data().count || 0);
  const cached = cacheSnap?.exists ? cacheSnap.data() || {} : {};
  if (
    cached.schema === LEAD_DATABASE_SUMMARY_CACHE_SCHEMA
    && cacheAgeMs(cached) <= LEAD_DATABASE_SUMMARY_CACHE_TTL_MS
    && (cached.latestUpdatedAt === latestUpdatedAt || Number(cached.visibleLeadCount || 0) === visibleLeadCount)
  ) {
    const cachedPayload = await readCachedAppPayload(db, cacheKey, cached);
    if (cachedPayload) {
      rememberLeadDatabaseSummaryPayload(cacheKey, cachedPayload);
      return res.status(200).json({ ...(cachedPayload as Record<string, unknown>), cached: true });
    }
  }

  const snap = await visibleBase.select(...DASHBOARD_LEAD_FIELDS).get();
  const leads = snap.docs
    .map(compactDashboardLead)
    .filter((lead) => (isLeadManager(user) ? !isDashboardDemoLead(lead) : true));
  const referrerPhones = new Set(
    leads
      .filter((lead) => isReferralSource(lead.source))
      .map((lead) => normalizePhone(lead.referralPhone))
      .filter(Boolean),
  );
  const expectedStatus = LEAD_STATUSES[6];
  const wonStatus = LEAD_STATUSES[7];
  const updated = leads.map((lead) => String(lead.updatedAt || lead.createdAt || '')).filter(Boolean).sort().pop() || '';
  const payload = {
    total: leads.length,
    withPhone: leads.filter((lead) => normalizePhone(lead.phone)).length,
    referredLeads: leads.filter((lead) => isReferralSource(lead.source)).length,
    referrers: leads.filter((lead) => referrerPhones.has(normalizePhone(lead.phone))).length,
    expected: leads.reduce((sum, lead) => (
      lead.status === expectedStatus
        ? sum + (discountedMoneyValue(lead) || moneyValue(lead.expectedRevenue) || moneyValue(lead.dealSize))
        : sum
    ), 0),
    revenue: leads.reduce((sum, lead) => (
      lead.status === wonStatus
        ? sum + (discountedMoneyValue(lead) || moneyValue(lead.revenue) || moneyValue(lead.expectedRevenue) || moneyValue(lead.dealSize))
        : sum
    ), 0),
    updated,
    filterOptions: {
      sources: uniqueSorted(leads.map((lead) => lead.source)),
      sales: uniqueSorted(leads.flatMap((lead) => [lead.assignedToName, lead.assignedTo])),
      courses: uniqueSorted(leads.map((lead) => lead.interestedCourse)),
      priorities: Array.from(new Set(leads.map((lead) => Number(lead.priorityLevel || 0)).filter(Boolean))).sort((a, b) => b - a),
    },
    cached: false,
    generatedAt: new Date().toISOString(),
  };

  rememberLeadDatabaseSummaryPayload(cacheKey, payload);
  await cacheRef.set({
    schema: LEAD_DATABASE_SUMMARY_CACHE_SCHEMA,
    latestUpdatedAt,
    visibleLeadCount,
    generatedAt: payload.generatedAt,
    chunkCount: 0,
    payload,
  }).catch((error) => {
    console.warn('[LeadDatabaseSummary] Cache write failed:', error);
  });

  return res.status(200).json(payload);
}

async function readLeadStatusCounts(req: VercelRequest, res: VercelResponse) {
  const user = await requireActiveUser(req);
  if (!['admin', 'manager', 'sales'].includes(user.role)) throw new Error('User cannot read leads');

  const sinceDays = positiveInteger(queryValue(req.query?.sinceDays), LEAD_PAGE_DEFAULT_SINCE_DAYS, 3_650);
  const filters = readLeadPageFilters(req, sinceDays);
  const statusCounts = await countLeadStatuses(adminDb(), user, filters);
  return res.status(200).json({ statusCounts });
}

async function readLeadAssignmentPage(req: VercelRequest, res: VercelResponse) {
  const user = await requireActiveUser(req);
  requireManagerAccess(user);

  const requestedPage = positiveInteger(queryValue(req.query?.page), 1, 100_000);
  const pageSize = positiveInteger(queryValue(req.query?.pageSize), LEAD_PAGE_SIZE, LEAD_PAGE_SIZE);
  const requestedGroup = String(queryValue(req.query?.group) || 'all') as LeadAssignmentGroup;
  const group: LeadAssignmentGroup = LEAD_ASSIGNMENT_GROUPS.includes(requestedGroup) ? requestedGroup : 'all';

  const db = adminDb();
  const usersSnap = await db.collection('users').get();
  const activeOwnerKeys = Array.from(new Set(usersSnap.docs.flatMap((item) => {
    const data = item.data();
    if (data.role !== 'sales' || data.active !== true) return [];
    return [item.id, String(data.fullName || '').trim()].filter(Boolean);
  })));
  const activeOwnerSet = new Set(activeOwnerKeys);
  const leadsCollection = db.collection('leads');
  const unassignedQuery = leadsCollection.where('assignedStatus', '==', 'unassigned');
  const returnedQuery = leadsCollection.where('assignedStatus', '==', 'returned');
  const canQueryAssignedOwners = activeOwnerKeys.length > 0 && activeOwnerKeys.length <= 30;
  const staleExcludedKeys = ['', ...activeOwnerKeys];
  const canQueryStaleOwners = staleExcludedKeys.length <= 10;
  const requiresOwnerScan = !canQueryAssignedOwners || !canQueryStaleOwners;
  const assignedQuery = canQueryAssignedOwners
    ? leadsCollection.where('assignedTo', 'in', activeOwnerKeys)
    : null;
  const staleQuery = canQueryStaleOwners
    ? leadsCollection.where('assignedTo', 'not-in', staleExcludedKeys)
    : null;

  const [allCountSnap, unassignedCountSnap, returnedCountSnap, assignedCountSnap, staleCountSnap, ownerScanSnap] = await Promise.all([
    leadsCollection.count().get(),
    unassignedQuery.count().get(),
    returnedQuery.count().get(),
    assignedQuery ? assignedQuery.count().get() : Promise.resolve(null),
    staleQuery ? staleQuery.count().get() : Promise.resolve(null),
    requiresOwnerScan
      ? leadsCollection.where('assignedStatus', 'in', ['active', 'accepted']).get()
      : Promise.resolve(null),
  ]);

  const ownerScanDocs = ownerScanSnap?.docs || [];
  const scannedAssignedDocs = ownerScanDocs.filter((item) => activeOwnerSet.has(String(item.data().assignedTo || '')));
  const scannedStaleDocs = ownerScanDocs.filter((item) => {
    const assignedTo = String(item.data().assignedTo || '').trim();
    return Boolean(assignedTo) && !activeOwnerSet.has(assignedTo);
  });
  const groupCounts: Record<LeadAssignmentGroup, number> = {
    all: allCountSnap.data().count,
    unassigned: unassignedCountSnap.data().count,
    returned: returnedCountSnap.data().count,
    assigned: assignedCountSnap?.data().count ?? scannedAssignedDocs.length,
    stale: staleCountSnap?.data().count ?? scannedStaleDocs.length,
  };

  const total = groupCounts[group];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;
  let docs: FirebaseFirestore.QueryDocumentSnapshot[] = [];

  if (group === 'all') {
    docs = (await leadsCollection.orderBy('createdAt', 'desc').offset(offset).limit(pageSize).get()).docs;
  } else if (group === 'unassigned') {
    docs = (await unassignedQuery.offset(offset).limit(pageSize).get()).docs;
  } else if (group === 'returned') {
    docs = (await returnedQuery.offset(offset).limit(pageSize).get()).docs;
  } else if (group === 'assigned') {
    docs = assignedQuery
      ? (await assignedQuery.offset(offset).limit(pageSize).get()).docs
      : scannedAssignedDocs.slice(offset, offset + pageSize);
  } else {
    docs = staleQuery
      ? (await staleQuery.offset(offset).limit(pageSize).get()).docs
      : scannedStaleDocs.slice(offset, offset + pageSize);
  }

  const leads = docs
    .map((item) => ({ ...item.data(), id: item.id }) as Record<string, any> & { id: string })
    .sort((a, b) => String(b.createdAt || b.updatedAt || '').localeCompare(String(a.createdAt || a.updatedAt || '')));

  return res.status(200).json({
    leads,
    group,
    groupCounts,
    page,
    pageSize,
    total,
    totalPages,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
  });
}

function dashboardSummaryFilters(req: VercelRequest): DashboardSummaryFilters {
  return {
    sales: String(queryValue(req.query?.sales) || '').trim(),
    source: String(queryValue(req.query?.source) || '').trim(),
    course: String(queryValue(req.query?.course) || '').trim(),
    center: String(queryValue(req.query?.center) || '').trim(),
  };
}

function dashboardSummaryCacheKey(user: AppConfigUser, filters: DashboardSummaryFilters) {
  const scope = user.role === 'sales' ? `sales:${user.id}` : 'all';
  const raw = JSON.stringify({ schema: DASHBOARD_SUMMARY_CACHE_SCHEMA, scope, filters });
  return `dashboardSummary_${createHash('sha256').update(raw).digest('hex')}`;
}

function isDashboardDemoLead(lead: Record<string, any>) {
  const id = String(lead.id || '');
  const email = String(lead.email || '').toLowerCase();
  return id.startsWith('lead-demo-stage-')
    || id.startsWith('lead-demo-priority-')
    || /^lead-[1-5]$/.test(id)
    || /^lead-x\d+$/.test(id)
    || email.includes('@metta.test')
    || email.includes('@example.com');
}

function compactDashboardLead(doc: FirebaseFirestore.QueryDocumentSnapshot) {
  const data = doc.data() as Record<string, any>;
  return {
    ...data,
    id: String(data.id || doc.id),
    fullName: String(data.fullName || data.studentName || data.parentName || ''),
    parentName: String(data.parentName || ''),
    studentName: String(data.studentName || ''),
    phone: String(data.phone || ''),
    age: String(data.age || ''),
    source: String(data.source || ''),
    referralPhone: String(data.referralPhone || ''),
    interestedCourse: String(data.interestedCourse || ''),
    centerName: String(data.centerName || ''),
    status: String(data.status || ''),
    assignedTo: String(data.assignedTo || ''),
    assignedToName: String(data.assignedToName || ''),
    assignedStatus: data.assignedStatus || (data.assignedTo ? 'accepted' : 'unassigned'),
    failedAssignedTo: String(data.failedAssignedTo || ''),
    failedAssignedToName: String(data.failedAssignedToName || ''),
    followUpDate: String(data.followUpDate || ''),
    createdAt: String(data.createdAt || data.updatedAt || ''),
    updatedAt: String(data.updatedAt || data.createdAt || ''),
    convertedToStudentId: String(data.convertedToStudentId || ''),
    priorityLevel: Number(data.priorityLevel || 0) || 0,
    dealSize: Number(data.dealSize || 0) || 0,
    discountPercent: Number(data.discountPercent || 0) || 0,
    expectedRevenue: Number(data.expectedRevenue || 0) || 0,
    revenue: Number(data.revenue || 0) || 0,
    pendingReason: String(data.pendingReason || ''),
    lostReason: String(data.lostReason || ''),
    stageHistory: Array.isArray(data.stageHistory) ? data.stageHistory : [],
  };
}

function matchesDashboardFilters(lead: Record<string, any>, filters: DashboardSummaryFilters) {
  if (filters.sales && lead.assignedTo !== filters.sales && lead.assignedToName !== filters.sales) return false;
  if (filters.source && lead.source !== filters.source) return false;
  if (filters.course && lead.interestedCourse !== filters.course) return false;
  if (filters.center && lead.centerName !== filters.center) return false;
  return true;
}

function dashboardPayloadSize(payload: unknown) {
  return Buffer.byteLength(JSON.stringify(payload), 'utf8');
}

function dashboardCacheChunkId(cacheKey: string, index: number) {
  return `${cacheKey}_chunk_${index}`;
}

function splitDashboardPayload(payload: unknown) {
  const json = JSON.stringify(payload);
  const chunks: string[] = [];
  let start = 0;

  while (start < json.length) {
    let end = Math.min(json.length, start + DASHBOARD_SUMMARY_CACHE_CHUNK_BYTES);
    while (
      end > start + 1
      && Buffer.byteLength(json.slice(start, end), 'utf8') > DASHBOARD_SUMMARY_CACHE_CHUNK_BYTES
    ) {
      end = start + Math.max(1, Math.floor((end - start) * 0.9));
    }
    chunks.push(json.slice(start, end));
    start = end;
  }

  return chunks;
}

async function readCachedAppPayload(db: FirebaseFirestore.Firestore, cacheKey: string, cached: Record<string, any>) {
  if (cached.payload) return cached.payload;

  const chunkCount = Number(cached.chunkCount || 0);
  if (!Number.isFinite(chunkCount) || chunkCount <= 0 || chunkCount > DASHBOARD_SUMMARY_CACHE_MAX_CHUNKS) return null;

  const chunkRefs = Array.from({ length: chunkCount }, (_, index) =>
    db.collection('appCache').doc(dashboardCacheChunkId(cacheKey, index)),
  );
  const chunkSnaps = await Promise.all(chunkRefs.map((ref) => ref.get()));
  if (chunkSnaps.some((snap) => !snap.exists)) return null;

  const json = chunkSnaps
    .map((snap) => String(snap.data()?.payloadJson || ''))
    .join('');
  if (!json) return null;

  try {
    return JSON.parse(json);
  } catch (error) {
    console.warn('[AppCache] Cached chunk payload is invalid:', error);
    return null;
  }
}

async function writeDashboardCache(input: {
  db: FirebaseFirestore.Firestore;
  cacheKey: string;
  cacheRef: FirebaseFirestore.DocumentReference;
  latestUpdatedAt: string;
  visibleLeadCount: number;
  payload: Record<string, unknown>;
}) {
  const generatedAt = String(input.payload.generatedAt || new Date().toISOString());
  const payloadSize = dashboardPayloadSize(input.payload);

  if (payloadSize <= DASHBOARD_SUMMARY_CACHE_MAX_BYTES) {
    await input.cacheRef.set({
      schema: DASHBOARD_SUMMARY_CACHE_SCHEMA,
      latestUpdatedAt: input.latestUpdatedAt,
      visibleLeadCount: input.visibleLeadCount,
      generatedAt,
      chunkCount: 0,
      payload: { ...input.payload, cached: false },
    });
    return;
  }

  const chunks = splitDashboardPayload({ ...input.payload, cached: false });
  if (chunks.length > DASHBOARD_SUMMARY_CACHE_MAX_CHUNKS) return;
  const batch = input.db.batch();
  batch.set(input.cacheRef, {
    schema: DASHBOARD_SUMMARY_CACHE_SCHEMA,
    latestUpdatedAt: input.latestUpdatedAt,
    visibleLeadCount: input.visibleLeadCount,
    generatedAt,
    chunkCount: chunks.length,
    payload: null,
  });
  chunks.forEach((payloadJson, index) => {
    batch.set(input.db.collection('appCache').doc(dashboardCacheChunkId(input.cacheKey, index)), {
      cacheKey: input.cacheKey,
      index,
      payloadJson,
      updatedAt: generatedAt,
    });
  });
  await batch.commit();
}

async function readDashboardSummary(req: VercelRequest, res: VercelResponse) {
  const user = await requireActiveUser(req);
  if (!['admin', 'manager', 'sales'].includes(user.role)) throw new Error('User cannot read dashboard');

  const filters = dashboardSummaryFilters(req);
  const db = adminDb();
  let visibleBase: FirebaseFirestore.Query = db.collection('leads');
  if (user.role === 'sales') visibleBase = visibleBase.where('assignedTo', '==', user.id);

  if (user.role === 'sales' && filters.sales && filters.sales !== user.id && filters.sales !== user.fullName) {
    return res.status(200).json({ leads: [], cached: false, generatedAt: new Date().toISOString() });
  }

  const cacheKey = dashboardSummaryCacheKey(user, filters);
  const memoryCached = dashboardMemoryCache.get(cacheKey);
  if (memoryCached && memoryCached.expiresAt > Date.now()) {
    return res.status(200).json({ ...(memoryCached.payload as Record<string, unknown>), cached: true, memoryCached: true });
  }

  const cacheRef = db.collection('appCache').doc(cacheKey);
  const [latestSnap, visibleCountSnap, cacheSnap] = await Promise.all([
    db.collection('leads').orderBy('updatedAt', 'desc').limit(1).select('updatedAt', 'createdAt').get(),
    visibleBase.count().get(),
    cacheRef.get().catch(() => null),
  ]);
  const latestDoc = latestSnap.docs[0]?.data() || {};
  const latestUpdatedAt = String(latestDoc.updatedAt || latestDoc.createdAt || '');
  const visibleLeadCount = Number(visibleCountSnap.data().count || 0);
  const cached = cacheSnap?.exists ? cacheSnap.data() || {} : {};
  if (
    cached.schema === DASHBOARD_SUMMARY_CACHE_SCHEMA
    && (
      cacheAgeMs(cached) <= DASHBOARD_SUMMARY_CACHE_TTL_MS
      || (cached.latestUpdatedAt === latestUpdatedAt && cached.visibleLeadCount === visibleLeadCount)
    )
  ) {
    const cachedPayload = await readCachedAppPayload(db, cacheKey, cached);
    if (cachedPayload) {
      rememberDashboardPayload(cacheKey, cachedPayload);
      return res.status(200).json({ ...cachedPayload, cached: true });
    }
  }

  const snap = await visibleBase.select(...DASHBOARD_LEAD_FIELDS).get();
  const leads = snap.docs
    .map(compactDashboardLead)
    .filter((lead) => (isLeadManager(user) ? !isDashboardDemoLead(lead) : true))
    .filter((lead) => matchesDashboardFilters(lead, filters))
    .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));

  const payload = {
    leads,
    cached: false,
    generatedAt: new Date().toISOString(),
  };
  rememberDashboardPayload(cacheKey, payload);

  await writeDashboardCache({ db, cacheKey, cacheRef, latestUpdatedAt, visibleLeadCount, payload })
    .catch((error) => {
      console.warn('[DashboardSummary] Cache write failed:', error);
    });

  return res.status(200).json(payload);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const id = String(queryValue(req.query?.id) || req.body?.id || '');

    if (req.method === 'GET' && id === 'publicCms') {
      const forceRefresh = queryValue(req.query?.fresh) === '1';
      const cachedSnapshot = await readCachedPublicCmsSnapshot(forceRefresh).catch((error) => {
        console.warn('[PublicCMS] Cannot read Firestore public CMS:', error);
        return null;
      });
      if (cachedSnapshot) {
        if (forceRefresh) {
          res.setHeader?.('Cache-Control', PUBLIC_CMS_NO_STORE_HEADER);
        } else {
          res.setHeader?.('Cache-Control', cachedSnapshot.cache === 'refreshed' ? PUBLIC_CMS_CACHE_HEADER : PUBLIC_CMS_MEMORY_CACHE_HEADER);
          res.setHeader?.('Vercel-Cache-Tag', PUBLIC_CONTENT_CACHE_TAG);
        }
        res.setHeader?.('X-Public-CMS-Source', forceRefresh ? 'fresh' : cachedSnapshot.cache);
        return res.status(200).json(cachedSnapshot.snapshot);
      }

      res.setHeader?.('Cache-Control', PUBLIC_CMS_NO_STORE_HEADER);
      res.setHeader?.('X-Public-CMS-Source', 'unavailable');
      return res.status(503).json({ error: 'Public CMS snapshot is unavailable.' });
    }

    if ((req.method === 'PUT' || req.method === 'PATCH') && id === 'publicCms') {
      const user = await requireActiveUser(req);
      if (!canManageCms(user)) throw new Error('Only CMS users can publish public CMS snapshots');

      invalidatePublicCmsCache();
      clearPublicSeoCaches();
      // Chỉ nạp khi cần để các lượt GET công khai không tốn thêm thời gian khởi động.
      const { invalidateByTag } = await import('@vercel/functions');
      await invalidateByTag(PUBLIC_CONTENT_CACHE_TAG);
      res.setHeader?.('Cache-Control', PUBLIC_CMS_NO_STORE_HEADER);
      res.setHeader?.('X-Public-CMS-Source', 'firestore');
      return res.status(200).json({
        id: 'publicCms',
        ok: true,
        source: 'firestore',
        publishedAt: new Date().toISOString(),
      });
    }

    if (req.method === 'GET' && id === 'sitemap') {
      return sendSitemap(req as Parameters<typeof sendSitemap>[0], res);
    }

    if (req.method === 'GET' && id === 'blogPage') {
      return sendBlogPage(req as Parameters<typeof sendBlogPage>[0], res);
    }

    if (req.method === 'GET' && id === 'publicBlogPosts') {
      return sendPublicBlogPosts(req as Parameters<typeof sendPublicBlogPosts>[0], res);
    }

    if (req.method === 'GET' && id === 'publicBlogPost') {
      return sendPublicBlogPost(req as Parameters<typeof sendPublicBlogPost>[0], res);
    }

    if (id === 'bulkAutoAssignNewLeads' && req.method === 'POST') {
      return res.status(410).json({ error: 'Auto chia lead đã được tắt. Vui lòng phân lead thủ công bằng tài khoản Admin hoặc Manager.' });
    }

    if (id === 'leadPage' && req.method === 'GET') {
      return await readLeadNumberedPage(req, res);
    }

    if (id === 'leadStatusCounts' && req.method === 'GET') {
      return await readLeadStatusCounts(req, res);
    }

    if (id === 'leadDatabaseSummary' && req.method === 'GET') {
      return await readLeadDatabaseSummary(req, res);
    }

    if (id === 'leadAssignmentPage' && req.method === 'GET') {
      return await readLeadAssignmentPage(req, res);
    }

    if (id === 'dashboardSummary' && req.method === 'GET') {
      return await readDashboardSummary(req, res);
    }

    if (id === 'leadImport' && req.method === 'POST') {
      return await leadImportHandler(
        req as Parameters<typeof leadImportHandler>[0],
        res as Parameters<typeof leadImportHandler>[1],
      );
    }

    const field = configFields[id];
    if (!field) return res.status(400).json({ error: 'Invalid config id' });
    const user = await requireActiveUser(req);

    const db = adminDb();
    const ref = db.collection('appConfig').doc(id);

    if (req.method === 'GET') {
      if (!canReadAppConfig(id, user)) throw new Error('Only admin or manager can read this app config');
      const snap = await ref.get();
      return res.status(200).json({ id, ...(snap.exists ? snap.data() : {}) });
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      requireManagerAccess(user);
      const value = req.body?.[field];
      if (!Array.isArray(value)) return res.status(400).json({ error: `Missing ${field} array` });
      const payload = { [field]: value, updatedAt: new Date().toISOString() };
      await ref.set(payload, { merge: true });
      return res.status(200).json({ id, ...payload });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : 'Forbidden' });
  }
}
