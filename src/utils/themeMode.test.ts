import assert from 'node:assert/strict';
import test from 'node:test';
import { parseThemeModeValue } from './themeMode.ts';

test('parseThemeModeValue accepts light/dark and rejects invalid values', () => {
  assert.equal(parseThemeModeValue('light'), 'light');
  assert.equal(parseThemeModeValue('dark'), 'dark');
  assert.equal(parseThemeModeValue(null), null);
  assert.equal(parseThemeModeValue('system'), null);
});
