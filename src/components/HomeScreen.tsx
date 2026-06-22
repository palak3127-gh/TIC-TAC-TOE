/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  Search,
  Mail,
  Image,
  Play,
  Settings,
  Calendar,
  Clock,
  Calculator,
  MapPin,
  Mic,
  Sun,
  Gamepad2,
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface HomeScreenProps {
  onOpenTicTacToe: () => void;
  soundEnabled: boolean;
  volume: number;
  currentTimeText: string;
  currentDateText: string;
}

interface AppIcon {
  id: string;
  name: string;
  gradient: string;
  icon: React.ReactNode;
  isGame?: boolean;
}

export default function HomeScreen({
  onOpenTicTacToe,
  soundEnabled,
  volume,
  currentTimeText,
  currentDateText,
}: HomeScreenProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastTimer, setToastTimer] = useState<NodeJS.Timeout | null>(null);

  const showToast = (message: string) => {
    if (toastTimer) clearTimeout(toastTimer);
    setToastMessage(message);
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
    setToastTimer(timer);
  };

  const handleAppTap = (app: AppIcon) => {
    playSound('click', volume, soundEnabled);
    if (app.isGame) {
      onOpenTicTacToe();
    } else {
      showToast(`Launching ${app.name} simulator is restricted. Please tap 'Tic Tac Toe' app!`);
    }
  };

  const appIcons: AppIcon[] = [
    {
      id: 'google',
      name: 'Google',
      gradient: 'from-neutral-100 to-neutral-200',
      icon: (
        <div className="flex items-center justify-center font-black text-lg bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500 bg-clip-text text-transparent">
          G
        </div>
      ),
    },
    {
      id: 'gmail',
      name: 'Gmail',
      gradient: 'from-red-50 to-red-100',
      icon: <Mail className="w-6 h-6 text-red-500" strokeWidth={2} />,
    },
    {
      id: 'calendar',
      name: 'Calendar',
      gradient: 'from-amber-50 to-amber-100',
      icon: (
        <div className="flex flex-col items-center justify-center">
          <span className="text-[7.5px] text-red-500 font-bold leading-none select-none">JUN</span>
          <span className="text-sm font-black text-neutral-800 leading-none mt-0.5">22</span>
        </div>
      ),
    },
    {
      id: 'maps',
      name: 'Maps',
      gradient: 'from-emerald-50 to-emerald-100',
      icon: <MapPin className="w-5 h-5 text-emerald-600" strokeWidth={2} />,
    },
    {
      id: 'photos',
      name: 'Photos',
      gradient: 'from-sky-100 via-yellow-100 to-teal-100',
      icon: <Image className="w-5 h-5 text-slate-800" strokeWidth={2} />,
    },
    {
      id: 'playstore',
      name: 'Play Store',
      gradient: 'from-violet-50 to-indigo-100',
      icon: <Play className="w-5 h-5 text-indigo-600 fill-indigo-600" strokeWidth={2} />,
    },
    {
      id: 'clock',
      name: 'Clock',
      gradient: 'from-neutral-800 to-neutral-900',
      icon: <Clock className="w-5 h-5 text-amber-400" strokeWidth={2} />,
    },
    {
      id: 'calculator',
      name: 'Calculator',
      gradient: 'from-orange-500 to-amber-600',
      icon: <Calculator className="w-5 h-5 text-white" strokeWidth={2} />,
    },
    {
      id: 'camera',
      name: 'Camera',
      gradient: 'from-cyan-500 to-blue-600',
      icon: <Camera className="w-5 h-5 text-white" strokeWidth={2} />,
    },
    {
      id: 'settings',
      name: 'Settings',
      gradient: 'from-slate-700 to-slate-800',
      icon: <Settings className="w-5 h-5 text-slate-300" strokeWidth={2} />,
    },
    {
      id: 'tictactoe',
      name: 'Tic Tac Toe',
      gradient: 'bg-gradient-to-br from-amber-800 via-amber-900 to-neutral-950',
      icon: (
        <div className="flex items-center justify-center gap-0.5 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          <span className="text-sm font-extrabold text-amber-400 select-none drop-shadow-[0_1px_3px_rgb(251,191,36)]">X</span>
          <span className="text-xs text-white/50 select-none font-sans font-medium">/</span>
          <span className="text-sm font-extrabold text-amber-100 select-none drop-shadow-[0_1px_4px_rgba(255,255,255,0.7)]">O</span>
        </div>
      ),
      isGame: true,
    },
  ];

  return (
    <div
      id="homescreen-viewport"
      className="absolute inset-0 w-full h-full flex flex-col justify-start pt-12 pb-6 px-4 text-white select-none overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #180d04 0%, #2e1a0a 45%, #1d1004 100%)',
      }}
    >
      {/* Background ambient orbs */}
      <div className="absolute top-1/4 right-0 w-44 h-44 bg-amber-700/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-44 h-44 bg-amber-600/5 rounded-full blur-2xl pointer-events-none" />

      {/* Weather and Date Display Widget */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-1 mt-3 bg-neutral-900/30 border border-white/5 rounded-3xl p-4 backdrop-blur-md shadow-lg flex items-center justify-between"
      >
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400/80 leading-none">
            {currentDateText}
          </span>
          <span className="text-xl font-bold font-sans text-neutral-100 mt-1 leading-none">
            {currentTimeText}
          </span>
          <span className="text-[10px] text-amber-200/50 mt-1.5 font-medium leading-none">
            Sunny, 74°F • Cupertino
          </span>
        </div>
        <div className="flex flex-col items-center gap-0.5 pr-1">
          <Sun className="w-7 h-7 text-amber-400 fill-amber-400 animate-pulse" />
          <span className="text-[10px] font-bold text-amber-100/95 font-mono">UV Index 4</span>
        </div>
      </motion.div>

      {/* Google Search Widget */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="mx-1 mt-4.5 bg-neutral-900/50 hover:bg-neutral-900/70 border border-white/5 rounded-2xl h-10 px-4 backdrop-blur-md flex items-center justify-between text-white/55 cursor-pointer shadow-md transition-colors"
        onClick={() => showToast('Browser is closed. Please start Tic Tac Toe app!')}
      >
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-amber-500/80" />
          <span className="text-xs font-sans font-medium text-amber-200/60">Search phone...</span>
        </div>
        <div className="flex items-center gap-3">
          <Mic className="w-4 h-4 text-white/50" />
          <div className="w-[18px] h-[18px] rounded-full border border-orange-400/80 p-0.5 flex items-center justify-center font-bold text-[8px] text-orange-400 font-sans">
            G
          </div>
        </div>
      </motion.div>

      {/* Primary Desktop Apps Grid */}
      <div className="mt-8 grid grid-cols-4 gap-y-6 gap-x-2 px-1 z-10 overflow-y-auto max-h-[360px]">
        {appIcons.map((app, index) => {
          const isOurApp = app.isGame;
          return (
            <motion.div
              id={`app-btn-${app.id}`}
              key={app.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.12 + index * 0.04, type: 'spring', stiffness: 260, damping: 20 }}
              className="flex flex-col items-center justify-center cursor-pointer select-none relative group"
              onClick={() => handleAppTap(app)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
            >
              {/* Launcher Squircle Frame */}
              <div
                className={`w-[52px] h-[52px] rounded-[18px] flex items-center justify-center bg-gradient-to-tr shadow-[0_5px_15px_-3px_rgba(0,0,0,0.55)] border border-white/15 relative overflow-hidden ${
                  app.gradient
                } ${
                  isOurApp 
                    ? 'ring-2 ring-amber-500/60 ring-offset-2 ring-offset-neutral-950 animate-pulse shadow-[0_6px_20px_0_rgba(217,119,6,0.3)] hover:brightness-110' 
                    : ''
                }`}
              >
                {/* Visual Glass Sheen on Icons */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-transparent opacity-40 rounded-[18px] pointer-events-none" />
                
                {app.icon}

                {/* Subtle gold badge for our official app */}
                {isOurApp && (
                  <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 ring-1 ring-amber-100" />
                )}
              </div>

              {/* Icon text */}
              <span className={`text-[10px] mt-1.5 text-center font-sans tracking-wide leading-tight truncate w-16 font-medium ${
                isOurApp ? 'text-amber-300 font-black drop-shadow-sm' : 'text-stone-300'
              }`}>
                {app.name}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Android Toast Notifications popups */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-24 left-6 right-6 bg-black/85 border border-amber-900/30 text-amber-200 text-[11px] text-center p-2.5 px-4 rounded-full font-medium leading-relaxed backdrop-blur-md shadow-2xl z-50 flex items-center justify-center gap-2"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Indicators at bottom of homescreen overlay */}
      <div className="mt-auto flex items-center justify-center gap-1">
        <div className="w-1.5 h-1.5 bg-white rounded-full" />
        <div className="w-1.5 h-1.5 bg-white/40 rounded-full" />
        <div className="w-1.5 h-1.5 bg-white/40 rounded-full" />
      </div>
    </div>
  );
}
