import {
  createGame,
  drawNextNumber,
  getCardNumbers,
  getCompletedLines,
  getGameStatus,
} from './bingo.js';

const cardBody = document.querySelector('#card-body');
const currentNumber = document.querySelector('#current-number');
const statusText = document.querySelector('#status');
const drawButton = document.querySelector('#draw-button');
const newGameButton = document.querySelector('#new-game-button');
const progressBar = document.querySelector('#progress-bar');
const progressText = document.querySelector('#progress-text');
const historyList = document.querySelector('#history');
const historyEmpty = document.querySelector('#history-empty');

let game = createGame();

function renderCard() {
  const called = new Set(game.calledNumbers);
  const fragment = document.createDocumentFragment();

  game.card.forEach((row) => {
    const tableRow = document.createElement('tr');
    row.forEach((number) => {
      const cell = document.createElement('td');
      if (number === null) {
        cell.className = 'empty';
        cell.setAttribute('aria-label', 'Casilla vacía');
      } else {
        const isCalled = called.has(number);
        cell.textContent = String(number);
        cell.dataset.number = String(number);
        cell.classList.add(isCalled ? 'called' : 'pending');
        cell.setAttribute('aria-label', `Número ${number}: ${isCalled ? 'cantado' : 'pendiente'}`);
      }
      tableRow.append(cell);
    });
    fragment.append(tableRow);
  });

  cardBody.replaceChildren(fragment);
}

function renderHistory() {
  const fragment = document.createDocumentFragment();
  [...game.calledNumbers].reverse().forEach((number, index) => {
    const item = document.createElement('li');
    item.textContent = String(number);
    if (index === 0 && game.lastNumber !== null) item.className = 'latest';
    fragment.append(item);
  });

  historyList.replaceChildren(fragment);
  historyList.hidden = game.calledNumbers.length === 0;
  historyEmpty.hidden = game.calledNumbers.length > 0;
}

function renderStatus() {
  const status = getGameStatus(game.card, game.calledNumbers);
  const lines = getCompletedLines(game.card, game.calledNumbers);
  statusText.className = 'status';

  if (status === 'bingo') {
    statusText.textContent = '¡BINGO! Has completado todo el cartón.';
    statusText.classList.add('success');
  } else if (status === 'line') {
    statusText.textContent = `¡Línea completada! Tienes ${lines.length === 1 ? 'una fila completa' : `${lines.length} filas completas`}. Puedes seguir para el bingo.`;
    statusText.classList.add('line');
  } else if (game.calledNumbers.length === 0) {
    statusText.textContent = 'Pulsa «Sacar número» para empezar la partida.';
  } else {
    const called = new Set(game.calledNumbers);
    const remaining = getCardNumbers(game.card).filter((number) => !called.has(number)).length;
    statusText.textContent = `Te faltan ${remaining} números para el bingo.`;
  }

  drawButton.disabled = status === 'bingo' || game.remainingNumbers.length === 0;
  drawButton.textContent = game.remainingNumbers.length === 0
    ? 'No quedan números'
    : status === 'bingo'
      ? '¡Bingo completado!'
      : 'Sacar número';
}

function render() {
  renderCard();
  renderHistory();
  renderStatus();

  currentNumber.textContent = game.lastNumber === null ? '—' : String(game.lastNumber);
  currentNumber.classList.toggle('has-number', game.lastNumber !== null);
  currentNumber.setAttribute(
    'aria-label',
    game.lastNumber === null ? 'Aún no se ha cantado ningún número' : `Número cantado: ${game.lastNumber}`,
  );
  progressBar.value = game.calledNumbers.length;
  progressText.textContent = `${game.calledNumbers.length} de 90 números cantados`;
}

drawButton.addEventListener('click', () => {
  game = drawNextNumber(game);
  render();
});

newGameButton.addEventListener('click', () => {
  game = createGame();
  render();
});

render();
