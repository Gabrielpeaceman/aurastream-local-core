// src/components/AIDiscoveryPanel.tsx
import React from 'react';
import { useOnDeviceRecommendations } from '../hooks/useOnDeviceRecommendations';
import { usePlayback } from '../context/PlaybackContext';

export const AIDiscoveryPanel: React.FC = () => {
    const { startLocalPlayback, playerState } = usePlayback();
    const { recommendedTracks, isComputing, isModelLoaded, triggerLocalRecommendationCycle } = useOnDeviceRecommendations();

    const formatDuration = (totalSeconds: number) => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = Math.floor(totalSeconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="w-full max-w-xl mx-auto my-6 p-6 bg-slate-900 border border-slate-800 rounded-xl text-white font-sans select-none">
            <header className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xl">🧠</span>
                    <h3 className="text-sm font-bold text-slate-400 tracking-wider uppercase">
                        On-Device AI Discovery Engine
                    </h3>
                </div>
                <span className={`text-xs font-mono px-2 py-0.5 border rounded font-semibold ${isModelLoaded ? 'bg-emerald-950 border-emerald-800 text-emerald-400' : 'bg-amber-950 border-amber-800 text-amber-400'
                    }`}>
                    {isModelLoaded ? 'Model Ready (Cached)' : 'Downloading AI Model...'}
                </span>
            </header>

            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                This engine analyzes your uncompressed local metadata vectors using a quantized transformer neural network executing natively on your CPU/GPU. Your private listening history never leaves this device.
            </p>

            {/* Action Button Trigger */}
            <button
                onClick={triggerLocalRecommendationCycle}
                disabled={!isModelLoaded || isComputing}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm tracking-wide transition-all shadow-md mb-6 ${!isModelLoaded || isComputing
                        ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99]'
                    }`}
            >
                {isComputing ? 'Computing Vector Similarities...' : '✨ Generate Personalized Mix'}
            </button>

            {/* Recommendations Results Matrix List */}
            <div className="space-y-2">
                {recommendedTracks.length === 0 ? (
                    <div className="p-8 text-center bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-500 font-medium">
                        {isComputing
                            ? 'Processing multi-dimensional matrix algorithms inside Web Worker thread...'
                            : 'Click the button above to synthesize data-driven recommendations from your local vault.'}
                    </div>
                ) : (
                    recommendedTracks.map((track) => {
                        const isPlayingNow = playerState.currentTrackId === track.id;
                        return (
                            <div
                                key={track.id}
                                onClick={() => startLocalPlayback(track.id)}
                                className={`p-3 bg-slate-950 border rounded-lg flex items-center justify-between cursor-pointer transition-all hover:bg-slate-800/40 ${isPlayingNow ? 'border-indigo-500 bg-indigo-950/10' : 'border-slate-800/80'
                                    }`}
                            >
                                <div className="overflow-hidden pr-4 flex items-center gap-3">
                                    <span className="text-base text-slate-600">{isPlayingNow ? '🔊' : '🎵'}</span>
                                    <div className="overflow-hidden">
                                        <div className={`text-sm font-semibold truncate ${isPlayingNow ? 'text-indigo-400' : 'text-slate-200'}`}>
                                            {track.title}
                                        </div>
                                        <div className="text-xs text-slate-400 truncate">
                                            {track.artist} <span className="text-slate-600">·</span> <span className="text-slate-500 font-normal">{track.genre}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs font-mono text-indigo-400 font-semibold whitespace-nowrap pl-2">
                                    {formatDuration(track.duration)}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};
