export enum MemoryType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
}

export interface Memory {
  id: string;
  content: string; // Text content or image caption
  mediaUrl?: string; // Optional base64 image or voice URL
  date: string; // ISO date string
  type: MemoryType;
  color: string; // The color of the "paper" visual
  rotation: number; // Visual rotation in the jar
  xOffset: number; // Visual offset in the jar
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  threshold: number; // Streak count needed
}

export interface AppState {
  memories: Memory[];
  isLocked: boolean; // True until target date
  targetDate: string; // ISO date string for New Year's
  userName: string;
  currentStreak: number;
  lastEntryDate: string | null; // ISO date string
  earnedBadges: string[]; // List of badge IDs
  notificationsEnabled: boolean;
  lastNotificationDate: string | null; // ISO date string to prevent spam
  notificationDay: number; // 0 (Sunday) to 6 (Saturday)
  notificationTime: string; // "HH:MM" 24-hour format
  notificationSound: string; // 'bell', 'chime', 'soft', 'none'
  theme: string; // 'celestial', 'velvet', 'enchanted', 'ember', 'midnight', 'light'
}

export interface AIState {
  isGenerating: boolean;
  suggestion: string | null;
  error: string | null;
}