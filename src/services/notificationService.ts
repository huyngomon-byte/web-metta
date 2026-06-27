import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import type { Lead } from '@/types/crm';
import type { AppNotification } from '@/types/notification';

const USE_FIREBASE = isFirebaseConfigured && !!db;
const COL_NOTIFICATIONS = 'appNotifications';
const COL_COUNTERS = 'notificationCounters';
const NOTIFICATION_LIST_LIMIT = 20;

let cachedNotifications: AppNotification[] = [];
const cachedUnreadCounts = new Map<string, number>();
const missingUnreadCounterUsers = new Set<string>();

function now() {
  return new Date().toISOString();
}

function dispatchUpdate() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('metta-notifications-updated'));
}

function dispatchRealtimeError(message: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('metta-realtime-error', { detail: message }));
}

function dispatchRealtimeOk() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('metta-realtime-ok'));
}

function readAll(): AppNotification[] {
  return cachedNotifications;
}

function unreadForUser(userId: string) {
  return readAll().filter((item) => item.userId === userId && !item.read).length;
}

function rememberUnreadCount(userId: string, count: number) {
  cachedUnreadCounts.set(userId, Math.max(0, Math.round(count || 0)));
}

function counterRef(userId: string) {
  return doc(db!, COL_COUNTERS, userId);
}

function writeAll(items: AppNotification[]) {
  cachedNotifications = items
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 200);
  if (!USE_FIREBASE) {
    new Set(cachedNotifications.map((item) => item.userId).filter(Boolean)).forEach((userId) => {
      rememberUnreadCount(userId, unreadForUser(userId));
    });
  }
  dispatchUpdate();
}

function leadUrl(leadId: string) {
  return `/crm/leads?view=kanban&leadId=${encodeURIComponent(leadId)}`;
}

function normalizeNotification(input: Partial<AppNotification>): AppNotification {
  return {
    id: String(input.id || `noti-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`),
    type: input.type || 'admin_digest',
    userId: String(input.userId || ''),
    title: String(input.title || ''),
    body: String(input.body || ''),
    leadId: input.leadId,
    url: input.url,
    read: Boolean(input.read),
    createdAt: input.createdAt || now(),
  };
}

function mergeCachedForUser(userId: string, items: AppNotification[]) {
  writeAll([
    ...items,
    ...cachedNotifications.filter((item) => item.userId !== userId),
  ]);
}

async function writeRemote(notification: AppNotification) {
  if (!USE_FIREBASE) {
    writeAll([notification, ...readAll()]);
    return;
  }
  const batch = writeBatch(db!);
  batch.set(doc(db!, COL_NOTIFICATIONS, notification.id), notification);
  if (!notification.read && notification.userId) {
    batch.set(counterRef(notification.userId), {
      userId: notification.userId,
      unreadCount: increment(1),
      updatedAt: now(),
    }, { merge: true });
  }
  await batch.commit();
}

async function writeCounterCount(userId: string, count: number) {
  if (!USE_FIREBASE || !userId) return;
  const batch = writeBatch(db!);
  batch.set(counterRef(userId), {
    userId,
    unreadCount: Math.max(0, Math.round(count || 0)),
    updatedAt: now(),
  }, { merge: true });
  await batch.commit();
}

