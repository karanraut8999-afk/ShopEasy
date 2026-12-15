import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { SplitAuthLayout } from "@/components/layout";
import {
  Alert,
  Button,
  Checkbox,
  Divider,
  Input,
  PasswordInput,
  useToast,
} from "@/components/ui";
import { useForm, type FormValidators } from "@/hooks";
import { authService, type SocialProvider } from "@/services/auth.service";
import {
  composeValidators,
  email,
  matchField,
  minLength,
  required,
} from "@/utils/validators";
import { ShowcasePanel } from "../components/ShowcasePanel";
import { SocialAuthButtons } from "../components/SocialAuthButtons";
import { useAuthActions } from "../context/AuthContext";
import { useAuthAction } from "../hooks/useAuthAction";
import { useCartState } from "@/features/cart/context/CartContext";

interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

const INITIAL_VALUES: RegisterFormValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptTerms: true,
};

const VALIDATORS: FormValidators<RegisterFormValues> = {
  fullName: composeValidators(
    required("Full name is required"),
    minLength(2, "Enter at least 2 characters"),
  ),
  email: composeValidators(
    required("Email address is required"),
    email("Enter a valid email address"),
  ),
  password: composeValidators(
    required("Password is required"),
    minLength(8, "Password must be at least 8 characters"),
  ),
  confirmPassword: composeValidators(
    required("Please confirm your password"),
    matchField<RegisterFormValues>("password", "Passwords do not match"),
  ),
};

export function RegisterPage() {
  const navigate = useNavigate();
  const { setSession } = useAuthActions();
  const { items } = useCartState();
  const { notify } = useToast();
  const [socialProvider, setSocialProvider] = useState<SocialProvider | null>(
    null,
  );
  const [termsError, setTermsError] = useState<string | null>(null);

  const {
    execute: executeRegister,
    error: registerError,
    isPending: isRegisterPending,
    clearError,
  } = useAuthAction(authService.register);

  const {
    execute: executeSocial,
    error: socialError,
    clearError: clearSocialError,
  } = useAuthAction(authService.loginWithSocial);

  const onSubmit = useCallback(
    async (formValues: RegisterFormValues) => {
      if (!formValues.acceptTerms) {
        setTermsError("Please accept the Terms & Privacy Policy to continue.");
        return;
      }
      setTermsError(null);
      clearSocialError();

      const session = await executeRegister({
        fullName: formValues.fullName,
        email: formValues.email,
        password: formValues.password,
        guestItems: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      if (session) {
        setSession(session);
        notify({
          tone: "success",
          title: "Account created",
          description: `Welcome to ShopEasy, ${session.user.name}.`,
        });
        navigate("/", { replace: true });
      }
    },
    [clearSocialError, executeRegister, navigate, notify, setSession],
  );

  const { values, errors, isSubmitting, handlers, handleSubmit } =
    useForm<RegisterFormValues>({
      initialValues: INITIAL_VALUES,
      validators: VALIDATORS,
      onSubmit,
    });

  const handleSocialSelect = useCallback(
    async (provider: SocialProvider) => {
      clearError();
      setSocialProvider(provider);
      try {
        const session = await executeSocial(provider);
        if (session) {
          setSession(session);
          navigate("/", { replace: true });
        }
      } finally {
        setSocialProvider(null);
      }
    },
    [clearError, executeSocial, navigate, setSession],
  );

  const isBusy = isSubmitting || isRegisterPending || socialProvider !== null;
  const activeError = registerError ?? socialError ?? termsError;

  return (
    <SplitAuthLayout
      title="Create account"
      subtitle="Create your ShopEasy account for saved wishlists and fast checkout."
      aside={<ShowcasePanel />}
      topAction={
        <Link
          to="/shop"
          className="text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          Explore catalog →
        </Link>
      }
      footer={
        <p className="text-ink-muted">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-ink underline underline-offset-4 decoration-border-strong transition-colors hover:decoration-ink"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_14px_40px_-22px_rgba(23,21,19,0.16)] sm:p-7">
        <div className="flex flex-col gap-5">
          {activeError && (
            <Alert tone="error" title="Could not create account">
              {activeError}
            </Alert>
          )}

          <SocialAuthButtons
            activeProvider={socialProvider}
            disabled={isSubmitting || isRegisterPending}
            onSelectProvider={handleSocialSelect}
          />

          <Divider label="or register with email" />

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            <Input
              name="fullName"
              label="Full name"
              placeholder="Aarav Mehta"
              autoComplete="name"
              required
              disabled={isBusy}
              value={values.fullName}
              error={errors.fullName}
              onChange={handlers.fullName.onChange}
              onBlur={handlers.fullName.onBlur}
              leftAdornment={<User className="h-4 w-4" />}
            />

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
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              required
              disabled={isBusy}
              value={values.password}
              error={errors.password}
              onChange={handlers.password.onChange}
              onBlur={handlers.password.onBlur}
              leftAdornment={<Lock className="h-4 w-4" />}
            />

            <PasswordInput
              name="confirmPassword"
              label="Confirm password"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
              disabled={isBusy}
              value={values.confirmPassword}
              error={errors.confirmPassword}
              onChange={handlers.confirmPassword.onChange}
              onBlur={handlers.confirmPassword.onBlur}
              leftAdornment={<Lock className="h-4 w-4" />}
            />

            <Checkbox
              name="acceptTerms"
              label="I agree to the ShopEasy Terms of Service and Privacy Policy"
              disabled={isBusy}
              checked={values.acceptTerms}
              onChange={handlers.acceptTerms.onChange}
              onBlur={handlers.acceptTerms.onBlur}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting || isRegisterPending}
              loadingText="Creating account..."
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
            >
              Create account
            </Button>
          </form>
        </div>
      </div>
    </SplitAuthLayout>
  );
}

export default RegisterPage;
