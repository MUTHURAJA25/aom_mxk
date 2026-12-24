import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { getSession } from '@/lib/session';

/** Port the local backend (apps/api/docker-compose.local.yml) listens on. */
const DEV_API_PORT = 8001;

/**
 * Where the backend lives. Set EXPO_PUBLIC_API_URL (e.g. in a .env file) to override.
 * Otherwise, in development, use the machine running the Expo dev server: its LAN IP
 * works from a phone and from the Android emulator alike.
 */
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (devHost) return `http://${devHost}:${DEV_API_PORT}`;

  return Platform.OS === 'android'
    ? `http://10.0.2.2:${DEV_API_PORT}`
    : `http://localhost:${DEV_API_PORT}`;
}

export const API_BASE_URL = `${resolveBaseUrl()}/api/v1`;

const TIMEOUT_MS = 15000;

/** A failed API call. `status` is 0 when the server couldn't be reached. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Bearer token to send; defaults to the signed-in session's. */
  token?: string;
};

/** Calls the backend and returns the parsed JSON body, or throws an ApiError. */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, token = getSession()?.token }: Options = {},
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  } finally {
    clearTimeout(timeout);
  }

  const json = await response.json().catch(() => null);
  // The API answers { status: false, message } on errors, sometimes with a 2xx code.
  if (!response.ok || json?.status === false) {
    const message =
      typeof json?.message === 'string' ? json.message : 'Something went wrong. Try again.';
    throw new ApiError(message, response.status);
  }
  return json as T;
}
