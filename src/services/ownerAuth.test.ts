import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearOwnerSession,
  isOwnerEmailAuthorized,
  loadActiveOwnerSession,
  updateOwnerAccessCode,
  verifyOwnerCredentials,
} from './ownerAuth';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    setItem(k: string, v: string) {
      map.set(k, v);
    },
    removeItem(k: string) {
      map.delete(k);
    },
  };
}

test('isOwnerEmailAuthorized accepts only the registered owner email (case-insensitive)', () => {
  assert.equal(isOwnerEmailAuthorized('qualitycontrol.dua@gmail.com'), true);
  assert.equal(isOwnerEmailAuthorized('  QualityControl.Dua@gmail.com '), true);
  assert.equal(isOwnerEmailAuthorized('oranglain@gmail.com'), false);
  assert.equal(isOwnerEmailAuthorized(''), false);
});

test('verifyOwnerCredentials rejects non-owner email and wrong code, unlocks for valid owner', () => {
  const store = createMemoryStorage();

  const badEmail = verifyOwnerCredentials('viewer@gmail.com', 'QC2-2026', store);
  assert.equal(badEmail.ok, false);
  assert.equal(loadActiveOwnerSession(store), null);

  const badCode = verifyOwnerCredentials('qualitycontrol.dua@gmail.com', 'salah', store);
  assert.equal(badCode.ok, false);
  assert.equal(loadActiveOwnerSession(store), null);

  const ok = verifyOwnerCredentials('qualitycontrol.dua@gmail.com', 'QC2-2026', store);
  assert.equal(ok.ok, true);
  assert.equal(loadActiveOwnerSession(store)?.email, 'qualitycontrol.dua@gmail.com');

  clearOwnerSession(store);
  assert.equal(loadActiveOwnerSession(store), null);
});

test('updateOwnerAccessCode changes required owner code cleanly', () => {
  const store = createMemoryStorage();
  const initial = verifyOwnerCredentials('qualitycontrol.dua@gmail.com', 'QC2-2026', store);
  assert.equal(initial.ok, true);
  if (!initial.ok) return;

  const updated = updateOwnerAccessCode(initial.session, 'RAHASIA99', store);
  assert.equal(updated.ok, true);

  clearOwnerSession(store);
  assert.equal(
    verifyOwnerCredentials('qualitycontrol.dua@gmail.com', 'QC2-2026', store).ok,
    false
  );
  assert.equal(
    verifyOwnerCredentials('qualitycontrol.dua@gmail.com', 'RAHASIA99', store).ok,
    true
  );
});
