import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from "react";
import type { Validator } from "@/utils/validators";

export type FieldValue = string | boolean;
export type FormErrors<TValues> = Partial<Record<keyof TValues, string>>;
export type FormTouched<TValues> = Partial<Record<keyof TValues, boolean>>;

export type FormValidators<TValues> = {
  [K in keyof TValues]?: Validator<TValues[K], TValues>;
};

export interface UseFormOptions<
  TValues extends { [K in keyof TValues]: FieldValue },
> {
  initialValues: TValues;
  validators?: FormValidators<TValues>;
  onSubmit: (values: TValues) => Promise<void> | void;
}

export interface FieldHandlers {
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
}

/**
 * High-performance generic form state hook.
 *
 * Key optimizations:
 * - Caches stable per-field `onChange` and `onBlur` handler references so typing
 *   into one field never invalidates props of memoized sibling inputs.
 * - Uses refs for latest values/validators/touched state so submission and
 *   validation callbacks remain referentially stable.
 */
export function useForm<TValues extends { [K in keyof TValues]: FieldValue }>({
  initialValues,
  validators,
  onSubmit,
}: UseFormOptions<TValues>) {
  const [values, setValues] = useState<TValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors<TValues>>({});
  const [touched, setTouched] = useState<FormTouched<TValues>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const touchedRef = useRef(touched);
  touchedRef.current = touched;

  const validatorsRef = useRef(validators);
  validatorsRef.current = validators;

  const onSubmitRef = useRef(onSubmit);
  onSubmitRef.current = onSubmit;

  const isSubmittingRef = useRef(isSubmitting);
  isSubmittingRef.current = isSubmitting;

  const validateSingleField = useCallback(
    <K extends keyof TValues>(
      field: K,
      value: TValues[K],
      allValues: TValues,
    ) => {
      const validator = validatorsRef.current?.[field];
      return validator ? validator(value, allValues) : undefined;
    },
    [],
  );

  const setFieldValue = useCallback(
    <K extends keyof TValues>(field: K, nextValue: TValues[K]) => {
      setValues((prev) => {
        if (Object.is(prev[field], nextValue)) return prev;
        const updated = { ...prev, [field]: nextValue };
        valuesRef.current = updated;

        if (touchedRef.current[field]) {
          const nextError = validateSingleField(field, nextValue, updated);
          setErrors((prevErrors) => {
            if (prevErrors[field] === nextError) return prevErrors;
            return { ...prevErrors, [field]: nextError };
          });
        }
        return updated;
      });
    },
    [validateSingleField],
  );

  const setFieldError = useCallback(
    <K extends keyof TValues>(field: K, message?: string) => {
      setErrors((prev) => {
        if (prev[field] === message) return prev;
        return { ...prev, [field]: message };
      });
    },
    [],
  );

  const touchField = useCallback(
    <K extends keyof TValues>(field: K) => {
      setTouched((prev) => {
        if (prev[field]) return prev;
        return { ...prev, [field]: true };
      });
      const currentValues = valuesRef.current;
      const error = validateSingleField(
        field,
        currentValues[field],
        currentValues,
      );
      setErrors((prev) => {
        if (prev[field] === error) return prev;
        return { ...prev, [field]: error };
      });
    },
    [validateSingleField],
  );

  const validateAll = useCallback((): boolean => {
    const currentValues = valuesRef.current;
    const activeValidators = validatorsRef.current;
    const nextErrors: FormErrors<TValues> = {};
    const allTouched: FormTouched<TValues> = {};
    let hasError = false;

    const keys = Object.keys(currentValues) as Array<keyof TValues>;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      allTouched[key] = true;
      const validator = activeValidators?.[key];
      if (validator) {
        const message = validator(currentValues[key], currentValues);
        if (message) {
          nextErrors[key] = message;
          hasError = true;
        }
      }
    }

    setTouched(allTouched);
    setErrors(nextErrors);
    return !hasError;
  }, []);

  // Stable per-field handler cache keyed by initialValues field names
  const fieldKeysSignature = Object.keys(initialValues).join("|");
  const handlers = useMemo(() => {
    const map = {} as Record<keyof TValues, FieldHandlers>;
    const keys = Object.keys(initialValues) as Array<keyof TValues>;

    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      map[key] = {
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          const target = event.target;
          const nextVal = (
            target.type === "checkbox" ? target.checked : target.value
          ) as TValues[typeof key];
          setFieldValue(key, nextVal);
        },
        onBlur: () => {
          touchField(key);
        },
      };
    }

    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKeysSignature, setFieldValue, touchField]);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isSubmittingRef.current) return;

      const isValid = validateAll();
      if (!isValid) return;

      isSubmittingRef.current = true;
      setIsSubmitting(true);
      try {
        await onSubmitRef.current(valuesRef.current);
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [validateAll],
  );

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handlers,
    setFieldValue,
    setFieldError,
    handleSubmit,
    resetForm,
  };
}
