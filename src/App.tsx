/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import PhoneFrame from './components/PhoneFrame';
import LockScreen from './components/LockScreen';
import HomeScreen from './components/HomeScreen';
import TicTacToeApp from './components/TicTacToeApp';
import { playSound } from './utils/audio';

type PhoneState = 'power_off' | 'lockscreen' | 'homescreen' | 'tictactoe';

export default function App() {
  // Mobile OS States
  const [phoneState, setPhoneState] = useState<PhoneState>('power_off');
  const [volume, setVolume] = useState<number>(60);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [batteryPercent, setBatteryPercent] = useState<number>(88);

  // Dynamic Time State Clock
  const [timeText, setTimeText] = useState<string>('12:00 PM');
  const [dateText, setDateText] = useState<string>('Mon, Jun 22');

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedVol = localStorage.getItem('ttt_sys_volume');
    const savedSound = localStorage.getItem('ttt_sys_sound');
    const savedTheme = localStorage.getItem('ttt_sys_theme');

    if (savedVol !== null) setVolume(parseInt(savedVol));
    if (savedSound !== null) setSoundEnabled(savedSound === 'true');
    if (savedTheme !== null) setDarkMode(savedTheme === 'true');
  }, []);

  // Update Settings Handlers
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    localStorage.setItem('ttt_sys_volume', String(newVol));
  };

  const handleSoundToggle = () => {
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    localStorage.setItem('ttt_sys_sound', String(nextSound));
  };

  const handleDarkModeToggle = () => {
    const nextTheme = !darkMode;
    setDarkMode(nextTheme);
    localStorage.setItem('ttt_sys_theme', String(nextTheme));
  };

  // Clock Update Effect ticks
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format time: 10:45 AM/PM
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setTimeText(`${hours}:${minutes} ${ampm}`);

      // Format Date: Mon, Jun 22
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      setDateText(`${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Battery Decay Simulation: very slow realistic decay of charge over long sessions
  useEffect(() => {
    const batteryTimer = setInterval(() => {
      setBatteryPercent((prev) => {
        if (prev <= 1) return 100; // Reset as simulated plug-in charger
        return prev - 1;
      });
    }, 180000); // Decays 1% every 3 minutes of playtime

    return () => clearInterval(batteryTimer);
  }, []);

  // Handle Physical Power Button clicks (External frame buttons)
  const handlePowerToggle = () => {
    if (phoneState === 'power_off') {
      // Turn screen on -> goes to Lock Screen
      playSound('unlock', volume, soundEnabled);
      setPhoneState('lockscreen');
    } else {
      // Turn screen off
      playSound('lock', volume, soundEnabled);
      setPhoneState('power_off');
    }
  };

  const handleUnlock = () => {
    setPhoneState('homescreen');
  };

  const handleOpenApp = () => {
    setPhoneState('tictactoe');
  };

  const handleCloseApp = () => {
    setPhoneState('homescreen');
  };

  return (
    <PhoneFrame
      isPoweredOn={phoneState !== 'power_off'}
      onPowerToggle={handlePowerToggle}
      volume={volume}
      onVolumeChange={handleVolumeChange}
      soundEnabled={soundEnabled}
      batteryPercent={batteryPercent}
      currentTimeText={timeText.replace(/\s*[AP]M\s*/i, '')} // Strip AM/PM for simple micro top status bar
      currentDateText={dateText}
    >
      {/* 1. LOCK SCREEN CONTAINER */}
      {phoneState === 'lockscreen' && (
        <LockScreen
          currentTimeText={timeText}
          currentDateText={dateText}
          onUnlock={handleUnlock}
          soundEnabled={soundEnabled}
          volume={volume}
        />
      )}

      {/* 2. CHANNELS PORT LAUNCHER HOME GRID */}
      {phoneState === 'homescreen' && (
        <HomeScreen
          onOpenTicTacToe={handleOpenApp}
          soundEnabled={soundEnabled}
          volume={volume}
          currentTimeText={timeText}
          currentDateText={dateText}
        />
      )}

      {/* 3. CHAMPS CORE WORKSPACE BOARD GAME */}
      {phoneState === 'tictactoe' && (
        <TicTacToeApp
          onCloseApp={handleCloseApp}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          soundEnabled={soundEnabled}
          onSoundToggle={handleSoundToggle}
          darkMode={darkMode}
          onDarkModeToggle={handleDarkModeToggle}
        />
      )}
    </PhoneFrame>
  );
}
