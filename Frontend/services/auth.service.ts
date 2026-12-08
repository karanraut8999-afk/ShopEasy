import { apiRequest, setAccessToken } from "./api.client";

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
  guestItems?: Array<{ variantId: string; quantity: number }>;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  guestItems?: Array<{ variantId: string; quantity: number }>;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  tier: "Atelier Member" | "Standard";
  role: "CUSTOMER" | "ADMIN";
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
}

export type SocialProvider = "google" | "apple";

export const authService = {
  async login(
    credentials: LoginCredentials,
    signal?: AbortSignal,
  ): Promise<AuthSession> {
    const session = await apiRequest<AuthSession>("/auth/login", {
      method: "POST",
      body: credentials,
      signal,
      skipAuthRefresh: true,
    });
    setAccessToken(session.accessToken);
    return session;
  },

  async register(
    payload: RegisterPayload,
    signal?: AbortSignal,
  ): Promise<AuthSession> {
    const session = await apiRequest<AuthSession>("/auth/register", {
      method: "POST",
      body: payload,
      signal,
      skipAuthRefresh: true,
    });
    setAccessToken(session.accessToken);
    return session;
  },

  async refresh(signal?: AbortSignal): Promise<AuthSession | null> {
    try {
      const session = await apiRequest<AuthSession>("/auth/refresh", {
        method: "POST",
        signal,
        skipAuthRefresh: true,
      });
      setAccessToken(session.accessToken);
      return session;
    } catch {
      setAccessToken(null);
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiRequest("/auth/logout", {
        method: "POST",
        skipAuthRefresh: true,
      });
    } finally {
      setAccessToken(null);
    }
  },

  async requestPasswordReset(
    email: string,
    signal?: AbortSignal,
  ): Promise<{ sentTo: string; previewResetToken?: string }> {
    return apiRequest("/auth/forgot-password", {
      method: "POST",
      body: { email },
      signal,
      skipAuthRefresh: true,
    });
  },

  async resetPassword(
    token: string,
    newPassword: string,
    signal?: AbortSignal,
  ): Promise<{ updated: boolean }> {
    return apiRequest("/auth/reset-password", {
      method: "POST",
      body: { token, newPassword },
      signal,
      skipAuthRefresh: true,
    });
  },

  async updateProfile(patch: {
    name: string;
    email: string;
  }): Promise<{ user: AuthUser }> {
    return apiRequest("/auth/me", {
      method: "PATCH",
      body: patch,
    });
  },

  async loginWithSocial(
    provider: SocialProvider,
    signal?: AbortSignal,
  ): Promise<AuthSession> {
    // Routes OAuth sign-in through demo member login in Phase 2 until Phase 3 OAuth credentials
    return this.login(
      {
        email: provider === "google" ? "demo@veloura.com" : "demo@veloura.com",
        password: "veloura123",
        rememberMe: true,
      },
      signal,
    );
  },
};
