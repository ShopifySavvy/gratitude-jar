import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { JarVisual } from './components/JarVisual';
import { AddMemoryModal } from './components/AddMemoryModal';
import { RevealView } from './components/RevealView';
import { BadgeList } from './components/BadgeList';
import { LandingPage } from './components/LandingPage';
import { Memory, MemoryType, AppState } from './types';
import { loadState, saveState, addMemoryToStorage } from './services/storageService';
import { requestNotificationPermission, checkAndSendReminder } from './services/notificationService';
import { playSound, SOUND_OPTIONS } from './services/soundService';
import { Lock, Unlock, Plus, Settings, Flame, Bell, BellOff, Clock, Calendar, Volume2, Play, Palette, ArrowLeft } from 'lucide-react';

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Theme Definitions
const THEMES: Record<string, {
  label: string;
  className: string;
  primaryColor: string; // Gradient for text
  auroraColors: string; // Gradient for aurora blobs
  buttonGradient: string;
  previewColor: string;
  isDark: boolean;
  textColor: string;
  subTextColor: string;
  statsBg: string;
  statsBorder: string;
  statsText: string;
  streakBg: string;
  iconColor: string;
}> = {
  celestial: {
    label: 'Celestial',
    className: 'bg-slate-950',
    primaryColor: 'from-indigo-200 via-purple-200 to-white',
    auroraColors: 'from-indigo-500/20 via-purple-500/20 to-blue-500/20',
    buttonGradient: 'from-indigo-500 to-purple-600',
    previewColor: 'bg-indigo-900',
    isDark: true,
    textColor: 'text-white',
    subTextColor: 'text-white/60',
    statsBg: 'bg-white/5',
    statsBorder: 'border-white/10',
    statsText: 'text-white/80',
    streakBg: 'bg-white/10',
    iconColor: 'text-white/50',
  },
  velvet: {
    label: 'Velvet',
    className: 'bg-[#1a0b2e]',
    primaryColor: 'from-fuchsia-200 via-pink-200 to-white',
    auroraColors: 'from-fuchsia-600/20 via-pink-600/20 to-purple-600/20',
    buttonGradient: 'from-fuchsia-600 to-pink-600',
    previewColor: 'bg-fuchsia-900',
    isDark: true,
    textColor: 'text-white',
    subTextColor: 'text-white/60',
    statsBg: 'bg-white/5',
    statsBorder: 'border-white/10',
    statsText: 'text-white/80',
    streakBg: 'bg-white/10',
    iconColor: 'text-white/50',
  },
  enchanted: {
    label: 'Enchanted',
    className: 'bg-[#052e16]',
    primaryColor: 'from-emerald-200 via-teal-200 to-white',
    auroraColors: 'from-emerald-500/20 via-teal-500/20 to-green-500/20',
    buttonGradient: 'from-emerald-500 to-teal-600',
    previewColor: 'bg-emerald-900',
    isDark: true,
    textColor: 'text-white',
    subTextColor: 'text-white/60',
    statsBg: 'bg-white/5',
    statsBorder: 'border-white/10',
    statsText: 'text-white/80',
    streakBg: 'bg-white/10',
    iconColor: 'text-white/50',
  },
  ember: {
    label: 'Ember',
    className: 'bg-[#450a0a]',
    primaryColor: 'from-orange-200 via-amber-200 to-white',
    auroraColors: 'from-orange-500/20 via-red-500/20 to-amber-500/20',
    buttonGradient: 'from-orange-600 to-red-600',
    previewColor: 'bg-red-900',
    isDark: true,
    textColor: 'text-white',
    subTextColor: 'text-white/60',
    statsBg: 'bg-white/5',
    statsBorder: 'border-white/10',
    statsText: 'text-white/80',
    streakBg: 'bg-white/10',
    iconColor: 'text-white/50',
  },
  midnight: {
    label: 'Midnight',
    className: 'bg-black',
    primaryColor: 'from-gray-200 via-slate-200 to-white',
    auroraColors: 'from-gray-700/20 via-slate-700/20 to-zinc-700/20',
    buttonGradient: 'from-gray-700 to-slate-800',
    previewColor: 'bg-gray-800',
    isDark: true,
    textColor: 'text-white',
    subTextColor: 'text-white/60',
    statsBg: 'bg-white/5',
    statsBorder: 'border-white/10',
    statsText: 'text-white/80',
    streakBg: 'bg-white/10',
    iconColor: 'text-white/50',
  },
  light: {
    label: 'Daylight',
    className: 'bg-slate-50',
    primaryColor: 'from-indigo-600 via-violet-600 to-slate-800',
    auroraColors: 'from-indigo-300/30 via-violet-300/30 to-blue-300/30',
    buttonGradient: 'from-indigo-600 to-violet-600',
    previewColor: 'bg-slate-200',
    isDark: false,
    textColor: 'text-slate-900',
    subTextColor: 'text-slate-500',
    statsBg: 'bg-white/80',
    statsBorder: 'border-slate-200',
    statsText: 'text-slate-700',
    streakBg: 'bg-white',
    iconColor: 'text-slate-400',
  }
};

