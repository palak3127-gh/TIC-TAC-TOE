/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'menu' | 'computer' | 'player' | 'settings' | 'stats';

export interface GameStats {
  totalGames: number;
  wins: number; // For Player / Player 1
  losses: number; // For Computer / Player 2
  draws: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  volume: number; // 0 to 100
  darkMode: boolean; // Tic Tac Toe theme: Dark Chocolate/Gold vs Cream/Brown
}

export type CellValue = 'X' | 'O' | null;

export interface PhoneNotification {
  id: string;
  app: string;
  title: string;
  message: string;
  time: string;
  icon: string;
}
