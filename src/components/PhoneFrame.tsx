/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, Signal, Battery, Volume2, VolumeX, Volume1 } from 'lucide-react';
import { playSound } from '../utils/audio';

interface PhoneFrameProps {
  children: React.ReactNode;
  isPoweredOn: boolean;
  onPowerToggle: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  soundEnabled: boolean;
  batteryPercent: number;
  currentDateText: string;
  currentTimeText: string;
}

export default function PhoneFrame({
  children,
  isPoweredOn,
  onPowerToggle,
  volume,
  onVolumeChange,
  soundEnabled,
  batteryPercent,
  currentDateText,
  currentTimeText,
}: PhoneFrameProps) {
  const [showVolumeUI, setShowVolumeUI] = useState(false);
  const [volumeUITimer, setVolumeUITimer] = useState<NodeJS.Timeout | null>(null);

  // Trigger volume HUD when volume changes
  const triggerVolumeHUD = (newVol: number) => {
    onVolumeChange(newVol);
    playSound('volume', newVol, soundEnabled);
    setShowVolumeUI(true);

    if (volumeUITimer) {
      clearTimeout(volumeUITimer);
    }

    const timer = setTimeout(() => {
      setShowVolumeUI(false);
    }, 2000);
    setVolumeUITimer(timer);
  };

  const handleVolumeUp = () => {
    if (!isPoweredOn) return;
    const nextVal = Math.min(volume + 10, 100);
    triggerVolumeHUD(nextVal);
  };

  const handleVolumeDown = () => {
    if (!isPoweredOn) return;
    const nextVal = Math.max(volume - 10, 0);
    triggerVolumeHUD(nextVal);
  };

  useEffect(() => {
    return () => {
      if (volumeUITimer) clearTimeout(volumeUITimer);
    };
  }, [volumeUITimer]);

  return (
    <div id="phone-simulation-container" className="relative flex flex-col items-center justify-center min-h-screen bg-neutral-950 p-4 overflow-hidden selection:bg-amber-800 selection:text-white">
      {/* Background ambient lighting effects to ground the device */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-950/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-amber-900/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Decorative Title/Platform Header (Subtle, out of frame) */}
      <div className="mb-4 text-center z-10 pointer-events-none select-none">
        <h1 className="text-xl font-bold tracking-widest text-amber-100/90 font-sans uppercase">
          Nexus Brown OS
        </h1>
        <p className="text-xs text-amber-500/60 font-mono mt-1">
          Interactive Android & Game Simulator
        </p>
      </div>

      {/* Phone chassis */}
      <div className="relative flex items-center justify-center">
        {/* Physical Left Side Volume Buttons */}
        <div className="absolute -left-[5px] top-[140px] flex flex-col gap-3 z-20">
          {/* Volume Up */}
          <button
            id="physical-volume-up-btn"
            onClick={handleVolumeUp}
            className="w-[5px] h-[50px] bg-neutral-800 border-l border-y border-neutral-700/80 rounded-l active:translate-x-[2px] transition-transform duration-75 cursor-pointer shadow-md"
            title="Volume Up"
          />
          {/* Volume Down */}
          <button
            id="physical-volume-down-btn"
            onClick={handleVolumeDown}
            className="w-[5px] h-[50px] bg-neutral-800 border-l border-y border-neutral-700/80 rounded-l active:translate-x-[2px] transition-transform duration-75 cursor-pointer shadow-md"
            title="Volume Down"
          />
        </div>

        {/* Physical Right Side Power Button */}
        <div className="absolute -right-[5px] top-[180px] z-20">
          <button
            id="physical-power-btn"
            onClick={onPowerToggle}
            className={`w-[5px] h-[60px] border-r border-y rounded-r active:-translate-x-[2px] transition-all duration-75 cursor-pointer shadow-md ${
              isPoweredOn 
                ? 'bg-amber-600 border-amber-500/80 shadow-amber-600/30' 
                : 'bg-neutral-800 border-neutral-700/80'
            }`}
            title="Power On / Off"
          />
        </div>

        {/* Core Metal Phone Outer Frame */}
        <div className="relative w-[360px] h-[740px] bg-neutral-900 rounded-[50px] p-[10px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border-4 border-neutral-800/80 ring-2 ring-neutral-700/40">
          
          {/* Inner bezel lines */}
          <div className="absolute inset-0 rounded-[46px] border border-neutral-650/30 pointer-events-none" />

          {/* Top Speaker Ear Piece */}
          <div className="absolute top-[4px] left-1/2 -translate-x-1/2 w-[60px] h-[4px] bg-neutral-950/90 rounded-full border border-neutral-800 z-30" />

          {/* Screen Content Container (9:15 Aspect Ratio, Rounded inner screen) */}
          <div className="relative w-full h-full bg-black rounded-[38px] overflow-hidden select-none flex flex-col shadow-inner">
            
            {/* FrontFacing Camera Cutout (Waterdrop notch or punchhole - clean modern style) */}
            <div className="absolute top-[8px] left-1/2 -translate-x-1/2 w-[11px] h-[11px] bg-black border border-neutral-800 rounded-full z-40 flex items-center justify-center">
              <div className="w-[3px] h-[3px] bg-blue-900 rounded-full animate-pulse opacity-80" />
            </div>

            {/* Simulated Glass Reflection Overlay (diagonal gradient sheen for realism) */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 opacity-30 rounded-[38px] pointer-events-none z-30" />

            {/* SCREEN CONTENT AREA */}
            <div className="w-full h-full relative overflow-clip flex flex-col justify-between">
              
              {/* StatusBar (Visible only if powered on) */}
              {isPoweredOn && (
                <div className="absolute top-0 left-0 right-0 h-[30px] px-6 select-none flex items-center justify-between text-[11px] font-sans font-medium text-amber-550/90 z-40 drop-shadow-sm">
                  {/* Left Side: Time */}
                  <span className="font-semibold tracking-tight text-white/95">{currentTimeText}</span>

                  {/* Right Side: Network, WiFi, Battery Icons */}
                  <div className="flex items-center gap-1.5 text-white/95">
                    <Wifi className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <Signal className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <div className="flex items-center gap-0.5">
                      <span className="text-[9px] mr-0.5 font-bold">{batteryPercent}%</span>
                      <Battery className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                </div>
              )}

              {/* Main screen renderer (powered or completely black display) */}
              <div className="w-full h-full relative" style={{ backgroundColor: isPoweredOn ? 'transparent' : '#040404' }}>
                {isPoweredOn ? children : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-neutral-900 bg-neutral-950 font-sans">
                    {/* Simulated Screen off content */}
                    <div className="w-14 h-14 rounded-full border border-neutral-900/40 opacity-20 flex items-center justify-center animate-pulse">
                      <span className="text-xs">OS</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Volume HUD (shows in system layer, over lockscreeen or apps) */}
              {isPoweredOn && showVolumeUI && (
                <div className="absolute right-4 top-24 w-12 bg-black/85 backdrop-blur-md rounded-2xl p-2.5 py-4 border border-white/10 shadow-2xl z-50 flex flex-col items-center gap-3 transition-all duration-200">
                  <div className="text-white/80">
                    {volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-amber-550" />
                    ) : volume < 50 ? (
                      <Volume1 className="w-4 h-4 text-amber-550" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-amber-555" />
                    )}
                  </div>
                  {/* Vertical bar */}
                  <div className="relative w-2 h-20 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-amber-500 rounded-full transition-all duration-75"
                      style={{ height: `${volume}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-white/40 font-mono font-bold leading-none">{volume}%</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
      
      {/* Footer tips */}
      <div className="mt-4 text-center z-10 max-w-[340px] text-[11px] text-amber-100/40 leading-relaxed font-sans px-4">
        Interactive cues: Hover/tap the <span className="font-semibold text-amber-400">Power</span> button on the right to toggle screen. Use <span className="font-semibold text-amber-400">Volume Keys</span> on the left to adjust beep levels.
      </div>
    </div>
  );
}
