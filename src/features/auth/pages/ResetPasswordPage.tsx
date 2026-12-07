import { useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { SplitAuthLayout } from "@/components/layout";
import { Alert, Button, PasswordInput, useToast } from "@/components/ui";
import { useForm, type FormValidators } from "@/hooks";
import { authService } from "@/services/auth.service";
import {
  composeValidators,
  matchField,
  minLength,
  required,
} from "@/utils/validators";
import { ShowcasePanel } from "../components/ShowcasePanel";
import { useAuthAction } from "../hooks/useAuthAction";

interface ResetValues {
  password: string;
  confirmPassword: string;
}

const VALIDATORS: FormValidators<ResetValues> = {
  password: composeValidators(
    required("New password is required"),
    minLength(8, "Password must be at least 8 characters"),
  ),
  confirmPassword: composeValidators(
    required("Please confirm your new password"),
    matchField<ResetValues>("password", "Passwords do not match"),
  ),
};

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const token = searchParams.get("token") ?? "preview-token";

  const { execute, error, isPending } = useAuthAction(
    authService.resetPassword,
  );

  const onSubmit = useCallback(
    async (values: ResetValues) => {
      const result = await execute(token, values.password);
      if (result?.updated) {
        notify({
          tone: "success",
          title: "Password updated",
          description: "You can now sign in with your new password.",
        });
        navigate("/login", { replace: true });
      }
    },
    [execute, navigate, notify, token],
  );

  const { values, errors, isSubmitting, handlers, handleSubmit } =
    useForm<ResetValues>({
      initialValues: { password: "", confirmPassword: "" },
      validators: VALIDATORS,
      onSubmit,
    });

  return (
    <SplitAuthLayout
      title="Set new password"
      subtitle="Choose a strong password of at least 8 characters to protect your account."
      aside={<ShowcasePanel />}
      footer={
        <Link
          to="/login"
          className="font-medium text-ink-muted transition-colors hover:text-ink"
        >
          Return to sign in
        </Link>
      }
    >
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_14px_40px_-22px_rgba(23,21,19,0.16)] sm:p-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          {error && <Alert tone="error">{error}</Alert>}

          <PasswordInput
            name="password"
            label="New password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            required
            disabled={isSubmitting || isPending}
            value={values.password}
            error={errors.password}
            onChange={handlers.password.onChange}
            onBlur={handlers.password.onBlur}
            leftAdornment={<Lock className="h-4 w-4" />}
          />

          <PasswordInput
            name="confirmPassword"
            label="Confirm new password"
            placeholder="Re-enter new password"
            autoComplete="new-password"
            required
            disabled={isSubmitting || isPending}
            value={values.confirmPassword}
            error={errors.confirmPassword}
            onChange={handlers.confirmPassword.onChange}
            onBlur={handlers.confirmPassword.onBlur}
            leftAdornment={<Lock className="h-4 w-4" />}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting || isPending}
            loadingText="Updating password..."
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Update password
          </Button>
        </form>
      </div>
    </SplitAuthLayout>
  );
}

export default ResetPasswordPage;
