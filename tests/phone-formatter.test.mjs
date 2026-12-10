import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatPhoneNumber } from '../src/utils/phoneFormatter.ts';

test('formats mobile and landline numbers without losing digits', () => {
  assert.equal(formatPhoneNumber('01012345678'), '010-1234-5678');
  assert.equal(formatPhoneNumber('0101234567'), '010-123-4567');
  assert.equal(formatPhoneNumber('0212345678'), '02-1234-5678');
  assert.equal(formatPhoneNumber('021234567'), '02-123-4567');
  assert.equal(formatPhoneNumber('010-1234-5678'), '010-1234-5678');
  assert.equal(formatPhoneNumber('010123456789'), '010123456789');
  assert.equal(formatPhoneNumber(''), '');
});
