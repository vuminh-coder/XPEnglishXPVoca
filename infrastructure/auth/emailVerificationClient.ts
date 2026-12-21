export function isSyntheticOAuthEmail(email: string | null | undefined): boolean {
  if (!email) return true;
  const trimmed = email.trim().toLowerCase();
  return !trimmed || trimmed.endsWith("@facebook.local");
}
