// src/App.tsx
import { useState } from 'react';
import { PlaybackProvider } from './context/PlaybackContext';
import { LibraryDashboard } from './components/LibraryDashboard';
import { SmartPlaylistEngine } from './components/SmartPlaylistEngine';
import { AIDiscoveryPanel } from './components/AIDiscoveryPanel';
import { SwarmMonitorPanel } from './components/SwarmMonitorPanel';
import { MiniPlayerController } from './components/MiniPlayerController';

export default function App() {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'VAULT' | 'SMART_MIX' | 'AI_DISCOVER' | 'SWARM_NET'>('VAULT');

  return (
    <PlaybackProvider>
      <div className="w-full min-h-screen bg-slate-950 text-white font-sans selection:bg-indigo-500 selection:text-white antialiased">
        
        {/* Navigation Tab Header Landmark */}
        <nav className="w-full max-w-xl mx-auto pt-6 px-6 flex items-center justify-between border-b border-slate-900 gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
          <button
            onClick={() => setActiveWorkspaceTab('VAULT')}
            className={`pb-3 text-xs font-black tracking-widest uppercase border-b-2 transition-all ${
              activeWorkspaceTab === 'VAULT' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            🗄️ Vault
          </button>
          <button
            onClick={() => setActiveWorkspaceTab('SMART_MIX')}
            className={`pb-3 text-xs font-black tracking-widest uppercase border-b-2 transition-all ${
              activeWorkspaceTab === 'SMART_MIX' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            ⚡ Mixes
          </button>
          <button
            onClick={() => setActiveWorkspaceTab('AI_DISCOVER')}
            className={`pb-3 text-xs font-black tracking-widest uppercase border-b-2 transition-all ${
              activeWorkspaceTab === 'AI_DISCOVER' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            🧠 AI Discover
          </button>
          <button
            onClick={() => setActiveWorkspaceTab('SWARM_NET')}
            className={`pb-3 text-xs font-black tracking-widest uppercase border-b-2 transition-all ${
              activeWorkspaceTab === 'SWARM_NET' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            🌐 Swarm Net
          </button>
        </nav>

        {/* Dynamic Workspace Container Target Elements */}
        <div className="transition-all duration-150">
          {activeWorkspaceTab === 'VAULT' && <LibraryDashboard />}
          {activeWorkspaceTab === 'SMART_MIX' && <div className="pt-4"><SmartPlaylistEngine /></div>}
          {activeWorkspaceTab === 'AI_DISCOVER' && <div className="pt-4"><AIDiscoveryPanel /></div>}
          {activeWorkspaceTab === 'SWARM_NET' && <div className="pt-4"><SwarmMonitorPanel /></div>}
        </div>

        {/* Core Media Interface Layer Dock Anchor */}
        <MiniPlayerController />
      </div>
    </PlaybackProvider>
  );
}
