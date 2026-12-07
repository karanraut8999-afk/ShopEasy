export type Validator<TValue = string, TValues = unknown> = (
  value: TValue,
  allValues?: TValues,
) => string | undefined;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const required =
  (message = "This field is required"): Validator<string> =>
  (value) => {
    return value.trim().length === 0 ? message : undefined;
  };

export const email =
  (message = "Please enter a valid email address"): Validator<string> =>
  (value) => {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return EMAIL_PATTERN.test(trimmed) ? undefined : message;
  };

export const minLength =
  (min: number, message?: string): Validator<string> =>
  (value) => {
    if (!value) return undefined;
    return value.length < min
      ? (message ?? `Must be at least ${min} characters`)
      : undefined;
  };

export const maxLength =
  (max: number, message?: string): Validator<string> =>
  (value) => {
    if (!value) return undefined;
    return value.length > max
      ? (message ?? `Must be at most ${max} characters`)
      : undefined;
  };

export const matchField =
  <TValues extends { [K in keyof TValues]: unknown }>(
    targetField: keyof TValues,
    message = "Fields do not match",
  ): Validator<string, TValues> =>
  (value, allValues) => {
    if (!allValues) return undefined;
    return value !== String(allValues[targetField] ?? "") ? message : undefined;
  };

export const postalCode =
  (message = "Enter a valid postal / ZIP code"): Validator<string> =>
  (value) => {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return /^[A-Za-z0-9\s-]{3,10}$/.test(trimmed) ? undefined : message;
  };

export const phone =
  (message = "Enter a valid phone number"): Validator<string> =>
  (value) => {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return /^[+\d()\s-]{7,20}$/.test(trimmed) ? undefined : message;
  };

/**
 * Composes multiple field validators left-to-right and stops on the first error.
 */
export function composeValidators<TValue = string, TValues = unknown>(
  ...validators: Array<Validator<TValue, TValues>>
): Validator<TValue, TValues> {
  return (value, allValues) => {
    for (let i = 0; i < validators.length; i++) {
      const error = validators[i](value, allValues);
      if (error) return error;
    }
    return undefined;
  };
}
