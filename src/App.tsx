/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Board } from './components/Board';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from './utils/sounds';
import { MapPin, Train, TreePine } from 'lucide-react';

type GameState = 'menu' | 'playing' | 'gameover';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [level, setLevel] = useState<number>(1);
  const [winner, setWinner] = useState<'r' | 'b' | null>(null);

  const startGame = (lvl: number) => {
    playSound('click');
    setLevel(lvl);
    setGameState('playing');
    setWinner(null);
  };

  const handleGameOver = (w: 'r' | 'b') => {
    setWinner(w);
    setGameState('gameover');
  };

  const backToMenu = () => {
    playSound('click');
    setGameState('menu');
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4 font-sans overflow-hidden relative">
      {/* Background Elements - Ershui / Changhua Vibe */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-10 left-10 text-emerald-800 flex items-center gap-2">
          <TreePine size={48} />
          <span className="text-2xl font-serif font-bold">八卦山脈</span>
        </div>
        <div className="absolute bottom-10 right-10 text-stone-600 flex items-center gap-2">
          <span className="text-2xl font-serif font-bold">二水車站</span>
          <Train size={48} />
        </div>
        <div className="absolute top-1/4 right-1/4 text-yellow-600 flex items-center gap-2 opacity-50">
          <span className="text-xl font-serif">白柚</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'menu' && (
          <motion.div 
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl text-center max-w-md w-full z-10 border border-stone-200"
          >
            <div className="flex justify-center mb-4 text-emerald-700">
              <MapPin size={32} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-stone-800 mb-2 font-serif">二水阿爸的象棋</h1>
            <p className="text-stone-500 mb-8 font-serif">彰化二水特製版 • 輕鬆玩</p>
            
            <div className="space-y-4">
              <button 
                onClick={() => startGame(1)}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xl font-bold transition-colors shadow-md"
              >
                初級 (Level 1) - 散步
              </button>
              <button 
                onClick={() => startGame(2)}
                className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl text-xl font-bold transition-colors shadow-md"
              >
                中級 (Level 2) - 泡茶
              </button>
              <button 
                onClick={() => startGame(3)}
                className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xl font-bold transition-colors shadow-md"
              >
                高級 (Level 3) - 輸贏
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div 
            key="playing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full flex flex-col items-center z-10"
          >
            <div className="flex justify-between items-center w-full max-w-[500px] mb-4 px-2">
              <button 
                onClick={backToMenu}
                className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-lg font-bold transition-colors shadow-sm"
              >
                返回 (Back)
              </button>
              <div className="text-stone-700 font-bold font-serif text-lg bg-white/50 px-4 py-1 rounded-full shadow-sm">
                難度: {level === 1 ? '初級' : level === 2 ? '中級' : '高級'}
              </div>
            </div>
            
            <Board level={level} onGameOver={handleGameOver} />
          </motion.div>
        )}

        {gameState === 'gameover' && (
          <motion.div 
            key="gameover"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full">
              <h2 className={`text-5xl font-bold mb-4 font-serif ${winner === 'r' ? 'text-red-600' : 'text-stone-800'}`}>
                {winner === 'r' ? '阿爸贏了！' : '阿爸輸了...'}
              </h2>
              <p className="text-stone-500 mb-8 text-lg">
                {winner === 'r' ? '太厲害了，再來一局嗎？' : '沒關係，喝口茶再挑戰！'}
              </p>
              <button 
                onClick={backToMenu}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xl font-bold transition-colors shadow-md"
              >
                回主選單
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
