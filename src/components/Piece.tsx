import React from 'react';
import { Piece as PieceType } from '../engine/xiangqi';
import { motion } from 'motion/react';

interface PieceProps {
  piece: PieceType;
  isSelected?: boolean;
  isLastMove?: boolean;
  onClick?: () => void;
}

const PIECE_CHARS: Record<string, string> = {
  'rG': '帥', 'rA': '仕', 'rE': '相', 'rH': '傌', 'rR': '俥', 'rC': '炮', 'rS': '兵',
  'bG': '將', 'bA': '士', 'bE': '象', 'bH': '馬', 'bR': '車', 'bC': '砲', 'bS': '卒'
};

export const Piece: React.FC<PieceProps> = ({ piece, isSelected, isLastMove, onClick }) => {
  if (!piece) return null;
  
  const isRed = piece[0] === 'r';
  const char = PIECE_CHARS[piece];
  
  return (
    <motion.div
      className={`
        relative flex items-center justify-center
        w-[90%] h-[90%] rounded-full shadow-md
        bg-[#f0d9b5] border-2 cursor-pointer
        ${isRed ? 'text-red-700 border-red-800' : 'text-black border-gray-800'}
        ${isSelected ? 'ring-4 ring-yellow-400 ring-opacity-70 scale-110 z-10' : ''}
        ${isLastMove ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}
      `}
      style={{
        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.2), 2px 4px 6px rgba(0,0,0,0.3)'
      }}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="absolute inset-0 rounded-full border border-white/40 m-[2px]"></div>
      <span className="text-xl sm:text-2xl md:text-3xl font-bold font-serif" style={{ textShadow: '1px 1px 0px rgba(255,255,255,0.5)' }}>
        {char}
      </span>
    </motion.div>
  );
};
