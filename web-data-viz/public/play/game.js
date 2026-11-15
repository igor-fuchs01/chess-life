const PIECE_SYMBOLS = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};

const currentUser = getSessionUser();
const boardElement = document.getElementById("board");
const statusElement = document.getElementById("game-status");
const moveListElement = document.getElementById("move-list");
const gameMessage = document.getElementById("game-message");
const retryButton = document.getElementById("retry-button");
const nextLink = document.getElementById("next-link");

let listId;
let exercise;
let board;
let moves;
let lastMove;
let result;
let selectedSquare;
let targets;

function startPage() {
  const address = new URLSearchParams(window.location.search);
  listId = address.get("lista");
  const exerciseId = Number(address.get("exercicio"));

  if (!listId || !exerciseId) {
    window.location = "play.html";
    return;
  }

  document.getElementById("back-link").href = `play.html?lista=${listId}`;
  retryButton.addEventListener("click", startAttempt);

  loadExercise(exerciseId);
  loadNextExercise(exerciseId);
}

async function loadExercise(exerciseId) {
  try {
    const response = await fetch(`/exercicios/buscar/${exerciseId}`);
    if (!response.ok) {
      showMessage(gameMessage, await response.text(), "error");
      return;
    }

    exercise = await response.json();
    document.getElementById("exercise-title").textContent = exercise.titulo;
    startAttempt();
  } catch {
    showMessage(gameMessage, "Não foi possível conectar ao servidor para carregar o exercício.", "error");
  }
}

async function loadNextExercise(exerciseId) {
  try {
    const response = await fetch(`/exercicios/listar/${listId}/${currentUser.id}`);
    if (response.status !== 200) {
      return;
    }

    const exercises = await response.json();
    for (let index = 0; index < exercises.length - 1; index++) {
      if (exercises[index].id === exerciseId) {
        nextLink.href = `game.html?lista=${listId}&exercicio=${exercises[index + 1].id}`;
      }
    }
  } catch {
    // Without the list, the page simply offers no next exercise.
  }
}

function startAttempt() {
  board = readBoardFromPosition(exercise.posicao);
  moves = [];
  lastMove = null;
  result = null;
  selectedSquare = null;
  targets = [];

  retryButton.hidden = true;
  nextLink.hidden = true;
  gameMessage.className = "message";
  render();
}

function handleSquareClick(row, column) {
  const isOpponentTurn = moves.length % 2 === 1;
  if (result || isOpponentTurn) {
    return;
  }

  if (isTarget(row, column)) {
    playUserMove(selectedSquare, { row, column });
    return;
  }

  const piece = board[row][column];
  if (piece !== "" && isWhitePiece(piece)) {
    selectedSquare = { row, column };
    targets = getTargets(board, row, column);
  } else {
    selectedSquare = null;
    targets = [];
  }
  render();
}

function playUserMove(from, to) {
  const solutionSan = exercise.solucao[moves.length];
  const expected = readSanMove(solutionSan);
  const isRight = board[from.row][from.column] === expected.piece && getSquareName(to.row, to.column) === expected.square;

  if (isRight) {
    moves.push(solutionSan);
  } else {
    moves.push(writeSanMove(board, from, to));
  }
  applyMove(from, to);

  if (!isRight) {
    endAttempt("wrong");
    return;
  }
  if (moves.length === exercise.solucao.length) {
    endAttempt("solved");
    return;
  }
  render();
  setTimeout(playOpponentReply, 500);
}

function playOpponentReply() {
  const san = exercise.solucao[moves.length];
  const reply = readSanMove(san);
  const blackPiece = reply.piece.toLowerCase();

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let column = 0; column < BOARD_SIZE; column++) {
      if (board[row][column] !== blackPiece) {
        continue;
      }

      const pieceTargets = getTargets(board, row, column);
      for (let index = 0; index < pieceTargets.length; index++) {
        const target = pieceTargets[index];
        if (getSquareName(target.row, target.column) === reply.square) {
          moves.push(san);
          applyMove({ row, column }, target);
          render();
          return;
        }
      }
    }
  }
}

