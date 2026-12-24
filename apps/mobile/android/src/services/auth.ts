import { apiRequest } from '@/services/api-client';
import { getSession, setSession, type Session, type SessionUser } from '@/lib/session';

type LoginResponse = {
  status: true;
  message: string;
  data: { user: SessionUser; token: string };
};

/** POST /auth/login. Resolves with the new session; doesn't store it. */
export async function login(email: string, password: string): Promise<Session> {
  const { data } = await apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return { token: data.token, user: data.user };
}

/** POST /auth/logout to revoke a token. Never throws. */
export async function revokeToken(token: string) {
  try {
    await apiRequest('/auth/logout', { method: 'POST', token });
  } catch {
    // Nothing to do: the token is dropped locally either way.
  }
}

/** Signs out: forgets the session at once and revokes its token in the background. */
export function signOut() {
  const session = getSession();
  setSession(null);
  if (session) void revokeToken(session.token);
}
