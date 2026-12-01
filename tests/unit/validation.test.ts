import { describe, expect, it } from 'vitest';
import { cleanLine, cleanText, digitsOnly, isEmail, isPhone, safeUrl } from '../../src/lib/validation';

describe('cleanLine', () => {
  it('trims, collapses whitespace and caps length', () => {
    expect(cleanLine('  Ayesha    Rahman \n', 100)).toBe('Ayesha Rahman');
    expect(cleanLine('x'.repeat(150), 100)).toHaveLength(100);
  });
  it('removes control, zero-width and bidi-override characters', () => {
    expect(cleanLine('Om\u0000ar\u200B \u202EHaddad', 100)).toBe('Omar Haddad');
  });
  it('handles non-string input', () => {
    expect(cleanLine(undefined, 10)).toBe('');
    expect(cleanLine(42, 10)).toBe('42');
  });
});

describe('cleanText', () => {
  it('keeps single and double line breaks, drops excess ones', () => {
    expect(cleanText('Hello\r\n\r\n\r\n\r\nWorld  \n  again', 100)).toBe('Hello\n\nWorld\nagain');
  });
  it('caps length', () => {
    expect(cleanText('a'.repeat(3000), 2000)).toHaveLength(2000);
  });
});

describe('isEmail (mirrors firestore.rules)', () => {
  it.each(['a@b.co', 'first.last+tag@example.ae', ' user@domain.com '])('accepts %s', (v) => expect(isEmail(v)).toBe(true));
  it.each(['', 'a@b', 'a@b.c', 'no at.com', 'a b@c.com', `${'a'.repeat(250)}@b.com`])('rejects %s', (v) => expect(isEmail(v)).toBe(false));
});

describe('isPhone (mirrors firestore.rules)', () => {
  it.each(['+971 50 123 4410', '(04) 000-0000', '0501234567'])('accepts %s', (v) => expect(isPhone(v)).toBe(true));
  it.each(['123', '+971 abc 1234', '<script>', '++++++++', '1'.repeat(31)])('rejects %s', (v) => expect(isPhone(v)).toBe(false));
});

describe('digitsOnly / safeUrl', () => {
  it('keeps digits only', () => expect(digitsOnly('+971 50-000 0000')).toBe('971500000000'));
  it('allows http(s) URLs only', () => {
    expect(safeUrl('https://images.example.com/a.jpg')).toBe('https://images.example.com/a.jpg');
    expect(safeUrl('javascript:alert(1)')).toBe('');
    expect(safeUrl('data:image/png;base64,AAAA')).toBe('');
    expect(safeUrl('not a url')).toBe('');
  });
});
