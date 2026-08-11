// src/components/LibraryDashboard.tsx
import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks'; // Add dependency via terminal: npm i dexie-react-hooks
import { offlineDB } from '../services/StorageDatabaseEngine';
import { usePlayback } from '../context/PlaybackContext';
import { FileIngestionZone } from './FileIngestionZone';

export const LibraryDashboard: React.FC = () => {
    const { startLocalPlayback, playerState } = usePlayback();

    // Establish a persistent responsive hook that watches our client-side database partition for modifications
    const trackCollection = useLiveQuery(() => offlineDB.tracks.reverse().sortBy('importedAt')) || [];

    const displayDuration = (totalSeconds: number) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = Math.floor(totalSeconds % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="w-full min-h-screen bg-slate-950 p-6 text-white font-sans pb-32">
            <header className="max-w-xl mx-auto mb-6">
                <h2 className="text-2xl font-black text-slate-100 tracking-tight">Personal Audio Vault</h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Zero Cloud Synchronization Dependencies. Local Mode Active.</p>
            </header>

            {/* Render the local drag drop asset parser window directly onto workspace viewport area */}
            <FileIngestionZone />

            <main className="max-w-xl mx-auto mt-8">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Stored Local Tracks ({trackCollection.length})
                </h3>

                {trackCollection.length === 0 ? (
                    <div className="p-8 text-center bg-slate-900/50 border border-slate-800 rounded-lg text-xs text-slate-400 font-medium">
                        Your offline storage library container is currently empty. Drop tracks above to begin playback.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {trackCollection.map((track) => {
                            const isActiveTrack = playerState.currentTrackId === track.id;
                            return (
                                <div
                                    key={track.id}
                                    onClick={() => startLocalPlayback(track.id)}
                                    className={`p-3 bg-slate-900 border rounded-lg flex items-center justify-between cursor-pointer transition-all hover:bg-slate-800/80 ${isActiveTrack ? 'border-indigo-500 bg-indigo-950/20' : 'border-slate-800'
                                        }`}
                                >
                                    <div className="overflow-hidden pr-4">
                                        <div className={`text-sm font-semibold truncate ${isActiveTrack ? 'text-indigo-400' : 'text-slate-100'}`}>
                                            {track.title}
                                        </div>
                                        <div className="text-xs text-slate-400 truncate">{track.artist} · <span className="italic text-slate-500">{track.genre}</span></div>
                                    </div>
                                    <div className="text-xs font-mono text-slate-500 whitespace-nowrap">
                                        {displayDuration(track.duration)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};
