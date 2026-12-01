/**
 * Input clean-up and validation shared by every form.
 *
 * These checks give visitors fast, friendly feedback. They are NOT the security
 * boundary: firestore.rules repeats the same limits on the server and rejects
 * anything that bypasses the browser. Keep the two in step (tests/unit covers this file).
 */

// C0/C1 control characters except tab (\t) and newline (\n), plus zero-width and bidi-override characters.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/** Single-line text: strips control characters, collapses whitespace, trims and caps the length. */
export function cleanLine(value: unknown, max: number): string {
  return String(value ?? '').normalize('NFC').replace(CONTROL, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Multi-line text: like cleanLine but keeps line breaks (max two in a row). */
export function cleanText(value: unknown, max: number): string {
  return String(value ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);
}

/** Same pattern as firestore.rules. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+[.][^\s@]{2,}$/;
/** Same pattern as firestore.rules: digits, spaces, + ( ) - only. */
export const PHONE_RE = /^[+0-9 ()-]{7,30}$/;

export const isEmail = (v: string) => {
  const t = v.trim();
  return t.length >= 5 && t.length <= 254 && EMAIL_RE.test(t);
};
export const isPhone = (v: string) => {
  const t = v.trim();
  return PHONE_RE.test(t) && t.replace(/\D/g, '').length >= 7;
};
/** WhatsApp numbers are stored as digits only in international format, e.g. 971500000000. */
export const digitsOnly = (v: string, max = 20) => v.replace(/\D/g, '').slice(0, max);
/** Accepts only http(s) URLs; returns '' for anything else (javascript:, data:, etc.). */
export function safeUrl(v: string, max = 2048): string {
  const t = v.trim();
  if (!t || t.length > max) return '';
  try {
    const u = new URL(t);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
  } catch {
    return '';
  }
}

/** Limits enforced by firestore.rules for inquiries. */
export const INQUIRY_LIMITS = { name: 100, email: 254, phone: 30, message: 2000, source: 60, sellField: 100 } as const;
