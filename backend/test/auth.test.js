const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { protect } = require('../middleware/auth');

describe('JWT tokenVersion revocation', () => {
  test('protect rejects tokens issued before tokenVersion increment', async (t) => {
    const prevSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-secret-key-for-unit-tests';

    try {
      const staleToken = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'admin', tv: 0 }, process.env.JWT_SECRET);
      t.mock.method(User, 'findById', () => ({
        select: async () => ({
          _id: '507f1f77bcf86cd799439011',
          role: 'admin',
          isActive: true,
          tokenVersion: 1,
        }),
      }));

      const req = { headers: { authorization: `Bearer ${staleToken}` } };
      let statusCode = 200;
      let body = null;
      const res = {
        status(code) { statusCode = code; return this; },
        json(payload) { body = payload; return this; },
      };
      let nextCalled = false;

      await protect(req, res, () => { nextCalled = true; });
      assert.equal(nextCalled, false);
      assert.equal(statusCode, 401);
      assert.match(body.message, /invalidated/i);
    } finally {
      if (prevSecret === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = prevSecret;
    }
  });

  test('protect accepts tokens matching current tokenVersion', async (t) => {
    const prevSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-secret-key-for-unit-tests';

    try {
      const validToken = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'teacher', tv: 2 }, process.env.JWT_SECRET);
      t.mock.method(User, 'findById', () => ({
        select: async () => ({
          _id: '507f1f77bcf86cd799439011',
          role: 'teacher',
          isActive: true,
          tokenVersion: 2,
        }),
      }));

      const req = { headers: { authorization: `Bearer ${validToken}` } };
      const res = {
        status() { return this; },
        json() { return this; },
      };
      let nextCalled = false;

      await protect(req, res, () => { nextCalled = true; });
      assert.equal(nextCalled, true);
    } finally {
      if (prevSecret === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = prevSecret;
    }
  });
});
