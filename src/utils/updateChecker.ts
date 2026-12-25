export const CURRENT_APP_VERSION = '1.0.0';
const RELEASES_API_URL = 'https://api.github.com/repos/Noufel-sf/salah-reminder/releases/latest';

export interface AppUpdateInfo {
  version: string;
  url: string;
}

function isNewerVersion(latest: string, current: string): boolean {
  const clean = (v: string) => v.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const a = clean(latest);
  const b = clean(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const av = a[i] || 0;
    const bv = b[i] || 0;
    if (av > bv) return true;
    if (av < bv) return false;
  }
  return false;
}

/**
 * Checks GitHub Releases once for a newer version.
 * Fails silently when offline so Noor stays 100% offline-friendly.
 */
export async function checkForAppUpdate(): Promise<AppUpdateInfo | null> {
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    const res = await fetch(RELEASES_API_URL, {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) return null;
    const data = await res.json();
    const tag = typeof data?.tag_name === 'string' ? data.tag_name : '';
    const url = typeof data?.html_url === 'string' ? data.html_url : 'https://github.com/Noufel-sf/salah-reminder/releases/latest';
    if (tag && isNewerVersion(tag, CURRENT_APP_VERSION)) {
      return { version: tag.replace(/^v/i, ''), url };
    }
    return null;
  } catch {
    return null;
  }
}
