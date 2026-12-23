import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defaultSettings, describeRules, parseSettings, setPlayers, setSeconds, setWinners } from './settings.ts';

test('les gagnants restent moins nombreux que les joueurs', () => {
  const four = setPlayers(defaultSettings, 4);
  assert.equal(setWinners(four, 4).players, 5);
  assert.equal(setWinners(defaultSettings, 99).winners, 99);
  assert.equal(setWinners(defaultSettings, 0).winners, 1);
});

test('sans perdant possible, les joueurs repassent en automatique', () => {
  const three = setPlayers(setWinners(defaultSettings, 2), 3);
  assert.deepEqual([three.players, three.winners], [3, 2]);
  const back = setPlayers(three, 2);
  assert.deepEqual([back.players, back.winners], [null, 2]);
  assert.equal(setPlayers(setPlayers(defaultSettings, 2), 1).players, null);
});

test('le compte à rebours est borné', () => {
  assert.equal(setSeconds(defaultSettings, 0).seconds, 1);
  assert.equal(setSeconds(defaultSettings, 11).seconds, 10);
});

test('des réglages abîmés sont ignorés, les bons sont relus', () => {
  for (const bad of [null, '', '{', 'null', '3', '{"winners":"2","players":2.5}']) {
    assert.deepEqual(parseSettings(bad), defaultSettings);
  }
  const saved = { winners: 2, players: 6, seconds: 5, vibrations: false, tap: true };
  assert.deepEqual(parseSettings(JSON.stringify(saved)), saved);
  assert.equal(parseSettings(JSON.stringify({ ...saved, players: 50 })).players, 50);
});

test('les règles se lisent en une phrase', () => {
  assert.equal(describeRules({ winners: 1, players: null }), '1 gagnant parmi les doigts posés');
  assert.equal(describeRules({ winners: 2, players: 6 }), '2 gagnants sur 6 joueurs');
});

test('le mode « un toucher, un joueur » est gardé', () => {
  assert.equal(parseSettings('{"tap":true}').tap, true);
  assert.equal(parseSettings('{"tap":"oui"}').tap, false);
});