const BackgroundAurora = ({ colors }: { colors: string }) => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className={`absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full mix-blend-screen filter blur-[100px] opacity-40 animate-aurora bg-gradient-to-r ${colors}`}></div>
        <div className={`absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full mix-blend-screen filter blur-[100px] opacity-30 animate-aurora bg-gradient-to-l ${colors}`} style={{ animationDelay: '5s' }}></div>
        <div className={`absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full mix-blend-screen filter blur-[120px] opacity-30 animate-aurora bg-gradient-to-t ${colors}`} style={{ animationDelay: '10s' }}></div>
    </div>
);

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(loadState());
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const jarYear = new Date(appState.targetDate).getFullYear();
  const activeTheme = THEMES[appState.theme] || THEMES['celestial'];

  useEffect(() => {
    const checkLock = () => {
      const now = new Date();
      const target = new Date(appState.targetDate);
      if (now >= target && appState.isLocked) {
         setAppState(prev => {
             const newState = { ...prev, isLocked: false };
             saveState(newState);
             return newState;
         });
      }
    };
    
    const runNotificationCheck = () => {
        const newNotifyDate = checkAndSendReminder(appState);
        if (newNotifyDate) {
            setAppState(prev => {
                const newState = { ...prev, lastNotificationDate: newNotifyDate };
                saveState(newState);
                return newState;
            });
        }
    };

    checkLock();
    const notifyTimeout = setTimeout(runNotificationCheck, 2000); 
    const interval = setInterval(checkLock, 60000);
    return () => {
        clearInterval(interval);
        clearTimeout(notifyTimeout);
    };
  }, [appState.targetDate, appState.isLocked, appState.notificationsEnabled, appState.lastEntryDate, appState.notificationDay, appState.notificationTime, appState.notificationSound]);

  const handleAddMemory = (content: string, type: MemoryType, mediaUrl?: string) => {
    const newMemory: Memory = {
      id: crypto.randomUUID(),
      content,
      type,
      mediaUrl,
      date: new Date().toISOString(),
      color: '',
      rotation: Math.random() * 60 - 30,
      xOffset: Math.random() * 80 + 10,
    };
    const updatedState = addMemoryToStorage(newMemory);
    setAppState(updatedState);
  };

  const handleManualUnlock = () => {
    setAppState(prev => {
        const newState = { ...prev, isLocked: !prev.isLocked };
        saveState(newState);
        return newState;
    });
  };

  const handleStartNewJar = () => {
      if (confirm("Archive this jar and start fresh?")) {
          const now = new Date();
          const target = new Date(now.getFullYear(), 11, 31, 23, 59, 59).toISOString();
          setAppState(prev => {
              const newState = {
                  ...prev,
                  memories: [],
                  isLocked: true,
                  targetDate: target,
                  currentStreak: prev.currentStreak,
                  earnedBadges: prev.earnedBadges
              };
              saveState(newState);
              return newState;
          });
      }
  };

  const toggleNotifications = async () => {
    const nextState = !appState.notificationsEnabled;
    if (nextState) {
        const granted = await requestNotificationPermission();
        if (granted) updateSettings({ notificationsEnabled: true });
        else alert("We need permission to send you weekly reminders.");
    } else {
        updateSettings({ notificationsEnabled: false });
    }
  };

  const updateSettings = (updates: Partial<AppState>) => {
      setAppState(prev => {
          const newState = { ...prev, ...updates };
          saveState(newState);
          return newState;
      });
  };

  const previewSound = () => {
    playSound(appState.notificationSound || 'bell');
  };

  return (
    <div className={`min-h-screen flex flex-col relative transition-colors duration-1000 overflow-hidden ${activeTheme.className}`}>
      
      {/* Ambient Aurora Background */}
      <BackgroundAurora colors={activeTheme.auroraColors} />

      {/* Settings / Navigation Bar */}
      <div className="absolute top-0 left-0 right-0 p-6 z-40 flex justify-between items-start pointer-events-none">
        
        {/* Back button (only in app view) */}
        <div className="pointer-events-auto">
            {currentView === 'app' && (
                <button 
                    onClick={() => setCurrentView('landing')}
                    className={`${activeTheme.iconColor} hover:${activeTheme.textColor} transition-colors p-3 rounded-full hover:bg-white/5 backdrop-blur-sm`}
                    title="Back to Welcome"
                >
                    <ArrowLeft size={20} />
                </button>
            )}
        </div>

        {/* Settings Button */}
        <div className="relative pointer-events-auto">
            <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`${activeTheme.iconColor} hover:${activeTheme.textColor} transition-colors p-3 rounded-full hover:bg-white/5 backdrop-blur-sm`}
            >
                <Settings size={20} />
            </button>
            {showSettings && (
                <div className="absolute right-0 mt-3 w-80 bg-slate-900/80 text-white rounded-2xl p-6 shadow-2xl border border-white/10 backdrop-blur-xl space-y-6 animate-fade-in origin-top-right z-50">
                    
                    {/* Theme Selector */}
                    <div className="space-y-3">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                            <Palette size={10} /> Theme
                        </p>
                        <div className="flex gap-3 justify-between">
                            {Object.entries(THEMES).map(([key, theme]) => (
                                <button
                                    key={key}
                                    onClick={() => updateSettings({ theme: key })}
                                    className={`w-8 h-8 rounded-full border-2 transition-all transform hover:scale-110 shadow-lg ${appState.theme === key ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'} ${theme.previewColor}`}
                                    title={theme.label}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Notification Toggle */}
                    <div className="space-y-3 pt-4 border-t border-white/10">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Preferences</p>
                        <button 
                            onClick={toggleNotifications}
                            className={`w-full text-left px-3 py-2.5 text-sm rounded-lg flex items-center justify-between transition-colors ${appState.notificationsEnabled ? 'bg-indigo-500/30 text-indigo-100' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                        >
                            <div className="flex items-center gap-2">
                                {appState.notificationsEnabled ? <Bell size={14} className="text-indigo-300"/> : <BellOff size={14}/>}
                                <span>Weekly Reminders</span>
                            </div>
                            <div className={`w-2 h-2 rounded-full ${appState.notificationsEnabled ? 'bg-green-400' : 'bg-slate-600'}`}></div>
                        </button>
                    </div>
                    
                    {/* Dev Controls */}
                    <div className="space-y-2 pt-4 border-t border-white/10">
                        <button 
                            onClick={handleManualUnlock}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-white/10 rounded-lg flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors"
                        >
                            {appState.isLocked ? <Unlock size={12}/> : <Lock size={12}/>}
                            {appState.isLocked ? "Simulate New Year" : "Re-Lock Jar"}
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>

      <main className="flex-grow flex flex-col items-center justify-center w-full max-w-7xl mx-auto px-4 py-8 relative z-10">
        
        {currentView === 'landing' ? (
          <LandingPage 
            onEnter={() => setCurrentView('app')} 
            activeTheme={activeTheme}
            hasMemories={appState.memories.length > 0}
          />
        ) : (
          <div className="w-full animate-fade-in flex flex-col items-center">
            {appState.isLocked ? (
                <div className="w-full text-center space-y-6 relative max-w-lg mx-auto">
                    
                    {/* Floating Header */}
                    <header className="space-y-2 mb-10">
                        <h1 className={`serif text-5xl md:text-6xl font-medium tracking-tight text-transparent bg-clip-text bg-gradient-to-br drop-shadow-sm ${activeTheme.primaryColor}`}>
                            My Sanctuary
                        </h1>
                        <p className={`${activeTheme.subTextColor} text-xs font-bold tracking-[0.2em] uppercase opacity-70`}>
                             Waiting for <span className={`${activeTheme.textColor === 'text-white' ? 'text-white' : 'text-slate-900'} border-b border-white/20 pb-0.5`}>December 31</span>
                        </p>
                    </header>
                    
                    {/* Refined Status Pill */}
                    <div className="flex justify-center mb-8 relative z-20">
                        <div className={`inline-flex items-center gap-5 px-6 py-2.5 rounded-full border backdrop-blur-xl shadow-2xl transition-all ${activeTheme.statsBg} ${activeTheme.statsBorder}`}>
                             <div className="flex items-center gap-2.5 border-r border-white/10 pr-5">
                                <Lock size={14} className={activeTheme.iconColor} />
                                <span className={`text-xs font-semibold tracking-wide ${activeTheme.statsText}`}>{appState.memories.length} Memories</span>
                             </div>
                             <div className="flex items-center gap-2.5">
                                <Flame size={14} className={appState.currentStreak > 0 ? 'text-amber-400 fill-amber-400' : activeTheme.iconColor} />
                                <span className={`text-xs font-semibold tracking-wide ${activeTheme.statsText}`}>{appState.currentStreak} Wk Streak</span>
                             </div>
                        </div>
                    </div>

                    {/* Jar Visual */}
                    <div className="relative z-10 transform translate-y-2">
                      <JarVisual memories={appState.memories} year={jarYear} isDark={activeTheme.isDark} />
                    </div>

                    {/* Floating Action Button (FAB) */}
                    <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-40">
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className={`
                                group relative flex items-center justify-center w-16 h-16 md:w-20 md:h-20 
                                rounded-full text-white shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] 
                                transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 active:scale-95
                                bg-gradient-to-br ${activeTheme.buttonGradient}
                            `}
                        >
                            <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
                            <Plus size={32} strokeWidth={2} />
                            
                            {/* Tooltip Label */}
                            <span className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 text-xs font-bold bg-black/80 backdrop-blur text-white px-3 py-1.5 rounded-lg shadow-lg pointer-events-none whitespace-nowrap transform translate-y-2 group-hover:translate-y-0">
                                Add Memory
                            </span>
                        </button>
                    </div>

                    {/* Footer / Badges */}
                    <div className="pt-12 opacity-60 hover:opacity-100 transition-opacity duration-500">
                        <BadgeList earnedBadges={appState.earnedBadges} isDark={activeTheme.isDark} />
                    </div>

                </div>
            ) : (
                <RevealView 
                    memories={appState.memories} 
                    year={jarYear}
                    isDark={activeTheme.isDark}
                    onReset={() => {
                        handleStartNewJar();
                    }}
                />
            )}
          </div>
        )}
      </main>

      <AddMemoryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleAddMemory} 
      />

    </div>
  );
};

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element");
const root = createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);