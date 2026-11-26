const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export class ApiAuthError extends Error {
  constructor(message = 'Sign in required.') {
    super(message);
    this.name = 'ApiAuthError';
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    ...init,
  });

  if (res.status === 401) {
    throw new ApiAuthError('Not signed in.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}
