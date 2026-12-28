export const ADMIN_HINT_KEY = 'aanya_admin_hint';

/**
 * Only allow internal /admin redirects (prevents open redirects like //evil.example or http://...).
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw) return '/admin';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/admin')) return '/admin';
  if (trimmed.startsWith('//') || trimmed.includes('\\') || trimmed.includes('://')) return '/admin';
  if (trimmed.startsWith('/admin/login')) return '/admin';
  return trimmed;
}

export function setAdminHint(): void {
  try {
    window.localStorage.setItem(ADMIN_HINT_KEY, '1');
    window.dispatchEvent(new Event('aanya-admin-hint-changed'));
  } catch {
    // Ignore storage errors.
  }
}

export function clearAdminHint(): void {
  try {
    window.localStorage.removeItem(ADMIN_HINT_KEY);
    window.dispatchEvent(new Event('aanya-admin-hint-changed'));
  } catch {
    // Ignore storage errors.
  }
}

export function hasAdminHint(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_HINT_KEY) === '1';
  } catch {
    return false;
  }
}
