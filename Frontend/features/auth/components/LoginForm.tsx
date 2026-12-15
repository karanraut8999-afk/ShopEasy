import { memo, useCallback, useMemo, useState } from "react";
import { ArrowRight, Lock, Mail } from "lucide-react";
import {
  Alert,
  Button,
  Checkbox,
  Divider,
  Input,
  PasswordInput,
} from "@/components/ui";
import { useForm, type FormValidators } from "@/hooks";
import {
  authService,
  type AuthSession,
  type SocialProvider,
} from "@/services/auth.service";
import {
  composeValidators,
  email,
  minLength,
  required,
} from "@/utils/validators";
import { useAuthAction } from "../hooks/useAuthAction";
import { SocialAuthButtons } from "./SocialAuthButtons";

interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

const INITIAL_VALUES: LoginFormValues = {
  email: "",
  password: "",
  rememberMe: true,
};

const VALIDATORS: FormValidators<LoginFormValues> = {
  email: composeValidators(
    required("Email address is required"),
    email("Enter a valid email like name@domain.com"),
  ),
  password: composeValidators(
    required("Password is required"),
    minLength(8, "Password must be at least 8 characters"),
  ),
};

export interface LoginFormProps {
  onSuccess: (session: AuthSession) => void;
  onForgotPassword?: () => void;
}

export const LoginForm = memo(function LoginForm({
  onSuccess,
  onForgotPassword,
}: LoginFormProps) {
  const [socialProvider, setSocialProvider] = useState<SocialProvider | null>(
    null,
  );

  const {
    execute: executeLogin,
    error: authError,
    isPending: isLoginPending,
    clearError,
  } = useAuthAction(authService.login);

  const {
    execute: executeSocialLogin,
    error: socialError,
    clearError: clearSocialError,
  } = useAuthAction(authService.loginWithSocial);

  const handleLoginSubmit = useCallback(
    async (formValues: LoginFormValues) => {
      clearSocialError();
      const session = await executeLogin({
        email: formValues.email,
        password: formValues.password,
        rememberMe: formValues.rememberMe,
      });
      if (session) {
        onSuccess(session);
      }
    },
    [clearSocialError, executeLogin, onSuccess],
  );

  const { values, errors, isSubmitting, handlers, handleSubmit } =
    useForm<LoginFormValues>({
      initialValues: INITIAL_VALUES,
      validators: VALIDATORS,
      onSubmit: handleLoginSubmit,
    });

  const handleSocialSelect = useCallback(
    async (provider: SocialProvider) => {
      clearError();
      setSocialProvider(provider);
      try {
        const session = await executeSocialLogin(provider);
        if (session) {
          onSuccess(session);
        }
      } finally {
        setSocialProvider(null);
      }
    },
    [clearError, executeSocialLogin, onSuccess],
  );

  const isBusy = isSubmitting || isLoginPending || socialProvider !== null;
  const activeError = authError ?? socialError;

  const forgotPasswordAction = useMemo(
    () => (
      <button
        type="button"
        onClick={onForgotPassword}
        className="text-xs font-medium text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline cursor-pointer"
      >
        Forgot password?
      </button>
    ),
    [onForgotPassword],
  );

  return (
    <div className="flex flex-col gap-5">
      {activeError && (
        <Alert tone="error" title="Sign in unsuccessful">
          {activeError}
        </Alert>
      )}

      <SocialAuthButtons
        activeProvider={socialProvider}
        disabled={isSubmitting || isLoginPending}
        onSelectProvider={handleSocialSelect}
      />

      <Divider label="or continue with email" />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          name="email"
          type="email"
          label="Email address"
          placeholder="you@domain.com"
          autoComplete="email"
          inputMode="email"
          required
          disabled={isBusy}
          value={values.email}
          error={errors.email}
          onChange={handlers.email.onChange}
          onBlur={handlers.email.onBlur}
          leftAdornment={<Mail className="h-4 w-4" />}
        />

        <PasswordInput
          name="password"
          label="Password"
          labelExtra={forgotPasswordAction}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          disabled={isBusy}
          value={values.password}
          error={errors.password}
          onChange={handlers.password.onChange}
          onBlur={handlers.password.onBlur}
          leftAdornment={<Lock className="h-4 w-4" />}
        />

        <div className="flex items-center justify-between pt-0.5">
          <Checkbox
            name="rememberMe"
            label="Keep me signed in for 30 days"
            disabled={isBusy}
            checked={values.rememberMe}
            onChange={handlers.rememberMe.onChange}
            onBlur={handlers.rememberMe.onBlur}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting || isLoginPending}
          loadingText="Signing in..."
          rightIcon={<ArrowRight className="h-4 w-4" />}
          className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
        >
          Sign in to ShopEasy
        </Button>
      </form>
    </div>
  );
});
