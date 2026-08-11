// src/components/SwarmMonitorPanel.tsx
import React, { useEffect, useState } from 'react';
import { AuraSwarm, type SwarmMetrics } from '../services/P2PSwarmEngine';

export const SwarmMonitorPanel: React.FC = () => {
  const [networkStats, setNetworkStats] = useState<SwarmMetrics>({
    peerCount: 0,
    downloadSpeed: 0,
    uploadSpeed: 0,
    offloadRatio: 0.0
  });

  useEffect(() => {
    // Bind the visual interface metrics directly to the active WebRTC stream emitters
    AuraSwarm.onMetricsUpdate((updatedMetrics: SwarmMetrics) => {
      setNetworkStats(updatedMetrics);
    });
  }, []);

  const formatSpeed = (bytesPerSecond: number): string => {
    if (bytesPerSecond === 0) return '0 B/s';
    const scaleFactor = Math.floor(Math.log(bytesPerSecond) / Math.log(1024));
    const structuralUnits = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
    return `${parseFloat((bytesPerSecond / Math.pow(1024, scaleFactor)).toFixed(1))} ${structuralUnits[scaleFactor]}`;
  };

  return (
    <div className="w-full max-w-xl mx-auto my-6 p-6 bg-slate-900 border border-slate-800 rounded-xl text-white font-sans select-none">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌐</span>
          <h3 className="text-sm font-bold text-slate-400 tracking-wider uppercase">
            P2P Network Swarm Monitor
          </h3>
        </div>
        <span className={`text-xs font-mono px-2 py-0.5 border rounded font-semibold ${
          networkStats.peerCount > 0 ? 'bg-indigo-950 border-indigo-800 text-indigo-400' : 'bg-slate-950 border-slate-800 text-slate-500'
        }`}>
          {networkStats.peerCount > 0 ? 'Mesh Active' : 'Listening for Nodes'}
        </span>
      </header>

      {/* Grid Analytics Indicators */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Active Connected Peers</div>
          <div className="text-2xl font-black text-slate-100 font-mono">{networkStats.peerCount} <span className="text-xs text-slate-600 font-normal">nodes</span></div>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Bandwidth Offload Ratio</div>
          <div className="text-2xl font-black text-indigo-400 font-mono">{networkStats.offloadRatio.toFixed(2)}x</div>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Inbound Mesh Stream</div>
          <div className="text-xl font-bold text-emerald-400 font-mono">{formatSpeed(networkStats.downloadSpeed)}</div>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Outbound Swarm Seed</div>
          <div className="text-xl font-bold text-violet-400 font-mono">{formatSpeed(networkStats.uploadSpeed)}</div>
        </div>
      </div>

      <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-center">
        <p className="text-[11px] text-slate-500 leading-normal">
          By utilizing client-side signaling arrays, data distribution fragments scale organically. When you stream a track, you act as a mini decentralized server edge node, cutting operational bandwidth delivery costs down to <span className="text-indigo-400 font-bold">exactly $0.00</span>.
        </p>
      </div>
    </div>
  );
};
