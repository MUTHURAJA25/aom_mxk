import { useSyncExternalStore } from 'react';

export type Role = 'admin' | 'internal' | 'user';

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
};

export type Session = { token: string; user: SessionUser };

// Kept in memory only: the user signs in again after the app is restarted.
// TODO: persist the token (e.g. expo-secure-store) once "stay signed in" is wanted.
let session: Session | null = null;
const listeners = new Set<() => void>();

export function getSession() {
  return session;
}

export function setSession(next: Session | null) {
  session = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The signed-in session, re-rendering when it changes. */
export function useSession() {
  return useSyncExternalStore(subscribe, getSession);
}
