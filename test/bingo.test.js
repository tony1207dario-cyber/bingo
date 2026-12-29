import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCard,
  createGame,
  drawNextNumber,
  getCardNumbers,
  getCompletedLines,
  getGameStatus,
  hasBingo,
} from '../bingo.js';

function seededRandom(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

test('createCard genera cartones válidos y aleatorios', () => {
  for (let seed = 1; seed <= 100; seed += 1) {
    const card = createCard(seededRandom(seed));
    const numbers = getCardNumbers(card);

    assert.equal(card.length, 3);
    assert.ok(card.every((row) => row.length === 9));
    assert.equal(numbers.length, 15);
    assert.equal(new Set(numbers).size, 15);
    assert.ok(card.every((row) => row.filter((number) => number !== null).length === 5));
    assert.ok(card.every((row, rowIndex) => row.every((number, columnIndex) => {
      if (number === null) return true;
      return number >= columnIndex * 10 + 1
        && number <= columnIndex * 10 + 10
        && rowIndex >= 0;
    })));
    assert.ok(Array.from({ length: 9 }, (_, column) => column).every((column) => (
      card.some((row) => row[column] !== null)
    )));
  }
});

test('createGame empieza con 90 números pendientes', () => {
  const game = createGame(seededRandom(42));
  assert.equal(game.calledNumbers.length, 0);
  assert.equal(game.remainingNumbers.length, 90);
  assert.equal(game.lastNumber, null);
  assert.equal(getCardNumbers(game.card).length, 15);
});

test('drawNextNumber saca números sin repetición y no muta el estado', () => {
  const state = {
    calledNumbers: [],
    remainingNumbers: [1, 2, 3],
    lastNumber: null,
  };
  const next = drawNextNumber(state, () => 0);

  assert.equal(next.lastNumber, 1);
  assert.deepEqual(next.calledNumbers, [1]);
  assert.deepEqual(next.remainingNumbers, [2, 3]);
  assert.deepEqual(state.remainingNumbers, [1, 2, 3]);
  assert.deepEqual(state.calledNumbers, []);
});

test('drawNextNumber gestiona el final del sorteo', () => {
  let state = {
    calledNumbers: [],
    remainingNumbers: [1, 2],
    lastNumber: null,
  };
  state = drawNextNumber(state, () => 0);
  state = drawNextNumber(state, () => 0);

  assert.deepEqual(state.calledNumbers, [1, 2]);
  assert.equal(state.remainingNumbers.length, 0);

  const exhausted = drawNextNumber(state, () => 0);
  assert.equal(exhausted.lastNumber, null);
  assert.deepEqual(exhausted.calledNumbers, [1, 2]);
});

test('getCompletedLines detecta filas completas', () => {
  const card = [
    [1, 2, 3, 4, 5, null, null, null, null],
    [6, null, 7, null, 8, null, 9, null, 10],
    [null, 11, null, 12, null, 13, null, 14, null],
  ];

  assert.deepEqual(getCompletedLines(card, [1, 2, 3, 4, 5]), [0]);
  assert.deepEqual(getCompletedLines(card, [1, 2, 3, 4]), []);
  assert.equal(getGameStatus(card, [1, 2, 3, 4, 5]), 'line');
});

test('hasBingo y getGameStatus detectan el cartón completo', () => {
  const card = createCard(seededRandom(7));
  const numbers = getCardNumbers(card);

  assert.equal(hasBingo(card, numbers.slice(0, -1)), false);
  assert.equal(hasBingo(card, numbers), true);
  assert.equal(getGameStatus(card, numbers), 'bingo');
});
