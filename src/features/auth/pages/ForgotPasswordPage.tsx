import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { SplitAuthLayout } from "@/components/layout";
import { Alert, Button, Input } from "@/components/ui";
import { useForm, type FormValidators } from "@/hooks";
import { authService } from "@/services/auth.service";
import { composeValidators, email, required } from "@/utils/validators";
import { ShowcasePanel } from "../components/ShowcasePanel";
import { useAuthAction } from "../hooks/useAuthAction";

interface ForgotValues {
  email: string;
}

const VALIDATORS: FormValidators<ForgotValues> = {
  email: composeValidators(
    required("Email address is required"),
    email("Enter a valid email address"),
  ),
};

export function ForgotPasswordPage() {
  const [sentResult, setSentResult] = useState<{
    sentTo: string;
    previewResetToken?: string;
  } | null>(null);
  const { execute, error, isPending } = useAuthAction(
    authService.requestPasswordReset,
  );

  const onSubmit = useCallback(
    async (values: ForgotValues) => {
      const result = await execute(values.email);
      if (result) {
        setSentResult(result);
      }
    },
    [execute],
  );

  const { values, errors, isSubmitting, handlers, handleSubmit } =
    useForm<ForgotValues>({
      initialValues: { email: "" },
      validators: VALIDATORS,
      onSubmit,
    });

  return (
    <SplitAuthLayout
      title="Reset password"
      subtitle="Enter the email linked to your account and we will send a secure recovery link."
      aside={<ShowcasePanel />}
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to sign in
        </Link>
      }
    >
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_14px_40px_-22px_rgba(23,21,19,0.16)] sm:p-7">
        {sentResult ? (
          <div className="flex flex-col items-start gap-4 animate-fade-slide-up">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Check your inbox
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                If an account exists for{" "}
                <strong className="text-ink">{sentResult.sentTo}</strong>, we
                sent a password reset link that expires in 15 minutes.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 pt-2 sm:flex-row">
              <Link
                to={`/reset-password?token=${encodeURIComponent(sentResult.previewResetToken ?? "preview")}`}
                className="flex-1"
              >
                <Button variant="primary" fullWidth>
                  Open Reset Link
                </Button>
              </Link>
              <Button
                variant="outline"
                fullWidth
                className="flex-1"
                onClick={() => setSentResult(null)}
              >
                Try another email
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            {error && <Alert tone="error">{error}</Alert>}

            <Input
              name="email"
              type="email"
              label="Email address"
              placeholder="you@domain.com"
              autoComplete="email"
              required
              disabled={isSubmitting || isPending}
              value={values.email}
              error={errors.email}
              onChange={handlers.email.onChange}
              onBlur={handlers.email.onBlur}
              leftAdornment={<Mail className="h-4 w-4" />}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting || isPending}
              loadingText="Sending reset link..."
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Send recovery link
            </Button>
          </form>
        )}
      </div>
    </SplitAuthLayout>
  );
}

export default ForgotPasswordPage;
