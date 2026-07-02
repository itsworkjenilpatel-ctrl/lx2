// ── Input Validation Helpers ────────────────────────────────────────────

/**
 * Validates that a string is a well-formed http(s) URL. Used to guard
 * admin-entered fields (buttonUrl, redirectUrl, imageUrl/logoUrl) before
 * they're persisted and later rendered as href/src on the public site —
 * rejecting things like `javascript:` URIs or malformed input at the
 * source rather than only at render time.
 */
export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Basic email shape check (not RFC-exhaustive, just catches obvious typos). */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
