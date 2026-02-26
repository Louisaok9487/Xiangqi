import { Piece, Move, getValidMoves, applyMove, isGameOver } from './xiangqi';

const PIECE_VALUES: Record<string, number> = {
  'G': 10000,
  'R': 900,
  'C': 450,
  'H': 400,
  'E': 200,
  'A': 200,
  'S': 100
};

const HORSE_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 10, 20, 20, 20, 20, 20, 10, 0],
  [0, 20, 30, 40, 40, 40, 30, 20, 0],
  [0, 30, 40, 50, 50, 50, 40, 30, 0],
  [0, 30, 40, 50, 50, 50, 40, 30, 0],
  [0, 30, 40, 50, 50, 50, 40, 30, 0],
  [0, 30, 40, 50, 50, 50, 40, 30, 0],
  [0, 20, 30, 40, 40, 40, 30, 20, 0],
  [0, 10, 20, 20, 20, 20, 20, 10, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

function evaluate(board: Piece[][]): number {
  let score = 0;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p) {
        const val = PIECE_VALUES[p[1]] || 0;
        let posBonus = 0;
        if (p[1] === 'S') {
          const crossed = p[0] === 'r' ? r < 5 : r > 4;
          if (crossed) {
            posBonus += 30;
            if (c > 2 && c < 6) posBonus += 20;
            const advanced = p[0] === 'r' ? (4 - r) : (r - 5);
            posBonus += advanced * 10;
          }
        } else if (p[1] === 'H') {
          posBonus += HORSE_PST[r][c];
        } else if (p[1] === 'R') {
          if (c === 4) posBonus += 20;
          if (c === 3 || c === 5) posBonus += 10;
        }
        
        if (p[0] === 'b') {
          score += val + posBonus;
        } else {
          score -= val + posBonus;
        }
      }
    }
  }
  return score;
}

let searchEndTime = 0;
let abortSearch = false;
let nodes = 0;

export function getBestMove(board: Piece[][], maxDepth: number, timeLimitMs: number = 2000): Move | null {
  searchEndTime = Date.now() + timeLimitMs;
  abortSearch = false;
  nodes = 0;
  
  let bestMove: Move | null = null;
  
  for (let depth = 1; depth <= maxDepth; depth++) {
    let currentBestMove: Move | null = null;
    let maxEval = -Infinity;
    
    const moves = getValidMoves(board, 'b');
    moves.sort((a, b) => {
      const scoreA = a.captured ? PIECE_VALUES[a.captured[1]] : 0;
      const scoreB = b.captured ? PIECE_VALUES[b.captured[1]] : 0;
      return scoreB - scoreA;
    });

    for (const move of moves) {
      const newBoard = applyMove(board, move);
      const ev = minimax(newBoard, depth - 1, -Infinity, Infinity, false);
      
      if (abortSearch) break;
      
      if (ev > maxEval) {
        maxEval = ev;
        currentBestMove = move;
      }
    }
    
    if (abortSearch) break;
    if (currentBestMove) {
      bestMove = currentBestMove;
    }
  }
  
  return bestMove;
}

function minimax(board: Piece[][], depth: number, alpha: number, beta: number, isMaximizing: boolean): number {
  if ((nodes++ & 1023) === 0 && Date.now() > searchEndTime) {
    abortSearch = true;
    return 0;
  }
  
  const winner = isGameOver(board);
  if (winner === 'b') return 10000 + depth;
  if (winner === 'r') return -10000 - depth;
  if (depth === 0) return evaluate(board);

  if (isMaximizing) {
    let maxEval = -Infinity;
    const moves = getValidMoves(board, 'b');
    moves.sort((a, b) => (b.captured ? PIECE_VALUES[b.captured[1]] : 0) - (a.captured ? PIECE_VALUES[a.captured[1]] : 0));
    
    for (const move of moves) {
      const ev = minimax(applyMove(board, move), depth - 1, alpha, beta, false);
      if (abortSearch) return 0;
      maxEval = Math.max(maxEval, ev);
      alpha = Math.max(alpha, ev);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    const moves = getValidMoves(board, 'r');
    moves.sort((a, b) => (b.captured ? PIECE_VALUES[b.captured[1]] : 0) - (a.captured ? PIECE_VALUES[a.captured[1]] : 0));
    
    for (const move of moves) {
      const ev = minimax(applyMove(board, move), depth - 1, alpha, beta, true);
      if (abortSearch) return 0;
      minEval = Math.min(minEval, ev);
      beta = Math.min(beta, ev);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}
