/**
 * HaveIBeenPwned password leak check via k-anonymity API.
 * Sends only the first 5 chars of the SHA-1 hash; the password never leaves the caller.
 * Docs: https://haveibeenpwned.com/API/v3#PwnedPasswords
 */

async function sha1Hex(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-1', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('Add-Padding': 'true' },
    cache: 'no-store',
  });

  if (!res.ok) {
    // Fail open: HIBP outage shouldn't block signup. Log and return false.
    console.warn('HIBP check failed:', res.status);
    return { pwned: false, count: 0 };
  }

  const body = await res.text();
  for (const line of body.split('\n')) {
    const [s, c] = line.trim().split(':');
    if (s === suffix) {
      return { pwned: true, count: parseInt(c, 10) || 0 };
    }
  }
  return { pwned: false, count: 0 };
}
