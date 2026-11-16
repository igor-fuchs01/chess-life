const BOARD_SIZE = 8;
const FILES = "abcdefgh";
const SAN_PIECE_LETTERS = "KQRBN";
const KNIGHT_JUMPS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KING_STEPS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const ROOK_DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const BISHOP_DIRECTIONS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const QUEEN_DIRECTIONS = ROOK_DIRECTIONS.concat(BISHOP_DIRECTIONS);
const WHITE_PAWN_START_ROW = 1;

function readBoardFromPosition(position) {
  const board = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    board.push([]);
    for (let column = 0; column < BOARD_SIZE; column++) {
      board[row].push("");
    }
  }

  const pieceTexts = position.split(" ");
  for (let index = 0; index < pieceTexts.length; index++) {
    const pieceText = pieceTexts[index];
    const piece = pieceText[0];
    const column = FILES.indexOf(pieceText[1]);
    const row = Number(pieceText[2]) - 1;
    board[row][column] = piece;
  }
  return board;
}

function getTargets(board, row, column) {
  switch (board[row][column].toLowerCase()) {
    case "p":
      return getPawnTargets(board, row, column);
    case "n":
      return getStepTargets(board, row, column, KNIGHT_JUMPS);
    case "k":
      return getStepTargets(board, row, column, KING_STEPS);
    case "r":
      return getSlideTargets(board, row, column, ROOK_DIRECTIONS);
    case "b":
      return getSlideTargets(board, row, column, BISHOP_DIRECTIONS);
    default:
      return getSlideTargets(board, row, column, QUEEN_DIRECTIONS);
  }
}

function getStepTargets(board, row, column, steps) {
  const targets = [];

  for (let index = 0; index < steps.length; index++) {
    const targetRow = row + steps[index][0];
    const targetColumn = column + steps[index][1];
    if (isInsideBoard(targetRow, targetColumn) && !isSameColor(board, row, column, targetRow, targetColumn)) {
      targets.push({ row: targetRow, column: targetColumn });
    }
  }
  return targets;
}

function getSlideTargets(board, row, column, directions) {
  const targets = [];

  for (let index = 0; index < directions.length; index++) {
    const rowStep = directions[index][0];
    const columnStep = directions[index][1];
    let targetRow = row + rowStep;
    let targetColumn = column + columnStep;

    while (isInsideBoard(targetRow, targetColumn) && !isSameColor(board, row, column, targetRow, targetColumn)) {
      targets.push({ row: targetRow, column: targetColumn });
      if (board[targetRow][targetColumn] !== "") {
        break;
      }

      targetRow += rowStep;
      targetColumn += columnStep;
    }
  }
  return targets;
}

function getPawnTargets(board, row, column) {
  const targets = [];

  // Only White's pawns move forward here: Black's replies are never pawn moves.
  if (board[row + 1][column] === "") {
    targets.push({ row: row + 1, column: column });

    if (row === WHITE_PAWN_START_ROW && board[row + 2][column] === "") {
      targets.push({ row: row + 2, column: column });
    }
  }

  return targets;
}

function movePiece(board, from, to) {
  board[to.row][to.column] = board[from.row][from.column];
  board[from.row][from.column] = "";
}

function readSanMove(san) {
  const move = san.replace("+", "").replace("#", "");
  let letter = "P";
  if (SAN_PIECE_LETTERS.includes(move[0])) {
    letter = move[0];
  }

  return {
    piece: letter,
    square: move.slice(-2)
  };
}

function writeSanMove(board, from, to) {
  const letter = board[from.row][from.column];
  const isCapture = board[to.row][to.column] !== "";
  const square = getSquareName(to.row, to.column);

  if (letter === "P" && isCapture) {
    return `${FILES[from.column]}x${square}`;
  }
  if (letter === "P") {
    return square;
  }
  if (isCapture) {
    return letter + "x" + square;
  }
  return letter + square;
}

function getSquareName(row, column) {
  return FILES[column] + (row + 1);
}

function isWhitePiece(piece) {
  return piece === piece.toUpperCase();
}

function isSameColor(board, row, column, targetRow, targetColumn) {
  const target = board[targetRow][targetColumn];
  return target !== "" && isWhitePiece(target) === isWhitePiece(board[row][column]);
}

function isInsideBoard(row, column) {
  return row >= 0 && row < BOARD_SIZE && column >= 0 && column < BOARD_SIZE;
}
