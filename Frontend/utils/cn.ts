type ClassValue = string | number | boolean | null | undefined;

export function cn(...inputs: ClassValue[]): string {
  let result = "";
  for (let i = 0; i < inputs.length; i++) {
    const value = inputs[i];
    if (typeof value === "string" && value.length > 0) {
      result = result ? `${result} ${value}` : value;
    } else if (typeof value === "number" && !Number.isNaN(value)) {
      result = result ? `${result} ${value}` : String(value);
    }
  }
  return result;
}
