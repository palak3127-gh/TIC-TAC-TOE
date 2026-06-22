/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  User,
  Cpu,
  RotateCcw,
  Volume2,
  VolumeX,
  Sliders,
  Settings as SettingsIcon,
  Home,
  ArrowLeft,
  Menu,
  Sparkles,
  BarChart4,
  RefreshCw,
  Sun,
  Moon,
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { GameMode, CellValue, GameStats, GameSettings } from '../types';

interface TicTacToeAppProps {
  onCloseApp: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  soundEnabled: boolean;
  onSoundToggle: () => void;
  darkMode: boolean;
  onDarkModeToggle: () => void;
}

// Particle class for golden confetti
class ConfettiParticle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;

  constructor(width: number, height: number) {
    this.x = Math.random() * width;
    this.y = Math.random() * -height - 10;
    this.size = Math.random() * 6 + 4;
    // Luxury shades of gold, cream, bronze
    const colors = ['#f59e0b', '#fbbf24', '#fef3c7', '#d97706', '#b45309', '#fffbeb'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.speedX = Math.random() * 3 - 1.5;
    this.speedY = Math.random() * 3 + 2;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 4 - 2;
  }

  update(width: number, height: number) {
    this.x += this.speedX;
    this.y += this.speedY;
    this.rotation += this.rotationSpeed;

    // Reset when out of bottom bounds
    if (this.y > height) {
      this.y = -20;
      this.x = Math.random() * width;
    }
  }

  draw(ctx: CanvasRenderingContext25D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    ctx.restore();
  }
}

type CanvasRenderingContext25D = CanvasRenderingContext2D;

