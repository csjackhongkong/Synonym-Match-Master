/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Timer, Trophy, AlertCircle } from 'lucide-react';

// Synonym pairs for the game
const SYNONYM_PAIRS = [
  { word: 'Fast', match: 'Quick' },
  { word: 'Happy', match: 'Joyful' },
  { word: 'Angry', match: 'Mad' },
  { word: 'Quiet', match: 'Silent' },
  { word: 'Large', match: 'Big' },
  { word: 'Small', match: 'Tiny' },
  { word: 'Brave', match: 'Courageous' },
  { word: 'Rich', match: 'Wealthy' },
];

interface Card {
  id: number;
  word: string;
  match: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function App() {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost' | 'idle'>('idle');

  // Initialize game
  const initGame = useCallback(() => {
    const gameCards: Card[] = [];
    SYNONYM_PAIRS.forEach((pair, index) => {
      // Add both words of the pair
      gameCards.push({
        id: index * 2,
        word: pair.word,
        match: pair.match,
        isFlipped: false,
        isMatched: false,
      });
      gameCards.push({
        id: index * 2 + 1,
        word: pair.match,
        match: pair.word,
        isFlipped: false,
        isMatched: false,
      });
    });

    // Shuffle cards
    const shuffledCards = gameCards.sort(() => Math.random() - 0.5);
    setCards(shuffledCards);
    setFlippedCards([]);
    setScore(0);
    setTimeLeft(60);
    setGameState('playing');
  }, []);

  // Timer logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('lost');
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // Handle card click
  const handleCardClick = (id: number) => {
    if (gameState !== 'playing' || flippedCards.length === 2) return;
    
    const card = cards.find(c => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

    const newCards = cards.map(c => 
      c.id === id ? { ...c, isFlipped: true } : c
    );
    setCards(newCards);
    
    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      const [firstId, secondId] = newFlipped;
      const firstCard = cards.find(c => c.id === firstId)!;
      const secondCard = newCards.find(c => c.id === secondId)!;

      if (firstCard.match === secondCard.word) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === firstId || c.id === secondId 
              ? { ...c, isMatched: true } 
              : c
          ));
          setScore(prev => prev + 10);
          setFlippedCards([]);
          
          // Check for win
          if (score + 10 === SYNONYM_PAIRS.length * 10) {
            setGameState('won');
          }
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === firstId || c.id === secondId 
              ? { ...c, isFlipped: false } 
              : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-teal-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="bg-teal-600 p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Synonym Match Master -by Ken Cheung</h1>
            <p className="text-teal-100 opacity-90">Find the pairs of words with the same meaning!</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-teal-700/50 px-4 py-2 rounded-2xl border border-teal-500/30">
              <Timer className="w-5 h-5" />
              <span className={`text-xl font-mono font-bold ${timeLeft <= 10 ? 'text-red-300 animate-pulse' : ''}`}>
                {timeLeft}s
              </span>
            </div>
            <div className="flex items-center gap-2 bg-teal-700/50 px-4 py-2 rounded-2xl border border-teal-500/30">
              <Trophy className="w-5 h-5" />
              <span className="text-xl font-bold">{score}</span>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="p-6 md:p-10 relative">
          {gameState === 'idle' ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mb-6">
                <Trophy className="w-12 h-12 text-teal-600" />
              </div>
              <h2 className="text-4xl font-bold text-slate-800 mb-4 italic serif">Ready to Play?</h2>
              <p className="text-slate-600 mb-8 max-w-md">
                Match all 8 synonym pairs before the time runs out. Good luck, student!
              </p>
              <button 
                onClick={initGame}
                className="bg-teal-600 hover:bg-teal-700 text-white px-10 py-4 rounded-2xl font-bold text-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-teal-200"
              >
                Start Game
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {cards.map((card) => (
                  <div 
                    key={card.id}
                    className="aspect-square perspective-1000 cursor-pointer"
                    onClick={() => handleCardClick(card.id)}
                  >
                    <motion.div
                      className="relative w-full h-full transition-all duration-500 preserve-3d"
                      animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      {/* Front of Card (Face Down) */}
                      <div className="absolute inset-0 backface-hidden bg-linear-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-md border-4 border-white/20">
                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                          <span className="text-white text-3xl font-bold">?</span>
                        </div>
                      </div>

                      {/* Back of Card (Face Up) */}
                      <div 
                        className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl flex items-center justify-center p-2 text-center shadow-inner border-2 transition-colors duration-300 ${
                          card.isMatched 
                            ? 'bg-teal-50 border-teal-500 text-teal-700' 
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      >
                        <span className="text-lg md:text-xl font-bold break-words">{card.word}</span>
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>

              {/* Game Over Overlays */}
              <AnimatePresence>
                {(gameState === 'won' || gameState === 'lost') && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute inset-0 z-10 flex items-center justify-center p-6"
                  >
                    <div className="bg-white/95 backdrop-blur-sm p-10 rounded-3xl shadow-2xl border border-slate-200 text-center max-w-sm w-full">
                      {gameState === 'won' ? (
                        <>
                          <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Trophy className="w-10 h-10 text-teal-600" />
                          </div>
                          <h2 className="text-4xl font-bold text-teal-600 mb-2">You Win!</h2>
                          <p className="text-slate-600 mb-8">Fantastic job! You've mastered these synonyms.</p>
                        </>
                      ) : (
                        <>
                          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="w-10 h-10 text-red-600" />
                          </div>
                          <h2 className="text-4xl font-bold text-red-600 mb-2">Time's Up!</h2>
                          <p className="text-slate-600 mb-8">Don't worry, you can try again to beat the clock!</p>
                        </>
                      )}
                      
                      <div className="flex flex-col gap-3">
                        <div className="bg-slate-50 p-4 rounded-2xl mb-4">
                          <p className="text-sm text-slate-500 uppercase tracking-widest font-bold">Final Score</p>
                          <p className="text-3xl font-bold text-slate-800">{score}</p>
                        </div>
                        <button 
                          onClick={initGame}
                          className="w-full bg-teal-600 hover:bg-teal-700 text-white py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2"
                        >
                          <RotateCcw className="w-5 h-5" />
                          Play Again
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* Footer Controls */}
        {gameState !== 'idle' && (
          <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-center">
            <button 
              onClick={initGame}
              className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              Restart Game
            </button>
          </div>
        )}
      </div>

      {/* Global CSS for 3D effects */}
      <style dangerouslySetInnerHTML={{ __html: `
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}} />
    </div>
  );
}