export const notificationService = {
  subscribeUnreadCounter: (userId: string | undefined, callback: (count: number) => void, onError?: (error: unknown) => void): Unsubscribe => {
    if (!userId) {
      callback(0);
      return () => {};
    }

    if (!USE_FIREBASE) {
      const count = unreadForUser(userId);
      rememberUnreadCount(userId, count);
      callback(count);
      return () => {};
    }

    return onSnapshot(counterRef(userId), (snap) => {
      dispatchRealtimeOk();
      if (snap.exists()) {
        missingUnreadCounterUsers.delete(userId);
      } else {
        missingUnreadCounterUsers.add(userId);
      }
      const count = Number(snap.data()?.unreadCount || 0);
      rememberUnreadCount(userId, Number.isFinite(count) ? count : 0);
      callback(notificationService.getUnreadCount(userId));
    }, (error) => {
      console.warn('[Notifications] Counter realtime listener failed:', error);
      dispatchRealtimeError('Notification counter realtime đang fallback');
      onError?.(error);
      callback(notificationService.getUnreadCount(userId));
    });
  },

  subscribeForUser: (userId: string | undefined, callback: (items: AppNotification[]) => void, onError?: (error: unknown) => void): Unsubscribe => {
    if (!userId) {
      callback([]);
      return () => {};
    }

    if (!USE_FIREBASE) {
      callback(notificationService.getForUser(userId));
      return () => {};
    }

    const notificationQuery = query(
      collection(db!, COL_NOTIFICATIONS),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(20),
    );

    return onSnapshot(notificationQuery, (snap) => {
      dispatchRealtimeOk();
      const items = snap.docs
        .map((item) => normalizeNotification({ id: item.id, ...item.data() }))
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      mergeCachedForUser(userId, items);
      callback(items);
    }, (error) => {
      console.warn('[Notifications] Realtime listener failed:', error);
      dispatchRealtimeError('Notification realtime đang fallback');
      onError?.(error);
      callback(notificationService.getForUser(userId));
    });
  },

  getUnreadCount: (userId?: string) => {
    if (!userId) return 0;
    return cachedUnreadCounts.get(userId) ?? unreadForUser(userId);
  },

  getForUser: (userId?: string) => {
    if (!userId) return [];
    return readAll()
      .filter((item) => item.userId === userId)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  },

  getRecentForUser: async (userId?: string, pageSize = NOTIFICATION_LIST_LIMIT) => {
    if (!userId) return [];
    const safeLimit = Math.max(1, Math.min(50, Math.round(pageSize)));
    if (!USE_FIREBASE) return notificationService.getForUser(userId).slice(0, safeLimit);

    const snap = await getDocs(query(
      collection(db!, COL_NOTIFICATIONS),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(safeLimit),
    ));
    const items = snap.docs
      .map((item) => normalizeNotification({ id: item.id, ...item.data() }))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    mergeCachedForUser(userId, items);
    const visibleUnread = items.filter((item) => !item.read).length;
    const syncedUnread = Math.max(visibleUnread, notificationService.getUnreadCount(userId));
    if (missingUnreadCounterUsers.has(userId) || visibleUnread > notificationService.getUnreadCount(userId)) {
      missingUnreadCounterUsers.delete(userId);
      rememberUnreadCount(userId, syncedUnread);
      void writeCounterCount(userId, syncedUnread).catch((error) => {
        console.warn('[Notifications] Could not sync notification counter:', error);
      });
    }
    return items;
  },

  notifyLeadAssigned: (lead: Pick<Lead, 'id' | 'fullName' | 'studentName' | 'parentName' | 'phone'>, salesId: string, assignedByName?: string, auto = false) => {
    if (!salesId || !lead.id) return null;
    const leadName = lead.studentName || lead.fullName || lead.parentName || lead.phone || 'Lead mới';
    const notification: AppNotification = {
      id: `noti-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'lead_assigned',
      userId: salesId,
      title: auto ? 'Lead mới được auto assign' : 'Lead mới được phân cho bạn',
      body: `${leadName}${assignedByName ? ` - ${assignedByName}` : ''}`,
      leadId: lead.id,
      url: leadUrl(lead.id),
      read: false,
      createdAt: now(),
    };
    void writeRemote(notification).catch((error) => {
      console.warn('[Notifications] Could not save notification:', error);
      writeAll([notification, ...readAll()]);
    });
    return notification;
  },

  markRead: (id: string) => {
    const existing = readAll();
    const target = existing.find((item) => item.id === id);
    const targetUserId = target && !target.read ? target.userId : '';
    const next = existing.map((item) => (item.id === id ? { ...item, read: true } : item));
    if (targetUserId) rememberUnreadCount(targetUserId, notificationService.getUnreadCount(targetUserId) - 1);
    writeAll(next);
    if (USE_FIREBASE) {
      void (async () => {
        const batch = writeBatch(db!);
        batch.update(doc(db!, COL_NOTIFICATIONS, id), { read: true });
        if (targetUserId) {
          batch.set(counterRef(targetUserId), {
            userId: targetUserId,
            unreadCount: notificationService.getUnreadCount(targetUserId),
            updatedAt: now(),
          }, { merge: true });
        }
        await batch.commit();
      })().catch((error) => {
        console.warn('[Notifications] Could not mark notification read:', error);
      });
    }
    return next;
  },

  markAllRead: (userId?: string) => {
    if (!userId) return [];
    const next = readAll().map((item) => (item.userId === userId ? { ...item, read: true } : item));
    rememberUnreadCount(userId, 0);
    writeAll(next);
    if (USE_FIREBASE) {
      void (async () => {
        const snap = await getDocs(query(collection(db!, COL_NOTIFICATIONS), where('userId', '==', userId)));
        const batch = writeBatch(db!);
        snap.docs
          .filter((item) => normalizeNotification({ id: item.id, ...item.data() }).read === false)
          .slice(0, 450)
          .forEach((item) => batch.update(item.ref, { read: true }));
        batch.set(counterRef(userId), {
          userId,
          unreadCount: 0,
          updatedAt: now(),
        }, { merge: true });
        await batch.commit();
      })().catch((error) => {
        console.warn('[Notifications] Could not mark all notifications read:', error);
      });
    }
    return next;
  },
};