export default function TicTacToeApp({
  onCloseApp,
  volume,
  onVolumeChange,
  soundEnabled,
  onSoundToggle,
  darkMode,
  onDarkModeToggle,
}: TicTacToeAppProps) {
  // Navigation states
  const [view, setView] = useState<GameMode>('menu');
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);

  // Scoreboards (for current active game session elements)
  const [scores, setScores] = useState({ x: 0, o: 0, draws: 0 });

  // Board setup
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true); // Player or P1 is always X
  const [winner, setWinner] = useState<CellValue | 'draw' | null>(null);
  const [winningCombo, setWinningCombo] = useState<number[] | null>(null);

  // Statistics persisted state
  const [stats, setStats] = useState<GameStats>({
    totalGames: 0,
    wins: 0,
    losses: 0,
    draws: 0,
  });

  // Confetti Canvas references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const particles = useRef<ConfettiParticle[]>([]);

  // Navigation History Queue
  const [history, setHistory] = useState<GameMode[]>(['menu']);

  // Load Persistence Stats on Boot
  useEffect(() => {
    const savedStats = localStorage.getItem('ttt_statistics');
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats));
      } catch (e) {
        console.warn('Error loading stats', e);
      }
    }
  }, []);

  // Update Persistence Storage
  const saveStats = (newStats: GameStats) => {
    setStats(newStats);
    localStorage.setItem('ttt_statistics', JSON.stringify(newStats));
  };

  // Nav helper tracking view history
  const navigateTo = (nextView: GameMode) => {
    playSound('click', volume, soundEnabled);
    setView(nextView);
    setHistory((prev) => [...prev, nextView]);
  };

  const handleBack = () => {
    playSound('click', volume, soundEnabled);
    if (view === 'menu') {
      onCloseApp(); // Exits system context
    } else {
      // Go back to previous screen
      const nextQueue = [...history];
      nextQueue.pop(); // Remove active
      const prev = nextQueue[nextQueue.length - 1] || 'menu';
      setView(prev);
      setHistory(nextQueue.length > 0 ? nextQueue : ['menu']);
    }
  };

  // 3 Section Splash Screen Loading
  useEffect(() => {
    if (!showSplash) return;

    const interval = setInterval(() => {
      setSplashProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setShowSplash(false);
          }, 400);
          return 100;
        }
        return prev + 4;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [showSplash]);

  // Handle Confetti loops
  useEffect(() => {
    if (winner && winner !== 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = canvas.parentElement?.clientWidth || 340;
      canvas.height = canvas.parentElement?.clientHeight || 680;

      // Seed particles
      particles.current = Array.from({ length: 65 }, () => new ConfettiParticle(canvas.width, canvas.height));

      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.current.forEach((p) => {
          p.update(canvas.width, canvas.height);
          p.draw(ctx);
        });
        animationFrameId.current = requestAnimationFrame(loop);
      };
      loop();
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      particles.current = [];
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [winner]);

  // Winning Combinations Map
  const winLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8], // Rows
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8], // Columns
    [0, 4, 8],
    [2, 4, 6], // Diagonals
  ];

  // Reset current active board
  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setWinningCombo(null);
    setIsXNext(true);
  };

  // Reset entire scoreboards
  const handleResetScores = () => {
    playSound('click', volume, soundEnabled);
    setScores({ x: 0, o: 0, draws: 0 });
    resetBoard();
  };

  // Wipe statistics data
  const handleResetStats = () => {
    playSound('click', volume, soundEnabled);
    const zeroStats: GameStats = {
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
    };
    saveStats(zeroStats);
  };

  // Computer Mode AI Engine (Heuristics approach)
  const makeAIMove = (currentBoard: CellValue[]) => {
    // 1. Try to WIN: See if there is a slot where computer ('O') can claim 3-in-a-row
    for (const combo of winLines) {
      const [a, b, c] = combo;
      const vals = [currentBoard[a], currentBoard[b], currentBoard[c]];
      const oCount = vals.filter((v) => v === 'O').length;
      const nullCount = vals.filter((v) => v === null).length;
      if (oCount === 2 && nullCount === 1) {
        const index = combo[vals.indexOf(null)];
        return index;
      }
    }

    // 2. BLOCK player: If user ('X') has 2-in-a-row threat, block them from winning
    for (const combo of winLines) {
      const [a, b, c] = combo;
      const vals = [currentBoard[a], currentBoard[b], currentBoard[c]];
      const xCount = vals.filter((v) => v === 'X').length;
      const nullCount = vals.filter((v) => v === null).length;
      if (xCount === 2 && nullCount === 1) {
        const index = combo[vals.indexOf(null)];
        return index;
      }
    }

    // 3. Grab CENTER: Highly strategic cell
    if (currentBoard[4] === null) {
      return 4;
    }

    // 4. Sweep CORNERS: Preferred strategic targets
    const corners = [0, 2, 6, 8];
    const freeCorners = corners.filter((cell) => currentBoard[cell] === null);
    if (freeCorners.length > 0) {
      return freeCorners[Math.floor(Math.random() * freeCorners.length)];
    }

    // 5. Fallback: Any free cell
    const freeCells = currentBoard
      .map((val, idx) => (val === null ? idx : null))
      .filter((v) => v !== null) as number[];
    if (freeCells.length > 0) {
      return freeCells[Math.floor(Math.random() * freeCells.length)];
    }

    return -1;
  };

  const checkGameResult = (currentBoard: CellValue[]) => {
    // Check win condition
    for (const combo of winLines) {
      const [a, b, c] = combo;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winnerValue: currentBoard[a], combo };
      }
    }

    // Check draw condition
    if (currentBoard.every((cell) => cell !== null)) {
      return { winnerValue: 'draw' as const, combo: null };
    }

    return null;
  };

  const handleCellClick = (index: number) => {
    // Guard clicks if screen is won or full, or computer active
    if (board[index] !== null || winner !== null) return;
    if (view === 'computer' && !isXNext) return; // AI's turn block

    const nextSymbol: CellValue = isXNext ? 'X' : 'O';
    playSound(nextSymbol === 'X' ? 'x' : 'o', volume, soundEnabled);

    const nextBoard = [...board];
    nextBoard[index] = nextSymbol;
    setBoard(nextBoard);

    const result = checkGameResult(nextBoard);

    if (result) {
      processGameEnd(result.winnerValue, result.combo);
    } else {
      // Toggle Turn
      setIsXNext(!isXNext);
    }
  };

  // Triggered when CPU takes turn
  useEffect(() => {
    if (view === 'computer' && !isXNext && winner === null) {
      const timer = setTimeout(() => {
        const aiCellIndex = makeAIMove(board);
        if (aiCellIndex !== -1) {
          playSound('o', volume, soundEnabled);
          const nextBoard = [...board];
          nextBoard[aiCellIndex] = 'O';
          setBoard(nextBoard);

          const result = checkGameResult(nextBoard);
          if (result) {
            processGameEnd(result.winnerValue, result.combo);
          } else {
            setIsXNext(true); // Toggle back to player
          }
        }
      }, 550); // Fluid thinking delay

      return () => clearTimeout(timer);
    }
  }, [isXNext, view, board, winner]);

  const processGameEnd = (outcome: CellValue | 'draw', combo: number[] | null) => {
    setWinner(outcome);
    if (combo) setWinningCombo(combo);

    // Play outcome sounds and increment stats
    if (outcome === 'draw') {
      playSound('draw', volume, soundEnabled);
      setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
      saveStats({
        ...stats,
        totalGames: stats.totalGames + 1,
        draws: stats.draws + 1,
      });
    } else if (outcome === 'X') {
      playSound('win', volume, soundEnabled);
      setScores((prev) => ({ ...prev, x: prev.x + 1 }));
      saveStats({
        ...stats,
        totalGames: stats.totalGames + 1,
        wins: stats.wins + 1,
      });
    } else if (outcome === 'O') {
      if (view === 'computer') {
        playSound('lose', volume, soundEnabled);
        setScores((prev) => ({ ...prev, o: prev.o + 1 }));
        saveStats({
          ...stats,
          totalGames: stats.totalGames + 1,
          losses: stats.losses + 1,
        });
      } else {
        // Player 2 wins
        playSound('win', volume, soundEnabled);
        setScores((prev) => ({ ...prev, o: prev.o + 1 }));
        saveStats({
          ...stats,
          totalGames: stats.totalGames + 1,
          losses: stats.losses + 1, // Store as second player wins count
        });
      }
    }
  };

  // Compute calculated metrics
  const winPercent =
    stats.totalGames > 0 ? Math.round((stats.wins / stats.totalGames) * 100) : 0;

  // Render Styling Hooks based on mode settings
  const themeBg = darkMode
    ? 'linear-gradient(180deg, #180d04 0%, #1d1004 100%)' // Dark chocolate theme
    : 'linear-gradient(180deg, #faf6f0 0%, #f4eae0 100%)'; // Cream gold theme

  const fontColorPrimary = darkMode ? 'text-amber-50' : 'text-stone-900';
  const fontColorSecondary = darkMode ? 'text-amber-200/70' : 'text-stone-600/90';
  const glassCardBg = darkMode ? 'bg-neutral-900/40 border-amber-900/15' : 'bg-white/70 border-amber-200/50';
  const boardGlassBg = darkMode ? 'bg-neutral-950/70' : 'bg-amber-100/30';
  const cellGlassBg = darkMode ? 'bg-neutral-900/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' : 'bg-white/85 shadow-sm';

  return (
    <div
      id="tictactoe-app-viewport"
      className="absolute inset-0 w-full h-full flex flex-col justify-between pt-10 text-white select-none overflow-hidden"
      style={{ background: themeBg }}
    >
      {/* 1. APP ENTRY INTRO SPLASH LAYER */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            id="app-splash-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="absolute inset-0 bg-gradient-to-br from-[#1b0d02] via-[#2a1607] to-[#120801] z-[60] flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Background luxury elements */}
            <div className="absolute top-1/4 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl animate-pulse" />
            <div className="absolute bottom-1/4 w-40 h-40 bg-amber-600/10 rounded-full blur-3xl" />

            {/* Logo box */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: 'spring', damping: 11 }}
              className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-700 to-amber-950 border border-amber-500/40 shadow-[0_12px_30px_-5px_rgba(217,119,6,0.3)] flex items-center justify-center relative mb-6"
            >
              {/* Gold glow circle */}
              <div className="absolute inset-1.5 rounded-2xl border border-amber-400/20" />
              <div className="flex gap-1.5 filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
                <span className="text-3xl font-extrabold text-amber-450 flex items-center justify-center">X</span>
                <span className="text-lg text-amber-200/40 flex items-center justify-center font-serif">/</span>
                <span className="text-3xl font-extrabold text-amber-100 flex items-center justify-center">O</span>
              </div>
            </motion.div>

            {/* Glowing Text Headers */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex flex-col gap-1.5"
            >
              <h2 className="text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 uppercase font-sans drop-shadow-[0_2px_15px_rgba(245,158,11,0.2)]">
                Tic Tac Toe
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-amber-500/80">
                Championship Edition
              </span>
            </motion.div>

            {/* Progress Bar Loading */}
            <div className="w-40 h-[3px] bg-neutral-900 rounded-full mt-12 overflow-hidden border border-white/5 relative">
              <div
                className="h-full bg-gradient-to-r from-amber-600 to-amber-300 rounded-full transition-all duration-100 ease-out"
                style={{ width: `${splashProgress}%` }}
              />
            </div>
            <span className="text-[9px] text-amber-300 font-bold tracking-widest uppercase mt-3.5 opacity-80 min-h-[14px]">
              {splashProgress < 40 ? 'Verifying AI modules...' : splashProgress < 85 ? 'Optimizing layouts...' : 'Welcome to Board!'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. GAME MAIN CORE INTERACTIVE SCREEN CONTAINER */}
      <div className="flex-1 w-full flex flex-col justify-start px-5 relative h-full">
        {/* Dynamic Interactive Background details depending on view */}
        {winner && winner !== 'draw' && (
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-50 rounded-b-[38px] overflow-hidden" />
        )}

        {/* --- VIEW: MENU MODE CHOOSE --- */}
        {view === 'menu' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="flex-1 w-full flex flex-col justify-start pt-4 gap-6"
          >
            {/* Header branding */}
            <div className="text-center flex flex-col items-center mt-2">
              <span className="text-[10px] font-bold tracking-[0.2em] text-amber-500 uppercase leading-none">
                Choose game system
              </span>
              <h3 className={`text-2xl font-black mt-1 tracking-tight ${fontColorPrimary} flex items-center gap-1.5`}>
                <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400 animate-pulse" />
                Select Mode
              </h3>
            </div>

            {/* Card 1: Play With Computer AI */}
            <motion.div
              id="mode-card-computer"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              className={`p-4 rounded-3xl border [box-shadow:0_10px_25px_-5px_rgba(0,0,0,0.15)] flex items-start gap-4 cursor-pointer relative overflow-hidden group ${glassCardBg}`}
              onClick={() => navigateTo('computer')}
            >
              {/* Large ambient gold decoration inside card on hover */}
              <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-500/5 group-hover:bg-amber-500/10 rounded-full blur-xl transition-colors duration-350" />
              
              <div className="w-12 h-12 rounded-2xl bg-amber-600/15 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                <Cpu className="w-6 h-6 text-amber-500" strokeWidth={1.8} />
              </div>
              <div className="flex-1 flex flex-col items-start text-left min-w-0">
                <h4 className={`text-sm font-black ${fontColorPrimary}`}>Play With Computer</h4>
                <p className="text-[11px] font-medium text-stone-500 mt-0.5 leading-relaxed">
                  Challenge the neural CPU. Block lines, swipe tiles, and try to win.
                </p>
                <button id="start-btn-computer" className="mt-3 text-[10px] font-extrabold uppercase tracking-widest text-[#92531a] bg-amber-100 border border-amber-200 px-3.5 py-1.5 rounded-xl hover:bg-amber-200 transition-colors shadow">
                  Start Game
                </button>
              </div>
            </motion.div>

            {/* Card 2: Play With human player */}
            <motion.div
              id="mode-card-player"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              className={`p-4 rounded-3xl border [box-shadow:0_10px_25px_-5px_rgba(0,0,0,0.15)] flex items-start gap-4 cursor-pointer relative overflow-hidden group ${glassCardBg}`}
              onClick={() => navigateTo('player')}
            >
              <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-500/5 group-hover:bg-amber-500/10 rounded-full blur-xl transition-colors duration-350" />
              
              <div className="w-12 h-12 rounded-2xl bg-amber-600/15 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-amber-500" strokeWidth={1.8} />
              </div>
              <div className="flex-1 flex flex-col items-start text-left min-w-0">
                <h4 className={`text-sm font-black ${fontColorPrimary}`}>Play With Player</h4>
                <p className="text-[11px] font-medium text-stone-500 mt-0.5 leading-relaxed">
                  Take turn-based cells alternately on a single device with a friend.
                </p>
                <button id="start-btn-player" className="mt-3 text-[10px] font-extrabold uppercase tracking-widest text-[#92531a] bg-amber-100 border border-amber-200 px-3.5 py-1.5 rounded-xl hover:bg-amber-200 transition-colors shadow">
                  Start Game
                </button>
              </div>
            </motion.div>

            {/* Adaptive statistics summary panel widget inside menu screen */}
            <div className={`p-3.5 rounded-2.5xl border mt-auto [box-shadow:0_8px_20px_-6px_rgba(0,0,0,0.12)] flex items-center justify-between text-left ${glassCardBg}`}>
              <div className="flex items-center gap-3">
                <Trophy className="w-5 h-5 text-amber-550 shrink-0" />
                <div className="flex flex-col">
                  <span className={`text-[11px] font-bold ${fontColorPrimary}`}>Personal Standings</span>
                  <span className="text-[9px] text-stone-500 font-medium">Win Ratio: {winPercent}% • Total: {stats.totalGames}</span>
                </div>
              </div>
              <button
                id="view-stats-short-btn"
                onClick={() => navigateTo('stats')}
                className="p-1 px-3 rounded-lg border border-amber-900/15 text-[10px] font-bold text-amber-500 bg-amber-500/5 hover:bg-amber-550/10 transition-colors"
              >
                Stats
              </button>
            </div>
          </motion.div>
        )}

        {/* --- VIEW: COMPUTER VS PLAYER & DUAL HUMAN PLAYER MODE CHANNELS --- */}
        {(view === 'computer' || view === 'player') && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1 w-full flex flex-col justify-start pt-2 gap-4 h-full"
          >
            {/* Header indicators */}
            <div className="flex items-center justify-between w-full mt-1 px-1 select-none">
              <span className="text-[10px] font-bold tracking-widest text-amber-500 uppercase">
                {view === 'computer' ? 'Versus AI CPU' : 'Pass & Turn play'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  id="game-reset-board-btn"
                  onClick={resetBoard}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/5 active:scale-95 transition-all text-amber-450 cursor-pointer shadow-sm"
                  title="Reset Board"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Scoreboard Block */}
            <div className={`grid grid-cols-3 gap-2 p-2.5 rounded-2.5xl border select-none [box-shadow:0_6px_20px_rgba(0,0,0,0.1)] ${glassCardBg}`}>
              {/* Left Score: Player X */}
              <div className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-amber-500/5 border border-amber-500/15">
                <span className="text-[9px] font-black uppercase text-amber-500 tracking-wider">
                  {view === 'computer' ? 'Player (X)' : 'Player 1 (X)'}
                </span>
                <span className={`text-xl font-black ${fontColorPrimary} mt-0.5`}>{scores.x}</span>
              </div>

              {/* Center Draw */}
              <div className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-neutral-500/5 border border-neutral-500/15">
                <span className="text-[9px] font-black uppercase text-stone-500 tracking-wider">
                  Draws
                </span>
                <span className={`text-xl font-black ${fontColorPrimary} mt-0.5`}>{scores.draws}</span>
              </div>

              {/* Right Score: Opponent O */}
              <div className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-amber-100/10 border border-amber-100/20">
                <span className="text-[9px] font-black uppercase text-amber-400/90 tracking-wider">
                  {view === 'computer' ? 'Robot (O)' : 'Player 2 (O)'}
                </span>
                <span className={`text-xl font-black ${fontColorPrimary} mt-0.5`}>{scores.o}</span>
              </div>
            </div>

            {/* Core Turn indicator banner */}
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold leading-none py-1">
              {winner ? (
                <span className="text-amber-500 tracking-wider uppercase font-extrabold animate-pulse">Match Complete!</span>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className={fontColorSecondary}>Turn:</span>
                  <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-black text-amber-100 uppercase tracking-widest ${
                    isXNext ? 'bg-amber-600/90 border border-amber-500' : 'bg-neutral-800 border border-neutral-700'
                  }`}>
                    {isXNext 
                      ? (view === 'computer' ? 'Player X' : 'P1 (X)') 
                      : (view === 'computer' ? 'Robot O' : 'P2 (O)')}
                  </div>
                </div>
              )}
            </div>

            {/* THE TIC TAC TOE CELL GRID BOARD */}
            <div className="relative flex items-center justify-center w-full my-auto select-none">
              <div className={`p-3 rounded-3xl border border-amber-900/10 grid grid-cols-3 gap-2.5 aspect-square w-full max-w-[280px] shadow-inner ${boardGlassBg}`}>
                {board.map((cellValue, idx) => {
                  const isWinningCell = winningCombo?.includes(idx);
                  return (
                    <motion.button
                      id={`cell-${idx}`}
                      key={idx}
                      whileHover={{ scale: cellValue === null && !winner ? 1.02 : 1 }}
                      whileTap={{ scale: cellValue === null && !winner ? 0.95 : 1 }}
                      onClick={() => handleCellClick(idx)}
                      disabled={cellValue !== null || winner !== null}
                      className={`relative aspect-square rounded-2xl flex items-center justify-center font-black transition-all cursor-pointer border ${cellGlassBg} ${
                        isWinningCell 
                          ? 'border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)] ring-2 ring-amber-400 animate-pulse bg-gradient-to-br from-amber-600 to-amber-700 text-white' 
                          : 'border-amber-900/10 hover:border-amber-800/30'
                      }`}
                    >
                      {/* Visual inner symbol animation */}
                      <AnimatePresence mode="wait">
                        {cellValue && (
                          <motion.span
                            initial={{ scale: 0, rotate: cellValue === 'X' ? -45 : 45, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{ type: 'spring', damping: 12, stiffness: 180 }}
                            className={`text-3xl font-extrabold ${
                              isWinningCell 
                                ? 'text-white' 
                                : cellValue === 'X' 
                                  ? 'text-amber-500 drop-shadow-[0_2px_4px_rgba(217,119,6,0.25)]' 
                                  : 'text-amber-100 drop-shadow-[0_2px_4px_rgba(255,255,255,0.15)]'
                            }`}
                          >
                            {cellValue}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* 3. POST-MATCH OUTCOME POPUP DIALOGUE MODAL */}
            <AnimatePresence>
              {winner && (
                <motion.div
                  id="match-result-popup"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-[10px] bg-black/90 backdrop-blur-md rounded-[38px] flex flex-col items-center justify-center p-6 text-center select-none z-[55] border border-amber-900/30"
                >
                  <motion.div
                    initial={{ y: -15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="w-16 h-16 rounded-full bg-amber-550/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-4"
                  >
                    <Trophy className="w-8 h-8 text-amber-450 fill-amber-400/20 animate-bounce" />
                  </motion.div>

                  <motion.h4
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.18 }}
                    className="text-lg font-bold uppercase tracking-widest text-amber-400"
                  >
                    Match Finished!
                  </motion.h4>

                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.25, type: 'spring', damping: 10 }}
                    className="text-3xl font-black text-white mt-1.5 leading-tight tracking-tight drop-shadow-md"
                  >
                    {winner === 'draw' ? (
                      'Decided as Draw!'
                    ) : winner === 'X' ? (
                      view === 'computer' ? 'You Win! 🎉' : 'Player 1 Wins! 🎉'
                    ) : (
                      view === 'computer' ? 'Computer Wins! 🤖' : 'Player 2 Wins! 🎉'
                    )}
                  </motion.div>

                  <p className="text-[11px] text-white/50 max-w-[220px] mt-2 font-medium">
                    {winner === 'draw' 
                      ? 'No paths captured. Board is fully filled.' 
                      : `A solid performance! ${winner === 'X' ? 'Player X' : 'Player O'} locked a direct line coordinates match.`}
                  </p>

                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32 }}
                    className="flex flex-col gap-2.5 w-full max-w-[200px] mt-6"
                  >
                    <button
                      id="popup-play-again-btn"
                      onClick={resetBoard}
                      className="w-full h-10 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-xs text-white font-black uppercase tracking-wider shadow transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Play Again
                    </button>
                    <button
                      id="popup-new-match-btn"
                      onClick={handleResetScores}
                      className="w-full h-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/5 active:scale-95 text-xs text-white font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                      New Match
                    </button>
                    <button
                      id="popup-back-home-btn"
                      onClick={() => navigateTo('menu')}
                      className="text-[10px] text-amber-400/85 hover:text-amber-300 font-bold tracking-widest uppercase mt-1 cursor-pointer transition-colors"
                    >
                      Back To Menu
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* --- VIEW: SYSTEM STATS --- */}
        {view === 'stats' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="flex-1 w-full flex flex-col justify-start pt-4 gap-4"
          >
            <div className="text-center flex flex-col items-center mt-1">
              <span className="text-[10px] font-bold tracking-[0.2em] text-amber-500 uppercase leading-none">
                Vault Logs
              </span>
              <h3 className={`text-xl font-black mt-1 tracking-tight ${fontColorPrimary} flex items-center gap-2`}>
                <BarChart4 className="w-5 h-5 text-amber-500" />
                Statistics
              </h3>
            </div>

            {/* Statistics Board Grid cards */}
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className={`p-3.5 rounded-2xl border flex flex-col items-start ${glassCardBg}`}>
                <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider">Total Matches</span>
                <span className={`text-2xl font-black ${fontColorPrimary} mt-0.5`}>{stats.totalGames}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border flex flex-col items-start ${glassCardBg}`}>
                <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider">Player Wins</span>
                <span className={`text-2xl font-black ${fontColorPrimary} mt-0.5`}>{stats.wins}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border flex flex-col items-start ${glassCardBg}`}>
                <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider">Loses/CPU Wins</span>
                <span className={`text-2xl font-black ${fontColorPrimary} mt-0.5`}>{stats.losses}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border flex flex-col items-start ${glassCardBg}`}>
                <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider">Draw Matches</span>
                <span className={`text-2xl font-black ${fontColorPrimary} mt-0.5`}>{stats.draws}</span>
              </div>
            </div>

            {/* Performance wheel metrics gauge */}
            <div className={`p-4 rounded-3xl border flex items-center justify-between text-left [box-shadow:0_6px_15px_rgba(0,0,0,0.1)] ${glassCardBg}`}>
              <div className="flex flex-col">
                <span className={`text-xs font-bold ${fontColorPrimary}`}>Victory Ratio</span>
                <span className="text-[10px] text-stone-500 mt-1">Based on matches won relative to losses.</span>
              </div>
              <div className="relative w-14 h-14 rounded-full border-4 border-neutral-800 flex items-center justify-center font-black text-sm text-amber-500 font-mono shadow">
                {/* Simulated circle border fill */}
                <div className="absolute inset-0 rounded-full border-4 border-amber-500/30 -m-1" />
                {winPercent}%
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 mt-auto">
              <button
                id="reset-stats-btn"
                onClick={handleResetStats}
                className="w-full h-11 rounded-2xl border border-red-500/25 bg-red-500/5 hover:bg-red-550/15 active:scale-98 text-xs text-red-500 font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                Clear History Stats
              </button>
            </div>
          </motion.div>
        )}

        {/* --- VIEW: SYSTEM INTERNAL APP SETTINGS --- */}
        {view === 'settings' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="flex-1 w-full flex flex-col justify-start pt-4 gap-4 text-left"
          >
            <div className="text-center flex flex-col items-center mt-1">
              <span className="text-[10px] font-bold tracking-[0.2em] text-amber-500 uppercase leading-none">
                Preferences
              </span>
              <h3 className={`text-xl font-black mt-1 tracking-tight ${fontColorPrimary} flex items-center gap-2`}>
                <SettingsIcon className="w-5 h-5 text-amber-500" />
                App Settings
              </h3>
            </div>

            <div className={`rounded-3xl border divide-y divide-amber-900/10 overflow-hidden ${glassCardBg}`}>
              {/* Option: Sound ON/OFF Toggle */}
              <div className="flex items-center justify-between p-4 px-4.5 bg-transparent">
                <div className="flex flex-col pr-2">
                  <span className={`text-[12px] font-bold ${fontColorPrimary}`}>Sound Effects</span>
                  <span className="text-[9.5px] text-stone-500 mt-0.5">Synthesize active click audio</span>
                </div>
                <button
                  id="sound-toggle-btn"
                  onClick={() => {
                    onSoundToggle();
                    playSound('click', volume, !soundEnabled);
                  }}
                  className={`w-11 h-6 rounded-full p-0.5 transition-all outline-none border cursor-pointer border-transparent ${
                    soundEnabled ? 'bg-amber-600' : 'bg-neutral-800'
                  }`}
                >
                  <div className={`w-[20px] h-[20px] rounded-full bg-white transition-all shadow-md ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Option: Volume Slider Control */}
              <div className="flex flex-col p-4 bg-transparent select-none">
                <div className="flex items-center justify-between">
                  <span className={`text-[12px] font-bold ${fontColorPrimary}`}>System Volume</span>
                  <div className="flex items-center gap-1.5 text-stone-500 text-xs font-mono font-bold leading-none">
                    {soundEnabled ? (
                      volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-stone-400" />
                    )}
                    <span>{volume}%</span>
                  </div>
                </div>
                
                {/* Range Slider track */}
                <div className="flex items-center gap-3 mt-3 w-full">
                  <VolumeX className="w-3.5 h-3.5 text-stone-500" />
                  <input
                    id="volume-range-slider"
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={volume}
                    disabled={!soundEnabled}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      onVolumeChange(val);
                    }}
                    className="flex-1 h-1.5 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-30 disabled:cursor-not-allowed"
                  />
                  <Volume2 className="w-3.5 h-3.5 text-stone-550" />
                </div>
              </div>

              {/* Option: Dark Theme / Light Theme Toggle */}
              <div className="flex items-center justify-between p-4 px-4.5 bg-transparent">
                <div className="flex flex-col">
                  <span className={`text-[12px] font-bold ${fontColorPrimary}`}>Display Palette</span>
                  <span className="text-[9.5px] text-stone-500 mt-0.5">Toggle Golden Cream vs Cocoa Dark</span>
                </div>
                <button
                  id="theme-toggle-btn"
                  onClick={() => {
                    onDarkModeToggle();
                    playSound('click', volume, soundEnabled);
                  }}
                  className="flex items-center gap-1.5 p-1 px-3.5 rounded-full bg-white/10 border border-white/5 hover:bg-white/15 transition-all text-[10px] font-bold text-amber-400"
                >
                  {darkMode ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20 shrink-0" />
                      <span>Cocoa</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-600 fill-amber-300 shrink-0" />
                      <span>Cream</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* General Utilities Card */}
            <div className={`p-4 rounded-3xl border flex flex-col gap-3 [box-shadow:0_6px_15px_rgba(0,0,0,0.1)] ${glassCardBg}`}>
              <span className={`text-[11px] font-bold ${fontColorPrimary} uppercase tracking-wider`}>Session Tools</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="reset-scores-btn"
                  onClick={handleResetScores}
                  className="p-2 py-2.5 rounded-xl border border-amber-900/10 text-stone-700 bg-white hover:bg-neutral-50 active:scale-95 text-[10px] font-extrabold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Wipe Scores
                </button>
                <button
                  id="reset-stats-direct-btn"
                  onClick={handleResetStats}
                  className="p-2 py-2.5 rounded-xl border border-red-900/10 bg-red-100 hover:bg-red-200 active:scale-95 text-[10px] text-red-650 font-extrabold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Wipe Stats
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* 4. TIC TAC TOE APP BOTTOM DEDICATED SYSTEM LAYER NAVIGATION CONTROLS */}
      <div className="w-full px-5 py-3.5 pt-2 select-none z-50 text-neutral-400 border-t border-amber-900/10 bg-black/30 backdrop-blur-md flex items-center justify-between shadow-2xl rounded-t-3xl">
        {/* Navigation control 1: Back key */}
        <button
          id="nav-back-btn"
          aria-label="Back button"
          onClick={handleBack}
          className="flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-90 transition-transform group text-neutral-450 hover:text-amber-500"
        >
          <div className="p-1 px-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
            <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={2.4} />
          </div>
          <span className="text-[9px] font-bold tracking-widest uppercase text-neutral-500 group-hover:text-amber-500">Back</span>
        </button>

        {/* Navigation control 2: Home app closing key */}
        <button
          id="nav-home-btn"
          aria-label="Home button"
          onClick={() => {
            playSound('click', volume, soundEnabled);
            onCloseApp();
          }}
          className="flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-90 transition-transform group text-neutral-450 hover:text-amber-500"
        >
          <div className="p-1 px-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
            <Home className="w-[18px] h-[18px]" strokeWidth={2.4} />
          </div>
          <span className="text-[9px] font-bold tracking-widest uppercase text-neutral-500 group-hover:text-amber-500">Home</span>
        </button>

        {/* Navigation control 3: Recents statistics folder menu key */}
        <button
          id="nav-recents-btn"
          aria-label="Menu statistics button"
          onClick={() => navigateTo('stats')}
          className="flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-90 transition-transform group text-neutral-450 hover:text-amber-500"
        >
          <div className="p-1 px-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
            <Menu className="w-[18px] h-[18px]" strokeWidth={2.4} />
          </div>
          <span className="text-[9px] font-bold tracking-widest uppercase text-neutral-500 group-hover:text-amber-500">Stats</span>
        </button>

        {/* Navigation control 4: Settings key */}
        <button
          id="nav-settings-btn"
          aria-label="Settings button"
          onClick={() => navigateTo('settings')}
          className="flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-90 transition-transform group text-neutral-450 hover:text-amber-500"
        >
          <div className="p-1 px-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
            <Sliders className="w-[18px] h-[18px]" strokeWidth={2.4} />
          </div>
          <span className="text-[9px] font-bold tracking-widest uppercase text-neutral-500 group-hover:text-amber-500">Config</span>
        </button>
      </div>
    </div>
  );
}
