import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { adminEmails, auth, db, isFirebaseConfigured } from '@/lib/firebase';
import type { AdminUser } from '@/types/user';

const LEGACY_USER_KEY = 'metta_internal_admin';
const SESSION_CACHE_KEYS = [
  LEGACY_USER_KEY,
  'metta_leads',
  'metta_lead_activities',
  'metta_appointments',
  'metta_sales_manual_tasks',
];

let activeAdminUser: AdminUser | null = null;

function rememberUser(user: AdminUser | null) {
  activeAdminUser = user;
  return user;
}

function makeUser(uid: string, email: string, displayName?: string, role: AdminUser['role'] = 'sales'): AdminUser {
  return {
    id: uid,
    fullName: displayName || email.split('@')[0],
    email,
    role,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function isAdminEmail(email: string) {
  return !adminEmails.length || adminEmails.includes(email.toLowerCase().trim());
}

async function loadOrCreateUserProfile(uid: string, email: string, displayName?: string, fallbackRole: AdminUser['role'] = 'sales') {
  const emailNorm = email.toLowerCase().trim();
  if (db) {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref).catch(() => null);
    if (snap?.exists()) {
      const profile = { id: uid, ...snap.data() } as AdminUser;
      if (!profile.active) throw new Error('Tài khoản này đang bị khóa.');
      return profile;
    }
    const user = makeUser(uid, emailNorm, displayName, fallbackRole);
    await setDoc(ref, user).catch(() => {});
    return user;
  }
  return makeUser(uid, emailNorm, displayName, fallbackRole);
}

async function loginWithAdminToken(email: string, password: string) {
  if (!auth) throw new Error('Firebase Auth chưa được cấu hình.');
  const response = await fetch('/api/admin-login-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const payload = await response.json().catch(() => ({})) as { token?: string; error?: string };
  if (!response.ok || !payload.token) {
    throw new Error(payload.error || 'Không tạo được phiên đăng nhập Firebase.');
  }
  const credential = await signInWithCustomToken(auth, payload.token);
  return rememberUser(await loadOrCreateUserProfile(
    credential.user.uid,
    credential.user.email || email,
    credential.user.displayName || undefined,
    'admin',
  ));
}

export async function login(email: string, password: string) {
  const emailNorm = email.toLowerCase().trim();

  if (isFirebaseConfigured && auth) {
    // Email admin/bootstrap: xac thuc qua server endpoint - mat khau chi kiem tra phia
    // server (ADMIN_PASSWORD), KHONG con nhung vao bundle client. Neu khong khop master
    // password thi roi xuong dang nhap Firebase thuong ben duoi.
    if (isAdminEmail(emailNorm)) {
      try {
        return await loginWithAdminToken(emailNorm, password);
      } catch {
        /* khong phai master password -> thu signInWithEmailAndPassword */
      }
    }

    try {
      const credential = await signInWithEmailAndPassword(auth, emailNorm, password);
      const userEmail = (credential.user.email || '').toLowerCase();
      const fallbackRole: AdminUser['role'] = isAdminEmail(userEmail) ? 'admin' : 'sales';
      return rememberUser(await loadOrCreateUserProfile(
        credential.user.uid,
        userEmail,
        credential.user.displayName || undefined,
        fallbackRole,
      ));
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        throw new Error('Sai email hoặc mật khẩu.');
      }
      throw new Error('Đăng nhập thất bại: ' + (error instanceof Error ? error.message : code));
    }
  }

  throw new Error('Chưa cấu hình Firebase Auth.');
}

export async function changeCurrentPassword(currentPassword: string, newPassword: string) {
  if (!isFirebaseConfigured || !auth) throw new Error('Chưa cấu hình Firebase Auth.');
  const firebaseUser = auth.currentUser;
  const email = firebaseUser?.email;
  if (!firebaseUser || !email) throw new Error('Bạn cần đăng nhập lại để đổi mật khẩu.');
  if (!currentPassword || !newPassword) throw new Error('Vui lòng nhập đủ mật khẩu hiện tại và mật khẩu mới.');
  const credential = EmailAuthProvider.credential(email, currentPassword);
  await reauthenticateWithCredential(firebaseUser, credential);
  await updatePassword(firebaseUser, newPassword);
}

export function currentUser() {
  return activeAdminUser;
}

async function profileFromFirebaseUser(firebaseUser: User) {
  const email = (firebaseUser.email || '').toLowerCase().trim();
  const fallbackRole: AdminUser['role'] = isAdminEmail(email) ? 'admin' : 'sales';
  return loadOrCreateUserProfile(
    firebaseUser.uid,
    email,
    firebaseUser.displayName || undefined,
    fallbackRole,
  );
}

export function subscribeAuthProfile(
  onChange: (user: AdminUser | null) => void,
  onError?: (error: unknown) => void,
) {
  if (!isFirebaseConfigured || !auth) {
    rememberUser(null);
    onChange(null);
    return () => {};
  }

  let disposed = false;
  const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
    if (!firebaseUser) {
      rememberUser(null);
      onChange(null);
      return;
    }

    void profileFromFirebaseUser(firebaseUser)
      .then((profile) => {
        if (disposed) return;
        rememberUser(profile);
        onChange(profile);
      })
      .catch((error) => {
        if (disposed) return;
        rememberUser(null);
        onError?.(error);
        onChange(null);
      });
  }, (error) => {
    rememberUser(null);
    onError?.(error);
    onChange(null);
  });

  return () => {
    disposed = true;
    unsubscribe();
  };
}

function waitForFirebaseUser(timeoutMs: number) {
  if (!isFirebaseConfigured || !auth) return Promise.resolve<User | null>(null);
  const firebaseAuth = auth;
  if (firebaseAuth.currentUser) return Promise.resolve(firebaseAuth.currentUser);

  return new Promise<User | null>((resolve) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unsubscribe = () => {};
    const finish = (user: User | null) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      unsubscribe();
      resolve(user);
    };
    unsubscribe = onAuthStateChanged(firebaseAuth, (user) => finish(user), () => finish(null));
    timer = setTimeout(() => finish(firebaseAuth.currentUser), timeoutMs);
  });
}

export async function authToken(timeoutMs = 8000) {
  const firebaseUser = await waitForFirebaseUser(timeoutMs);
  const token = await firebaseUser?.getIdToken().catch(() => '');
  if (!token) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  return token;
}

export async function logout() {
  SESSION_CACHE_KEYS.forEach((key) => localStorage.removeItem(key));
  rememberUser(null);
  if (isFirebaseConfigured && auth) await signOut(auth).catch(() => {});
}
