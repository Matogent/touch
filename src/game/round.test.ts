import assert from 'node:assert/strict';
import { test } from 'node:test';

import { canDraw, initialRound, pick, RESULT_HOLD_MS, roundReducer, type Round, type Rules } from './round.ts';

const auto: Rules = { winners: 1, players: null };

function down(round: Round, ids: string[], rules = auto, now = 0): Round {
  return roundReducer(round, {
    type: 'down',
    touches: ids.map((id) => ({ id, x: 0, y: 0 })),
    active: [...round.touching, ...ids],
    rules,
    now,
  });
}
const up = (round: Round, ids: string[], rules = auto) => roundReducer(round, { type: 'up', ids, rules });
const draw = (round: Round, winners: string[], now = 0) =>
  roundReducer(round, { type: 'draw', countdown: round.countdown, winners, positions: [], now });

test('il faut toujours au moins un perdant', () => {
  assert.equal(canDraw(1, auto), false);
  assert.equal(canDraw(2, auto), true);
  assert.equal(canDraw(3, { winners: 3, players: null }), false);
  assert.equal(canDraw(4, { winners: 3, players: null }), true);
});

test('avec un nombre de joueurs fixe, on attend exactement ce nombre', () => {
  const rules = { winners: 1, players: 4 };
  assert.deepEqual([3, 4, 5].map((n) => canDraw(n, rules)), [false, true, false]);
});

test('pick tire le bon nombre de gagnants distincts', () => {
  const winners = pick(['a', 'b', 'c', 'd', 'e'], 3);
  assert.equal(new Set(winners).size, 3);
});

test('pick est équitable', () => {
  const wins = [0, 0, 0, 0];
  const draws = 40_000;
  for (let i = 0; i < draws; i++) for (const w of pick([0, 1, 2, 3], 2)) wins[w]++;
  for (const count of wins) assert.ok(Math.abs(count / draws - 0.5) < 0.02, `fréquence ${count / draws}`);
});

test('un doigt qui arrive ou part relance le compte à rebours', () => {
  const two = down(down(initialRound, ['a']), ['b']);
  assert.equal(two.phase, 'counting');
  const three = down(two, ['c']);
  assert.equal(three.countdown, two.countdown + 1);
  const back = up(three, ['c']);
  assert.equal(back.countdown, three.countdown + 1);
  assert.equal(up(back, ['b']).phase, 'waiting');
});

test('un compte à rebours interrompu ne peut plus tirer', () => {
  const two = down(initialRound, ['a', 'b']);
  const three = down(two, ['c']);
  const late = roundReducer(three, { type: 'draw', countdown: two.countdown, winners: ['a'], positions: [], now: 0 });
  assert.equal(late.phase, 'counting');
});

test('le résultat reste affiché quand les doigts se lèvent, puis une nouvelle manche démarre', () => {
  const result = draw(down(initialRound, ['a', 'b']), ['b'], 1000);
  const lifted = up(result, ['a', 'b']);
  assert.equal(lifted.phase, 'result');
  assert.equal(lifted.fingers.length, 2);

  const tooSoon = down(lifted, ['c'], auto, 1000 + RESULT_HOLD_MS - 1);
  assert.equal(tooSoon.phase, 'result');

  const next = down(lifted, ['c'], auto, 1000 + RESULT_HOLD_MS);
  assert.equal(next.phase, 'waiting');
  assert.deepEqual(next.fingers.map((f) => f.id), ['c']);
  assert.equal(next.number, 1);
});

test("tant qu'un doigt n'est pas levé, le résultat ne disparaît pas", () => {
  const result = draw(down(initialRound, ['a', 'b']), ['b']);
  const oneLeft = up(result, ['a']);
  assert.equal(down(oneLeft, ['c'], auto, 99_999).phase, 'result');
});

test('un doigt fantôme est retiré au prochain appui', () => {
  const two = down(initialRound, ['a', 'b']);
  const next = roundReducer(two, {
    type: 'down', touches: [{ id: 'c', x: 0, y: 0 }], active: ['b', 'c'], rules: auto, now: 0,
  });
  assert.deepEqual(next.fingers.map((f) => f.id), ['b', 'c']);
});

test('chaque doigt a sa propre couleur, même après un départ', () => {
  const round = down(up(down(initialRound, ['a', 'b', 'c']), ['b']), ['d']);
  assert.equal(new Set(round.fingers.map((f) => f.color)).size, 3);
});

test("aucune limite sur le nombre de doigts, et toujours une couleur chacun", () => {
  const ids = Array.from({ length: 40 }, (_, i) => String(i));
  const round = down(initialRound, ids);
  assert.equal(round.fingers.length, 40);
  assert.equal(new Set(round.fingers.map((f) => f.color)).size, 40);
});

test('le tirage retient la dernière position de chaque doigt', () => {
  const two = down(initialRound, ['a', 'b']);
  const result = roundReducer(two, {
    type: 'draw', countdown: two.countdown, winners: ['b'], positions: [{ id: 'b', x: 30, y: 40 }], now: 0,
  });
  assert.deepEqual(result.fingers.map(({ x, y }) => [x, y]), [[0, 0], [30, 40]]);
});

const place = (round: Round, ...spots: [string, number][]) =>
  roundReducer(round, { type: 'place', touches: spots.map(([id, x]) => ({ id, x, y: 0 })) });
const go = (round: Round, rules = auto) => roundReducer(round, { type: 'go', rules });

test('un toucher pose un joueur qui reste, sans lancer le compte à rebours', () => {
  const round = place(place(initialRound, ['a', 0]), ['b', 100], ['c', 200]);
  assert.deepEqual(round.fingers.map((finger) => finger.id), ['a', 'b', 'c']);
  assert.equal(round.phase, 'waiting');
});

test('un double appui au même endroit ne pose pas deux joueurs', () => {
  assert.equal(place(place(initialRound, ['a', 0]), ['b', 20]).fingers.length, 1);
});

test('GO attend au moins un perdant, puis plus personne ne peut se poser', () => {
  assert.equal(go(place(initialRound, ['a', 0])).phase, 'waiting');
  const counting = go(place(initialRound, ['a', 0], ['b', 100]));
  assert.equal(counting.phase, 'counting');
  assert.equal(place(counting, ['c', 200]).fingers.length, 2);
  assert.equal(go(counting).countdown, counting.countdown);
});

test('annuler arrête le compte à rebours, puis retire le dernier joueur', () => {
  const counting = go(place(initialRound, ['a', 0], ['b', 100]));
  const stopped = roundReducer(counting, { type: 'undo' });
  assert.deepEqual([stopped.phase, stopped.fingers.length], ['waiting', 2]);
  assert.equal(draw(stopped, ['a']).phase, 'waiting');
  assert.deepEqual(roundReducer(stopped, { type: 'undo' }).fingers.map((finger) => finger.id), ['a']);
});

test('rejouer garde les joueurs, effacer les retire', () => {
  const result = draw(go(place(initialRound, ['a', 0], ['b', 100])), ['b']);
  const again = roundReducer(result, { type: 'again' });
  assert.deepEqual([again.phase, again.fingers.length, again.winners.length], ['waiting', 2, 0]);
  assert.equal(roundReducer(result, { type: 'clear' }).fingers.length, 0);
});
