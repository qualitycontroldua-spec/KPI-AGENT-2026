import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PUBLIC_SHEET_URL,
  buildPublicSheetCsvUrl,
  extractSpreadsheetId,
} from './googleSheets';

test('extractSpreadsheetId parses standard Google Sheets URLs and raw IDs', () => {
  assert.equal(
    extractSpreadsheetId(DEFAULT_PUBLIC_SHEET_URL),
    '1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM'
  );
  assert.equal(
    extractSpreadsheetId('1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM'),
    '1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM'
  );
  assert.equal(extractSpreadsheetId('invalid'), null);
});

test('buildPublicSheetCsvUrl converts standard, published, and raw ID inputs safely', () => {
  assert.equal(
    buildPublicSheetCsvUrl(DEFAULT_PUBLIC_SHEET_URL),
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/export?format=csv&gid=0'
  );

  assert.equal(
    buildPublicSheetCsvUrl(
      'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestPublicId/pubhtml?gid=0&single=true'
    ),
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestPublicId/pub?output=csv&gid=0&single=true'
  );

  assert.equal(
    buildPublicSheetCsvUrl('1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM'),
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/export?format=csv'
  );

  assert.equal(buildPublicSheetCsvUrl('https://evil.example.com/sheet.csv'), null);
});
