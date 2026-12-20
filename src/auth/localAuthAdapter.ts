import type { AuthAdapter, AuthSessionState, AuthUser, LoginCredentials } from './types';

export const localAuthAdapter: AuthAdapter = {
  async getSession(): Promise<AuthSessionState> {
    const res = await fetch('/api/auth/me', {
      credentials: 'same-origin',
    });
    if (!res.ok) {
      return { authenticated: false, user: null };
    }
    return (await res.json()) as AuthSessionState;
  },

  async signIn(credentials: LoginCredentials): Promise<AuthUser> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = (await res.json().catch(() => ({}))) as {
      user?: AuthUser;
      error?: string;
    };

    if (!res.ok || !data.user) {
      throw new Error(data.error || 'Unable to sign in. Check your credentials.');
    }

    return data.user;
  },

  async signOut(): Promise<void> {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
  },
};
