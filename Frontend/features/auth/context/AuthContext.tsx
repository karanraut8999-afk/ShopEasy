import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { setAccessToken } from "@/services/api.client";
import {
  authService,
  type AuthSession,
  type AuthUser,
} from "@/services/auth.service";

interface AuthStateValue {
  session: AuthSession | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  isAdmin: boolean;
}

interface AuthActionsValue {
  setSession: (session: AuthSession) => void;
  updateUserProfile: (patch: { name: string; email: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthStateContext = createContext<AuthStateValue | null>(null);
const AuthActionsContext = createContext<AuthActionsValue | null>(null);

/**
 * Stores access token strictly in memory (via api.client) and restores
 * session cleanly on startup from the httpOnly refresh cookie.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    authService
      .refresh(controller.signal)
      .then((restored) => {
        if (restored) {
          setSessionState(restored);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsHydrating(false);
        }
      });

    return () => controller.abort();
  }, []);

  const setSession = useCallback((nextSession: AuthSession) => {
    setAccessToken(nextSession.accessToken);
    setSessionState(nextSession);
  }, []);

  const updateUserProfile = useCallback(
    async (patch: { name: string; email: string }) => {
      const { user } = await authService.updateProfile(patch);
      setSessionState((prev) => (prev ? { ...prev, user } : prev));
    },
    [],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setSessionState(null);
  }, []);

  const stateValue = useMemo<AuthStateValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.accessToken),
      isHydrating,
      isAdmin: session?.user.role === "ADMIN",
    }),
    [isHydrating, session],
  );

  const actionsValue = useMemo<AuthActionsValue>(
    () => ({
      setSession,
      updateUserProfile,
      logout,
    }),
    [logout, setSession, updateUserProfile],
  );

  return (
    <AuthStateContext.Provider value={stateValue}>
      <AuthActionsContext.Provider value={actionsValue}>
        {children}
      </AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  );
}

export function useAuthState(): AuthStateValue {
  const ctx = useContext(AuthStateContext);
  if (!ctx) {
    throw new Error("useAuthState must be used within AuthProvider");
  }
  return ctx;
}

export function useAuthActions(): AuthActionsValue {
  const ctx = useContext(AuthActionsContext);
  if (!ctx) {
    throw new Error("useAuthActions must be used within AuthProvider");
  }
  return ctx;
}
