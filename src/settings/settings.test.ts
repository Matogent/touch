import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defaultSettings, describeRules, parseSettings, setPlayers, setSeconds, setWinners } from './settings.ts';

test('les gagnants restent moins nombreux que les joueurs', () => {
  const four = setPlayers(defaultSettings, 4, 10);
  assert.equal(setWinners(four, 4, 10).players, 5);
  assert.equal(setWinners(defaultSettings, 99, 5).winners, 4);
  assert.equal(setWinners(defaultSettings, 0, 5).winners, 1);
});

test('sans perdant possible, les joueurs repassent en automatique', () => {
  const three = setPlayers(setWinners(defaultSettings, 2, 10), 3, 10);
  assert.deepEqual([three.players, three.winners], [3, 2]);
  const back = setPlayers(three, 2, 10);
  assert.deepEqual([back.players, back.winners], [null, 2]);
  assert.equal(setPlayers(setPlayers(defaultSettings, 2, 10), 1, 10).players, null);
});

test('le compte à rebours est borné', () => {
  assert.equal(setSeconds(defaultSettings, 0).seconds, 1);
  assert.equal(setSeconds(defaultSettings, 11).seconds, 10);
});

test('des réglages abîmés sont ignorés, les bons sont relus', () => {
  for (const bad of [null, '', '{', 'null', '3', '{"winners":"2","players":2.5}']) {
    assert.deepEqual(parseSettings(bad, 10), defaultSettings);
  }
  const saved = { winners: 2, players: 6, seconds: 5, vibrations: false };
  assert.deepEqual(parseSettings(JSON.stringify(saved), 10), saved);
  assert.equal(parseSettings(JSON.stringify({ ...saved, players: 50 }), 5).players, 5);
});

test('les règles se lisent en une phrase', () => {
  assert.equal(describeRules({ winners: 1, players: null }), '1 gagnant parmi les doigts posés');
  assert.equal(describeRules({ winners: 2, players: 6 }), '2 gagnants sur 6 joueurs');
});
