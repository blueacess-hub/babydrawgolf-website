// Server-only helpers for the members-only Christmas glove page (/gloves).
// Each member gets a personal link with a 12-character code. The repo only
// holds salted SHA-256 hashes of those codes, so the list of valid links is
// never public. Answers are stored in the Baby Draw Google Form.
import { createHash } from 'node:crypto';
import gloves from '@/data/member-gloves.json';
import tokens from '@/data/member-glove-tokens.json';

const CODE_PATTERN = /^[A-HJKMNP-Z2-9]{12}$/;
const MAX_TEXT = 80;
const memberHashes = new Set(tokens.hashes);
const sizeValues = new Set(gloves.sizes.map((size) => size.value));

export const OTHER_SIZE = 'other';

export function normalizeMemberCode(raw: unknown): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

export function isMemberCode(raw: unknown): boolean {
  const code = normalizeMemberCode(raw);
  if (!code) return false;
  return memberHashes.has(createHash('sha256').update(tokens.salt + code).digest('hex'));
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

export type GloveAnswer = { code: string; name: string; size: string; other: string };
export type GloveAnswerError = 'not_member' | 'name' | 'size' | 'other';

export function parseGloveAnswer(body: unknown): GloveAnswer | GloveAnswerError {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const code = normalizeMemberCode(input.code);
  if (!code || !isMemberCode(code)) return 'not_member';
  const name = cleanText(input.name);
  if (!name || name.length > MAX_TEXT) return 'name';
  const size = cleanText(input.size);
  if (size !== OTHER_SIZE && !sizeValues.has(size)) return 'size';
  const other = size === OTHER_SIZE ? cleanText(input.other) : '';
  if (size === OTHER_SIZE && (!other || other.length > MAX_TEXT)) return 'other';
  return { code, name, size, other };
}

// Posts one answer to the Google Form. Returns true only when Google shows
// the form's own confirmation message, so a rejected answer never looks saved.
export async function saveGloveAnswer(answer: GloveAnswer): Promise<boolean> {
  const { action, entries, confirmation } = gloves.googleForm;
  const form = new URLSearchParams();
  form.set(entries.name, answer.name);
  if (answer.size === OTHER_SIZE) {
    form.set(entries.size, '__other_option__');
    form.set(`${entries.size}.other_option_response`, answer.other);
  } else {
    form.set(entries.size, answer.size);
  }
  form.set(entries.code, answer.code);

  try {
    const response = await fetch(action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    const page = await response.text();
    if (response.ok && page.includes(confirmation)) return true;
    console.error('Glove answer was not accepted by the form', response.status);
  } catch (error) {
    console.error('Glove answer could not be sent', error instanceof Error ? error.name : 'unknown');
  }
  return false;
}
