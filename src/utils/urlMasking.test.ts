import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedExternalUrl, maskSpreadsheetUrl } from './urlMasking';

test('maskSpreadsheetUrl hides spreadsheet ID and query parameters with asterisks', () => {
  const raw =
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/edit?usp=drivesdk&ouid=110160';
  const masked = maskSpreadsheetUrl(raw);
  assert.ok(masked.startsWith('https://docs.google.com/spreadsheets/d/'));
  assert.ok(masked.includes('****************'));
  assert.ok(!masked.includes('1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM'));
  assert.ok(!masked.includes('110160'));
});

test('maskSpreadsheetUrl handles generic http URLs and empty values safely', () => {
  assert.equal(maskSpreadsheetUrl(''), '');
  const generic = maskSpreadsheetUrl('https://example.com/secret/doc?token=abc');
  assert.equal(generic, 'https://example.com/****************?****');
});

test('isAllowedExternalUrl allows only http and https protocols', () => {
  assert.equal(isAllowedExternalUrl('https://docs.google.com/spreadsheets/d/abc/edit'), true);
  assert.equal(isAllowedExternalUrl('http://example.com'), true);
  assert.equal(isAllowedExternalUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedExternalUrl('data:text/html,hi'), false);
});
