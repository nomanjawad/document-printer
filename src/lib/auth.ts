export const ADMIN_USERNAME = "admin";
export const ADMIN_EMAIL = "admin@atimkhana.local";

/** Maps login input "admin" to the Supabase auth email. */
export function resolveLoginEmail(input: string): string {
  const trimmed = input.trim();
  if (
    trimmed.toLowerCase() === ADMIN_USERNAME ||
    trimmed.toLowerCase() === ADMIN_EMAIL
  ) {
    return ADMIN_EMAIL;
  }
  return trimmed;
}
