import { useCallback, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SplitAuthLayout } from "@/components/layout";
import { Alert, useToast } from "@/components/ui";
import type { AuthSession } from "@/services/auth.service";
import { LoginForm } from "../components/LoginForm";
import { ShowcasePanel } from "../components/ShowcasePanel";
import { useAuthActions } from "../context/AuthContext";

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useAuthActions();
  const { notify } = useToast();
  const [notice] = useState<string | null>(null);

  const redirectTo = (location.state as LocationState | null)?.from ?? "/";

  const handleSuccess = useCallback(
    (authenticatedSession: AuthSession) => {
      setSession(authenticatedSession);
      notify({
        tone: "success",
        title: `Welcome back, ${authenticatedSession.user.name}`,
        description: "Your Atelier session is now active.",
      });
      navigate(redirectTo, { replace: true });
    },
    [navigate, notify, redirectTo, setSession],
  );

  const handleForgotPassword = useCallback(() => {
    navigate("/forgot-password");
  }, [navigate]);

  return (
    <SplitAuthLayout
      title="Welcome back"
      subtitle="Sign in to access your bag, saved pieces, and member-only releases."
      aside={<ShowcasePanel />}
      topAction={
        <Link
          to="/shop"
          className="text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          Continue as guest →
        </Link>
      }
      footer={
        <p className="text-ink-muted">
          New to ShopEasy?{" "}
          <Link
            to="/register"
            className="font-semibold text-ink underline underline-offset-4 decoration-border-strong transition-colors hover:decoration-ink"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {notice && (
        <Alert tone="info" className="mb-4">
          {notice}
        </Alert>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_14px_40px_-22px_rgba(23,21,19,0.16)] sm:p-7">
        <LoginForm
          onSuccess={handleSuccess}
          onForgotPassword={handleForgotPassword}
        />
      </div>
    </SplitAuthLayout>
  );
}

export default LoginPage;