function applyMove(from, to) {
  movePiece(board, from, to);
  lastMove = { from, to };
  selectedSquare = null;
  targets = [];
}

function endAttempt(attemptResult) {
  result = attemptResult;
  retryButton.hidden = false;
  nextLink.hidden = attemptResult !== "solved" || !nextLink.getAttribute("href");
  render();
  saveAttempt();
}

async function saveAttempt() {
  const attempt = {
    fk_lista: listId,
    fk_exercicio: exercise.id,
    lances: moves
  };

  try {
    const response = await fetch(`/tentativas/cadastrar/${currentUser.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attempt)
    });

    if (!response.ok) {
      showMessage(gameMessage, "Não foi possível salvar a tentativa.", "error");
      return;
    }
    showMessage(gameMessage, "Tentativa salva no seu dashboard.", "success");
  } catch {
    showMessage(gameMessage, "Não foi possível conectar ao servidor para salvar a tentativa.", "error");
  }
}

function render() {
  renderBoard();
  renderStatus();
  renderMoveList();
}

function renderBoard() {
  const checkedKing = findCheckedKing();
  boardElement.innerHTML = "";

  for (let row = BOARD_SIZE - 1; row >= 0; row--) {
    for (let column = 0; column < BOARD_SIZE; column++) {
      boardElement.appendChild(createSquare(row, column, checkedKing));
    }
  }
}

function createSquare(row, column, checkedKing) {
  const piece = board[row][column];
  const square = document.createElement("button");
  square.type = "button";
  square.addEventListener("click", () => handleSquareClick(row, column));

  if ((row + column) % 2 === 0) {
    square.className = "dark";
  } else {
    square.className = "light";
  }

  if (piece !== "") {
    square.textContent = PIECE_SYMBOLS[piece];
  }

  if (isTarget(row, column)) {
    if (piece !== "") {
      square.classList.add("capture");
    } else {
      square.classList.add("target");
    }
  }
  if (isSameSquare(selectedSquare, row, column)) {
    square.classList.add("selected");
  }
  if (lastMove && (isSameSquare(lastMove.from, row, column) || isSameSquare(lastMove.to, row, column))) {
    if (result === "wrong") {
      square.classList.add("wrong-move");
    } else {
      square.classList.add("last-move");
    }
  }
  if (isSameSquare(checkedKing, row, column)) {
    square.classList.add("check");
  }
  return square;
}

function findCheckedKing() {
  const lastSan = moves[moves.length - 1];
  // Only the user's solution moves carry "+" or "#", so the sign tells the check without checking the rules.
  if (!lastSan || !(lastSan.endsWith("+") || lastSan.endsWith("#"))) {
    return null;
  }

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let column = 0; column < BOARD_SIZE; column++) {
      if (board[row][column] === "k") {
        return { row, column };
      }
    }
  }
  return null;
}

function renderStatus() {
  statusElement.classList.toggle("wrong", result === "wrong");
  if (result === "solved") {
    statusElement.textContent = "Xeque-mate! Exercício resolvido.";
    return;
  }
  if (result === "wrong") {
    statusElement.textContent = "Lance errado. Tente de novo.";
    return;
  }
  if (moves.length % 2 === 1) {
    statusElement.textContent = "O adversário está respondendo…";
    return;
  }

  const movesLeft = Math.ceil((exercise.solucao.length - moves.length) / 2);
  statusElement.textContent = `Brancas jogam e dão mate em ${movesLeft}.`;
}

function renderMoveList() {
  moveListElement.innerHTML = "";
  document.getElementById("moves-empty").hidden = moves.length > 0;

  for (let index = 0; index < moves.length; index += 2) {
    const line = document.createElement("li");
    const movePair = moves.slice(index, index + 2).join(" ");
    line.textContent = `${index / 2 + 1}. ${movePair}`;
    moveListElement.appendChild(line);
  }
}

function isTarget(row, column) {
  for (let index = 0; index < targets.length; index++) {
    if (targets[index].row === row && targets[index].column === column) {
      return true;
    }
  }
  return false;
}

function isSameSquare(square, row, column) {
  return square !== null && square.row === row && square.column === column;
}
