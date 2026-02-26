import React, { useState, useEffect } from 'react';
import { Piece as PieceComponent } from './Piece';
import { Piece as PieceType, Move, getValidMoves, applyMove, isGameOver, INITIAL_BOARD, isInCheck } from '../engine/xiangqi';
import { getBestMove } from '../engine/ai';
import { playSound } from '../utils/sounds';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Undo2 } from 'lucide-react';

interface BoardProps {
  level: number;
  onGameOver: (winner: 'r' | 'b') => void;
}

export const Board: React.FC<BoardProps> = ({ level, onGameOver }) => {
  const [board, setBoard] = useState<PieceType[][]>(INITIAL_BOARD);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);

  const [history, setHistory] = useState<PieceType[][][]>([]);
  const [undosLeft, setUndosLeft] = useState(3);
  const [checkWarning, setCheckWarning] = useState(false);

  // Calculate depth based on level (1: depth 2, 2: depth 3, 3: depth 4)
  const aiDepth = level + 1;
  const aiTimeLimit = level === 1 ? 1000 : level === 2 ? 2000 : 3000;

  useEffect(() => {
    if (!isPlayerTurn) {
      const timer = setTimeout(() => {
        const move = getBestMove(board, aiDepth, aiTimeLimit);
        if (move) {
          const newBoard = applyMove(board, move);
          setBoard(newBoard);
          setLastMove(move);
          playSound(move.captured ? 'capture' : 'move');
          
          const winner = isGameOver(newBoard);
          if (winner) {
            playSound(winner === 'r' ? 'win' : 'lose');
            onGameOver(winner);
          } else {
            if (isInCheck(newBoard, 'r')) {
              setCheckWarning(true);
              playSound('lose');
            }
            setIsPlayerTurn(true);
          }
        } else {
          // AI has no moves, player wins
          playSound('win');
          onGameOver('r');
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, board, aiDepth, aiTimeLimit, onGameOver]);

  const handleSquareClick = (r: number, c: number) => {
    if (!isPlayerTurn || checkWarning) return;

    const piece = board[r][c];
    
    // If a piece is already selected, check if clicking on a valid move
    if (selected) {
      const move = validMoves.find(m => m.r2 === r && m.c2 === c);
      if (move) {
        setHistory([...history, board]); // Save state before player move
        
        // Execute move
        const newBoard = applyMove(board, move);
        setBoard(newBoard);
        setSelected(null);
        setValidMoves([]);
        setLastMove(move);
        playSound(move.captured ? 'capture' : 'move');
        
        const winner = isGameOver(newBoard);
        if (winner) {
          playSound('win');
          onGameOver(winner);
        } else {
          setIsPlayerTurn(false);
        }
        return;
      }
    }

    // Select a player's piece
    if (piece && piece[0] === 'r') {
      setSelected([r, c]);
      playSound('click');
      const moves = getValidMoves(board, 'r').filter(m => m.r1 === r && m.c1 === c);
      setValidMoves(moves);
    } else {
      setSelected(null);
      setValidMoves([]);
    }
  };

  const handleUndo = () => {
    if (undosLeft > 0 && history.length > 0 && isPlayerTurn) {
      playSound('click');
      const prevBoard = history[history.length - 1];
      setBoard(prevBoard);
      setHistory(history.slice(0, -1));
      setUndosLeft(undosLeft - 1);
      setLastMove(null);
      setSelected(null);
      setValidMoves([]);
      setCheckWarning(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-[500px] flex justify-end mb-2 px-2">
        <button
          onClick={handleUndo}
          disabled={undosLeft === 0 || history.length === 0 || !isPlayerTurn}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-colors shadow-sm ${
            undosLeft > 0 && history.length > 0 && isPlayerTurn
              ? 'bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300'
              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
          }`}
        >
          <Undo2 size={20} />
          悔棋 ({undosLeft}/3)
        </button>
      </div>

      <div className="relative w-full max-w-[500px] aspect-[9/10] bg-[#e6c280] border-4 border-[#8b5a2b] shadow-2xl rounded-sm p-2 sm:p-4">
        {/* Board Grid Background */}
        <div className="absolute top-[5%] bottom-[5%] left-[5.55%] right-[5.55%] border-2 border-[#8b5a2b] flex flex-col pointer-events-none">
          {/* Top Half */}
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={`tr-${r}`} className="flex-1 flex">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={`tc-${r}-${i}`} className="flex-1 border-r border-b border-[#8b5a2b] last:border-r-0"></div>
              ))}
            </div>
          ))}
          
          {/* River */}
          <div className="flex-1 flex items-center justify-center border-b border-[#8b5a2b]">
            <span className="text-[#8b5a2b] font-serif text-xl sm:text-2xl tracking-[2em] ml-[2em] opacity-60">楚河漢界</span>
          </div>

          {/* Bottom Half */}
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={`br-${r}`} className="flex-1 flex">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={`bc-${r}-${i}`} className={`flex-1 border-r ${r < 3 ? 'border-b' : ''} border-[#8b5a2b] last:border-r-0`}></div>
              ))}
            </div>
          ))}
          
          {/* Palaces */}
          <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
            {/* Black Palace */}
            <line x1="37.5%" y1="0" x2="62.5%" y2="22.22%" stroke="#8b5a2b" strokeWidth="1" />
            <line x1="62.5%" y1="0" x2="37.5%" y2="22.22%" stroke="#8b5a2b" strokeWidth="1" />
            {/* Red Palace */}
            <line x1="37.5%" y1="77.77%" x2="62.5%" y2="100%" stroke="#8b5a2b" strokeWidth="1" />
            <line x1="62.5%" y1="77.77%" x2="37.5%" y2="100%" stroke="#8b5a2b" strokeWidth="1" />
          </svg>
        </div>

        {/* Pieces Layer */}
        <div className="absolute inset-2 sm:inset-4 grid grid-cols-9 grid-rows-10">
          {board.map((row, r) => 
            row.map((piece, c) => {
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              const isValidMove = validMoves.some(m => m.r2 === r && m.c2 === c);
              const isLastMove = (lastMove?.r1 === r && lastMove?.c1 === c) || (lastMove?.r2 === r && lastMove?.c2 === c);

              return (
                <div 
                  key={`${r}-${c}`} 
                  className="relative flex items-center justify-center"
                  onClick={() => handleSquareClick(r, c)}
                >
                  {piece && (
                    <PieceComponent 
                      piece={piece} 
                      isSelected={isSelected} 
                      isLastMove={isLastMove}
                    />
                  )}
                  {isValidMove && (
                    <div className="absolute w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full opacity-60 z-20 pointer-events-none"></div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Check Warning Modal */}
      <AnimatePresence>
        {checkWarning && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 bg-red-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 rounded-sm"
          >
            <div className="bg-white p-6 rounded-2xl shadow-2xl text-center max-w-[80%] border-4 border-red-500">
              <div className="flex justify-center mb-2 text-red-600">
                <AlertTriangle size={48} />
              </div>
              <h2 className="text-3xl font-bold mb-2 font-serif text-red-600">將軍！</h2>
              <p className="text-stone-600 mb-6 font-serif text-lg">阿爸，注意您的帥被攻擊了！</p>
              <button 
                onClick={() => {
                  playSound('click');
                  setCheckWarning(false);
                }}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-lg font-bold transition-colors shadow-md"
              >
                我知道了 (OK)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
