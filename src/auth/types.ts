export interface AuthUser {
  username: string;
  displayName: string;
  role: string;
}

export interface AuthSessionState {
  authenticated: boolean;
  user: AuthUser | null;
  devFallbackActive?: boolean;
  authConfigured?: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * Clean auth adapter contract.
 * v1.0.0 uses `localAuthAdapter` (env-configured credentials + signed HttpOnly cookie).
 * v1.1 can drop in `supabaseAuthAdapter` implementing this exact interface.
 */
export interface AuthAdapter {
  getSession: () => Promise<AuthSessionState>;
  signIn: (credentials: LoginCredentials) => Promise<AuthUser>;
  signOut: () => Promise<void>;
}
