import { describe, expect, it } from "vitest";
import {
  composeValidators,
  email,
  matchField,
  minLength,
  phone,
  postalCode,
  required,
} from "../validators";

describe("validators", () => {
  it("validates required strings trimming whitespace", () => {
    const check = required("Required");
    expect(check("")).toBe("Required");
    expect(check("   ")).toBe("Required");
    expect(check("hello")).toBeUndefined();
  });

  it("validates email format", () => {
    const check = email("Invalid email");
    expect(check("")).toBeUndefined();
    expect(check("not-an-email")).toBe("Invalid email");
    expect(check("studio@veloura.com")).toBeUndefined();
  });

  it("validates minLength", () => {
    const check = minLength(8);
    expect(check("1234567")).toBe("Must be at least 8 characters");
    expect(check("12345678")).toBeUndefined();
  });

  it("validates matchField against form values", () => {
    const check = matchField<{ password: string }>("password", "Mismatch");
    expect(check("abc", { password: "xyz" })).toBe("Mismatch");
    expect(check("xyz", { password: "xyz" })).toBeUndefined();
  });

  it("validates postal codes and phone numbers", () => {
    expect(postalCode()("94103")).toBeUndefined();
    expect(postalCode()("1")).toBe("Enter a valid postal / ZIP code");
    expect(phone()("+1 (415) 555-0148")).toBeUndefined();
    expect(phone()("12")).toBe("Enter a valid phone number");
  });

  it("composes validators left-to-right and stops on first error", () => {
    const check = composeValidators(required("Missing"), email("Bad email"));
    expect(check("")).toBe("Missing");
    expect(check("abc")).toBe("Bad email");
    expect(check("a@b.co")).toBeUndefined();
  });
});
