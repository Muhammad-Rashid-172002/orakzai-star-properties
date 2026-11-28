import { useSyncExternalStore } from 'react';
import { getDB, site } from './store';

/**
 * DEMO AUTHENTICATION ONLY.
 * Credentials are checked in the browser against demo data. This is NOT secure and must be
 * replaced with a real identity provider (e.g. Supabase Auth / Firebase Auth) before production.
 */
const KEY = 'osp_admin_session';
const ls = new Set<() => void>();
const read = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
let session = read();
const emit = () => ls.forEach((l) => l());

export function login(email: string, password: string) {
  const a = getDB().admin;
  if (email.trim().toLowerCase() === a.email.toLowerCase() && password === a.password) {
    session = JSON.stringify({ email: a.email, at: Date.now() });
    try { localStorage.setItem(KEY, session); } catch { /* ignore */ }
    site.log('Admin signed in');
    emit();
    return true;
  }
  return false;
}
export function logout() {
  session = null;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  emit();
}
export function useSession() {
  return useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l); }, () => session, () => session);
}
