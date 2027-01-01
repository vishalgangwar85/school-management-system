const crypto = require('crypto');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Returns a trimmed non-empty string if value is a plain string, otherwise null.
 * Rejects arrays/objects (such as Express-parsed Mongo operators like ?status[$ne]=paid).
 */
const getStringParam = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) and escapes CSV syntax.
 */
const csvCell = (val) => {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

/**
 * Allows relative paths starting with a single "/" or absolute http/https URLs.
 */
const isSafeHttpUrl = (raw) => {
  if (typeof raw !== 'string') return false;
  const s = raw.trim();
  if (!s) return false;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

/**
 * Validates that a URL points strictly to an HTTPS Vercel Blob public storage host.
 */
const isAllowedVercelBlobUrl = (raw) => {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.endsWith('.public.blob.vercel-storage.com')
    );
  } catch {
    return false;
  }
};

/**
 * Parses and validates integer month (1..12) and year (1900..2100).
 */
const parseMonthYear = (monthRaw, yearRaw) => {
  const m = Number(monthRaw);
  const y = Number(yearRaw);
  if (
    !Number.isInteger(m) || m < 1 || m > 12 ||
    !Number.isInteger(y) || y < 1900 || y > 2100
  ) {
    return null;
  }
  return { month: m, year: y };
};

/**
 * Checks YYYY-MM-DD calendar date strings without silent rollover (e.g. rejects 2026-02-31).
 */
const isValidCalendarDate = (raw) => {
  if (typeof raw !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
};

const generateShortCode = (bytes = 4) => crypto.randomBytes(bytes).toString('hex').toUpperCase();

/**
 * Mongoose filter matching notices that have not passed expiryDate.
 */
const activeNoticeExpiryFilter = (now = new Date()) => ({
  $or: [
    { expiryDate: { $exists: false } },
    { expiryDate: null },
    { expiryDate: { $gte: now } },
  ],
});

module.exports = {
  escapeRegex,
  getStringParam,
  csvCell,
  isSafeHttpUrl,
  isAllowedVercelBlobUrl,
  parseMonthYear,
  isValidCalendarDate,
  generateShortCode,
  activeNoticeExpiryFilter,
};
