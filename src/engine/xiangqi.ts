export type Color = 'r' | 'b';
export type PieceType = 'G' | 'A' | 'E' | 'H' | 'R' | 'C' | 'S';
export type Piece = `${Color}${PieceType}` | '';

export const INITIAL_BOARD: Piece[][] = [
  ['bR', 'bH', 'bE', 'bA', 'bG', 'bA', 'bE', 'bH', 'bR'],
  ['', '', '', '', '', '', '', '', ''],
  ['', 'bC', '', '', '', '', '', 'bC', ''],
  ['bS', '', 'bS', '', 'bS', '', 'bS', '', 'bS'],
  ['', '', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', '', ''],
  ['rS', '', 'rS', '', 'rS', '', 'rS', '', 'rS'],
  ['', 'rC', '', '', '', '', '', 'rC', ''],
  ['', '', '', '', '', '', '', '', ''],
  ['rR', 'rH', 'rE', 'rA', 'rG', 'rA', 'rE', 'rH', 'rR'],
];

export interface Move {
  r1: number; c1: number;
  r2: number; c2: number;
  piece: Piece;
  captured: Piece;
}

export function getValidMoves(board: Piece[][], color: Color): Move[] {
  const moves: Move[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p[0] === color) {
        moves.push(...getPieceMoves(board, r, c));
      }
    }
  }
  return moves;
}

export function getPieceMoves(board: Piece[][], r: number, c: number): Move[] {
  const p = board[r][c];
  if (!p) return [];
  const color = p[0] as Color;
  const type = p[1] as PieceType;
  const moves: Move[] = [];

  const addMove = (r2: number, c2: number) => {
    if (r2 >= 0 && r2 < 10 && c2 >= 0 && c2 < 9) {
      const target = board[r2][c2];
      if (!target || target[0] !== color) {
        moves.push({ r1: r, c1: c, r2, c2, piece: p, captured: target });
      }
    }
  };

  const isPalace = (r2: number, c2: number, cColor: Color) => {
    if (c2 < 3 || c2 > 5) return false;
    if (cColor === 'r') return r2 >= 7 && r2 <= 9;
    return r2 >= 0 && r2 <= 2;
  };

  if (type === 'G') {
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dr, dc] of dirs) {
      const r2 = r + dr, c2 = c + dc;
      if (isPalace(r2, c2, color)) addMove(r2, c2);
    }
    // Flying general
    let r2 = r + (color === 'r' ? -1 : 1);
    while (r2 >= 0 && r2 < 10) {
      const target = board[r2][c];
      if (target) {
        if (target[1] === 'G' && target[0] !== color) {
          addMove(r2, c);
        }
        break;
      }
      r2 += (color === 'r' ? -1 : 1);
    }
  } else if (type === 'A') {
    const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (const [dr, dc] of dirs) {
      const r2 = r + dr, c2 = c + dc;
      if (isPalace(r2, c2, color)) addMove(r2, c2);
    }
  } else if (type === 'E') {
    const dirs = [[2, 2], [2, -2], [-2, 2], [-2, -2]];
    for (const [dr, dc] of dirs) {
      const r2 = r + dr, c2 = c + dc;
      const eyeR = r + dr / 2, eyeC = c + dc / 2;
      if (r2 >= 0 && r2 < 10 && c2 >= 0 && c2 < 9) {
        // Check river
        if (color === 'r' && r2 < 5) continue;
        if (color === 'b' && r2 > 4) continue;
        if (!board[eyeR][eyeC]) addMove(r2, c2);
      }
    }
  } else if (type === 'H') {
    const dirs = [
      [2, 1, 1, 0], [2, -1, 1, 0], [-2, 1, -1, 0], [-2, -1, -1, 0],
      [1, 2, 0, 1], [-1, 2, 0, 1], [1, -2, 0, -1], [-1, -2, 0, -1]
    ];
    for (const [dr, dc, legR, legC] of dirs) {
      const r2 = r + dr, c2 = c + dc;
      if (r2 >= 0 && r2 < 10 && c2 >= 0 && c2 < 9) {
        if (!board[r + legR][c + legC]) addMove(r2, c2);
      }
    }
  } else if (type === 'R') {
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dr, dc] of dirs) {
      let r2 = r + dr, c2 = c + dc;
      while (r2 >= 0 && r2 < 10 && c2 >= 0 && c2 < 9) {
        const target = board[r2][c2];
        if (!target) {
          addMove(r2, c2);
        } else {
          if (target[0] !== color) addMove(r2, c2);
          break;
        }
        r2 += dr; c2 += dc;
      }
    }
  } else if (type === 'C') {
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dr, dc] of dirs) {
      let r2 = r + dr, c2 = c + dc;
      let jumped = false;
      while (r2 >= 0 && r2 < 10 && c2 >= 0 && c2 < 9) {
        const target = board[r2][c2];
        if (!jumped) {
          if (!target) {
            addMove(r2, c2);
          } else {
            jumped = true;
          }
        } else {
          if (target) {
            if (target[0] !== color) addMove(r2, c2);
            break;
          }
        }
        r2 += dr; c2 += dc;
      }
    }
  } else if (type === 'S') {
    const dir = color === 'r' ? -1 : 1;
    addMove(r + dir, c);
    const crossed = color === 'r' ? r < 5 : r > 4;
    if (crossed) {
      addMove(r, c + 1);
      addMove(r, c - 1);
    }
  }

  return moves;
}

export function applyMove(board: Piece[][], move: Move): Piece[][] {
  const newBoard = board.map(row => [...row]);
  newBoard[move.r2][move.c2] = newBoard[move.r1][move.c1];
  newBoard[move.r1][move.c1] = '';
  return newBoard;
}

export function isGameOver(board: Piece[][]): Color | null {
  let rG = false, bG = false;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 'rG') rG = true;
      if (board[r][c] === 'bG') bG = true;
    }
  }
  if (!rG) return 'b';
  if (!bG) return 'r';
  return null;
}

export function isInCheck(board: Piece[][], color: Color): boolean {
  const opponent = color === 'r' ? 'b' : 'r';
  const moves = getValidMoves(board, opponent);
  return moves.some(m => m.captured && m.captured[1] === 'G');
}
