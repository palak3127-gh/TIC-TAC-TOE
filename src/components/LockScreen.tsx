/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ChevronUp, ShieldCheck, Mail, Sparkles, MessageSquare } from 'lucide-react';
import { playSound } from '../utils/audio';

interface LockScreenProps {
  currentTimeText: string;
  currentDateText: string;
  onUnlock: () => void;
  soundEnabled: boolean;
  volume: number;
}

export default function LockScreen({
  currentTimeText,
  currentDateText,
  onUnlock,
  soundEnabled,
  volume,
}: LockScreenProps) {
  const handleDragEnd = (_event: any, info: any) => {
    // If user dragged up beyond a threshold (e.g. 50px or velocity)
    if (info.offset.y < -50 || info.velocity.y < -150) {
      triggerUnlock();
    }
  };

  const triggerUnlock = () => {
    playSound('unlock', volume, soundEnabled);
    onUnlock();
  };

  // Static realistic mock notifications
  const notifications = [
    {
      id: '1',
      app: 'Google Play Store',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      title: 'Safety Check',
      msg: 'Google Play Protect verified and installed the Tic Tac Toe app successfully.',
      time: 'Now',
    },
    {
      id: '2',
      app: 'Tic Tac Toe AI',
      icon: <Sparkles className="w-4 h-4 text-amber-400" />,
      title: 'Daily Challenge 🏆',
      msg: "Are you ready? The Computer is waiting. Try to win with 3-in-a-row today!",
      time: '12m ago',
    },
  ];

  return (
    <motion.div
      id="lockscreen-viewport"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 w-full h-full flex flex-col justify-between pt-12 pb-6 px-6 cursor-grab active:cursor-grabbing text-white select-none overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1f1105 0%, #3e240c 50%, #150901 100%)',
      }}
    >
      {/* Decorative Golden Ambient Orbs on Lock Screen */}
      <div className="absolute top-1/3 -left-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-12 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Modern Lockscreen Time and Date Display */}
      <div className="flex flex-col items-center mt-6 text-center z-10 select-none">
        <motion.div 
          initial={{ y: -15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="text-5xl font-extrabold tracking-tight text-amber-50 drop-shadow-[0_2px_12px_rgba(30,15,3,0.6)]"
        >
          {currentTimeText}
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="text-xs font-semibold uppercase tracking-widest text-amber-200/70 mt-1"
        >
          {currentDateText}
        </motion.div>

        {/* Lock Icon */}
        <div className="mt-4 flex items-center justify-center p-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md opacity-85 select-none scale-90">
          <svg className="w-3.5 h-3.5 text-amber-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
      </div>

      {/* Notification Stack */}
      <div className="flex flex-col gap-2.5 max-w-full z-10 my-auto pt-4 overflow-y-auto max-h-[220px]">
        {notifications.map((notif, index) => (
          <motion.div
            id={`lock-notif-${notif.id}`}
            key={notif.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2 + index * 0.1, duration: 0.35, type: 'spring', damping: 15 }}
            className="flex flex-col gap-1 w-full bg-neutral-900/40 p-3 rounded-2xl border border-amber-900/20 backdrop-blur-lg shadow-[0_4px_12px_rgba(0,0,0,0.25)] hover:border-amber-900/40"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] text-amber-100/60 font-semibold tracking-wide uppercase">
                {notif.icon}
                <span>{notif.app}</span>
              </div>
              <span className="text-[9px] text-white/40 font-mono">{notif.time}</span>
            </div>
            <div className="text-xs font-bold text-amber-50">{notif.title}</div>
            <div className="text-[10.5px] text-amber-100/70 leading-relaxed font-sans font-medium">
              {notif.msg}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Swipe Up Area with Drag Controls */}
      <motion.div
        id="swipe-unlock-area"
        drag="y"
        dragConstraints={{ top: -200, bottom: 0 }}
        dragElastic={0.4}
        onDragEnd={handleDragEnd}
        className="relative z-10 flex flex-col items-center justify-end w-full pb-2 h-20 select-none cursor-grab active:cursor-grabbing"
      >
        {/* Animated Chevron up indicator */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="text-amber-300"
        >
          <ChevronUp className="w-5 h-5 mx-auto" />
        </motion.div>

        {/* Swipe Button / Text */}
        <button
          onClick={triggerUnlock}
          id="unlock-slide-handle"
          className="text-center font-sans tracking-widest text-[11px] font-bold text-amber-100/90 hover:text-white uppercase mt-0.5"
        >
          Swipe up or click to unlock
        </button>

        {/* Small horizontal gesture pill */}
        <div className="w-16 h-1 bg-white/30 rounded-full mt-3 shadow-inner pointer-events-none" />
      </motion.div>
    </motion.div>
  );
}
