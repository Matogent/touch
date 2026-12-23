import assert from 'node:assert/strict';
import { test } from 'node:test';

import { messagePlace } from './messagePlace.ts';

test('le message reste en haut sans gagnant, ou quand le gagnant est en bas', () => {
  assert.equal(messagePlace([], 800), 0.13);
  assert.equal(messagePlace([650], 800), 0.13);
});

test('le message descend quand le gagnant est en haut', () => {
  assert.equal(messagePlace([150], 800), 0.68);
});

test('le message se met entre un gagnant en haut et un gagnant en bas', () => {
  assert.equal(messagePlace([60, 740], 800), 0.42);
});
