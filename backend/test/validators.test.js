const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const {
  escapeRegex,
  getStringParam,
  csvCell,
  isSafeHttpUrl,
  isAllowedVercelBlobUrl,
  parseMonthYear,
  isValidCalendarDate,
  generateShortCode,
  activeNoticeExpiryFilter,
} = require('../utils/validators');

describe('escapeRegex', () => {
  test('escapes regex metacharacters', () => {
    assert.equal(escapeRegex('a+b*c?(d)[e]'), 'a\\+b\\*c\\?\\(d\\)\\[e\\]');
  });
});

describe('getStringParam', () => {
  test('accepts non-empty strings and trims them', () => {
    assert.equal(getStringParam('  paid  '), 'paid');
  });

  test('rejects objects, arrays, numbers, and blank strings', () => {
    assert.equal(getStringParam({ $ne: 'paid' }), null);
    assert.equal(getStringParam(['paid']), null);
    assert.equal(getStringParam('   '), null);
    assert.equal(getStringParam(undefined), null);
  });
});

describe('csvCell', () => {
  test('neutralizes spreadsheet formula prefixes', () => {
    assert.equal(csvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
    assert.equal(csvCell('+cmd|calc'), "'+cmd|calc");
    assert.equal(csvCell('-10+20'), "'-10+20");
    assert.equal(csvCell('@IMPORTXML()'), "'@IMPORTXML()");
  });

  test('quotes commas and escapes double quotes', () => {
    assert.equal(csvCell('Hello, "World"'), '"Hello, ""World"""');
    assert.equal(csvCell('Normal text'), 'Normal text');
  });
});

describe('URL validators', () => {
  test('isSafeHttpUrl allows http, https, and single-slash relative paths', () => {
    assert.equal(isSafeHttpUrl('https://example.com/page'), true);
    assert.equal(isSafeHttpUrl('http://localhost:3000'), true);
    assert.equal(isSafeHttpUrl('/portal/login'), true);
    assert.equal(isSafeHttpUrl('//evil.example/x'), false);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
  });

  test('isAllowedVercelBlobUrl strictly requires https Vercel Blob host', () => {
    assert.equal(isAllowedVercelBlobUrl('https://abc123.public.blob.vercel-storage.com/img.png'), true);
    assert.equal(isAllowedVercelBlobUrl('http://abc123.public.blob.vercel-storage.com/img.png'), false);
    assert.equal(isAllowedVercelBlobUrl('https://evil.example/img.png'), false);
  });
});

describe('date and month/year validators', () => {
  test('parseMonthYear validates integer ranges', () => {
    assert.deepEqual(parseMonthYear('12', '2026'), { month: 12, year: 2026 });
    assert.equal(parseMonthYear('0', '2026'), null);
    assert.equal(parseMonthYear('13', '2026'), null);
    assert.equal(parseMonthYear('abc', '2026'), null);
    assert.equal(parseMonthYear('5', '1800'), null);
  });

  test('isValidCalendarDate rejects rolled-over dates', () => {
    assert.equal(isValidCalendarDate('2024-02-29'), true);
    assert.equal(isValidCalendarDate('2026-02-29'), false);
    assert.equal(isValidCalendarDate('2026-02-31'), false);
    assert.equal(isValidCalendarDate('2026-12-30'), true);
    assert.equal(isValidCalendarDate('not-a-date'), false);
  });
});

describe('generateShortCode & activeNoticeExpiryFilter', () => {
  test('generates uppercase hex tokens of expected length', () => {
    const a = generateShortCode(4);
    const b = generateShortCode(4);
    assert.match(a, /^[A-F0-9]{8}$/);
    assert.notEqual(a, b);
  });

  test('builds notice expiry filter with supplied timestamp', () => {
    const now = new Date('2026-12-30T00:00:00Z');
    const filter = activeNoticeExpiryFilter(now);
    assert.ok(Array.isArray(filter.$or));
    assert.equal(filter.$or.length, 3);
    assert.equal(filter.$or[2].expiryDate.$gte, now);
  });
});
