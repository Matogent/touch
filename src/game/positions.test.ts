import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createPositions } from './positions.ts';

test('un numéro de doigt réutilisé suit le nouveau disque, à sa nouvelle place', () => {
  const positions = createPositions();
  const seen: string[] = [];
  positions.set([{ id: '0', x: 1, y: 1 }]);
  const stopOld = positions.follow('0', (x, y) => seen.push(`ancien ${x},${y}`));

  positions.keep(['0']);
  positions.set([{ id: '0', x: 5, y: 5 }]);
  stopOld();
  positions.follow('0', (x, y) => seen.push(`nouveau ${x},${y}`));
  positions.set([{ id: '0', x: 6, y: 6 }]);
  assert.deepEqual(seen, ['ancien 1,1', 'ancien 5,5', 'nouveau 5,5', 'nouveau 6,6']);
});

test('les doigts partis sont oubliés', () => {
  const positions = createPositions();
  positions.set([{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 0 }]);
  positions.keep(['b']);
  assert.deepEqual(positions.all().map((p) => p.id), ['b']);
});
