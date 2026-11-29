import assert from 'node:assert/strict';
import test from 'node:test';
import { parseAnimationModeValue } from './animationMode.ts';

test('parseAnimationModeValue parses stored on/off flags cleanly and returns null otherwise', () => {
  assert.equal(parseAnimationModeValue('on'), true);
  assert.equal(parseAnimationModeValue('true'), true);
  assert.equal(parseAnimationModeValue('1'), true);
  assert.equal(parseAnimationModeValue('off'), false);
  assert.equal(parseAnimationModeValue('false'), false);
  assert.equal(parseAnimationModeValue('0'), false);
  assert.equal(parseAnimationModeValue(null), null);
  assert.equal(parseAnimationModeValue('unknown'), null);
});
