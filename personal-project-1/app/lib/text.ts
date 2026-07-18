export function normalizeUsername(value: string) {
  return value.trim();
}

export function usernameKey(value: string) {
  return normalizeUsername(value).toLowerCase();
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));
}
