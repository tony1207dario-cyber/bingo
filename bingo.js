export const TOTAL_NUMBERS = 90;

const range = (start, end) => Array.from({ length: end - start + 1 }, (_, index) => start + index);

function shuffled(values, random) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.min(Math.floor(random() * (index + 1)), index);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function randomRowPattern(random) {
  return shuffled(range(0, 8), random).slice(0, 5).sort((a, b) => a - b);
}

export function createCard(random = Math.random) {
  const firstRow = randomRowPattern(random);
  const secondRow = randomRowPattern(random);
  const covered = new Set([...firstRow, ...secondRow]);
  const missing = range(0, 8).filter((column) => !covered.has(column));
  const available = range(0, 8).filter((column) => !missing.includes(column));
  const thirdRow = [
    ...missing,
    ...shuffled(available, random).slice(0, 5 - missing.length),
  ].sort((a, b) => a - b);
  const patterns = [firstRow, secondRow, thirdRow];
  const card = Array.from({ length: 3 }, () => Array(9).fill(null));

  for (let column = 0; column < 9; column += 1) {
    const rows = patterns.reduce((result, pattern, row) => {
      if (pattern.includes(column)) result.push(row);
      return result;
    }, []);
    const numbers = shuffled(range(column * 10 + 1, column * 10 + 10), random).slice(0, rows.length);
    rows.forEach((row, index) => {
      card[row][column] = numbers[index];
    });
  }

  return card;
}

export function createGame(random = Math.random) {
  return {
    card: createCard(random),
    calledNumbers: [],
    remainingNumbers: range(1, TOTAL_NUMBERS),
    lastNumber: null,
  };
}

export function drawNextNumber(state, random = Math.random) {
  if (state.remainingNumbers.length === 0) {
    return { ...state, lastNumber: null };
  }

  const index = Math.min(
    Math.floor(random() * state.remainingNumbers.length),
    state.remainingNumbers.length - 1,
  );
  const number = state.remainingNumbers[index];

  return {
    ...state,
    calledNumbers: [...state.calledNumbers, number],
    remainingNumbers: state.remainingNumbers.filter((_, itemIndex) => itemIndex !== index),
    lastNumber: number,
  };
}

export function getCardNumbers(card) {
  return card.flat().filter((number) => number !== null);
}

export function getCompletedLines(card, calledNumbers) {
  const called = new Set(calledNumbers);
  return card.reduce((lines, row, rowIndex) => {
    const numbers = row.filter((number) => number !== null);
    if (numbers.length > 0 && numbers.every((number) => called.has(number))) {
      lines.push(rowIndex);
    }
    return lines;
  }, []);
}

export function hasBingo(card, calledNumbers) {
  const called = new Set(calledNumbers);
  const numbers = getCardNumbers(card);
  return numbers.length > 0 && numbers.every((number) => called.has(number));
}

export function getGameStatus(card, calledNumbers) {
  if (hasBingo(card, calledNumbers)) return 'bingo';
  if (getCompletedLines(card, calledNumbers).length > 0) return 'line';
  return 'playing';
}
