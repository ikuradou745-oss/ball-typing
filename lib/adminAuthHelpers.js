import crypto from 'crypto';

export const ADMIN_CODE_SALT = 'bt_survey_admin_salt_2026_v2';
export const ADMIN_CODE_HASH_HEX =
  '729c9cbdd03ed93f0cef3f348ab384ca842fba841103543ca0be32547be72bcd8878dbb1c9a9aabb8cf70d5c381dfdbaff79a8cbb1f47e6788998d0fcd114f17';

export function normalizeAdminCodeInput(rawCode) {
  if (typeof rawCode !== 'string') return '';
  return rawCode
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim();
}

export function verifyAdminCodeDigest(rawCode, envOverride = process.env.SURVEY_ADMIN_CODE) {
  const normalized = normalizeAdminCodeInput(rawCode);
  if (!normalized || normalized.length > 64) {
    return false;
  }

  if (typeof envOverride === 'string' && envOverride.trim().length > 0) {
    const normalizedEnv = normalizeAdminCodeInput(envOverride);
    const a = Buffer.from(normalized, 'utf8');
    const b = Buffer.from(normalizedEnv, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  const derived = crypto.scryptSync(normalized, ADMIN_CODE_SALT, 64);
  const expected = Buffer.from(ADMIN_CODE_HASH_HEX, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}
