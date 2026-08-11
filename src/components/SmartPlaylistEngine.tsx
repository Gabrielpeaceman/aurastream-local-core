// src/components/SmartPlaylistEngine.tsx
import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { offlineDB, type OfflineTrackItem } from '../services/StorageDatabaseEngine';
import { usePlayback } from '../context/PlaybackContext';

export const SmartPlaylistEngine: React.FC = () => {
    const { startLocalPlayback, playerState } = usePlayback();
    const [selectedSmartFilter, setSelectedSmartFilter] = useState<'HEAVY_ROTATION' | 'RECENTLY_ADDED' | 'LOFI_AMBIENT'>('RECENTLY_ADDED');

    // Evaluates live data rows directly from the browser hard drive
    const dynamicSmartPlaylist = useLiveQuery(async () => {
        switch (selectedSmartFilter) {
            case 'RECENTLY_ADDED':
                // Slice the 15 most recently dropped binary audio tracks from disk storage
                return await offlineDB.tracks
                    .orderBy('importedAt')
                    .reverse()
                    .limit(15)
                    .toArray();

            case 'HEAVY_ROTATION':
                // Query historical interaction logs to locate high-frequency track targets
                const highEngagementLogs = await offlineDB.listeningLogs
                    .where('engagementWeight')
                    .above(0.7)
                    .toArray();

                // Count occurrences of each track id locally using client memory
                const frequencyMap: Record<string, number> = {};
                highEngagementLogs.forEach(log => {
                    frequencyMap[log.trackId] = (frequencyMap[log.trackId] || 0) + 1;
                });

                // Sort track keys by playback count matching parameters
                const topTrackIds = Object.keys(frequencyMap)
                    .sort((a, b) => frequencyMap[b] - frequencyMap[a])
                    .slice(0, 10);

                return await offlineDB.tracks
                    .where('id')
                    .anyOf(topTrackIds)
                    .toArray();

            case 'LOFI_AMBIENT':
                // Filter track rows matching exact text metadata parameters
                return await offlineDB.tracks
                    .where('genre')
                    .anyOfIgnoreCase(['Optimized Stream', 'Lossless Master', 'Ambient', 'Lofi'])
                    .limit(20)
                    .toArray();

            default:
                return [];
        }
    }, [selectedSmartFilter]) || [];

    const formatDuration = (totalSeconds: number) => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = Math.floor(totalSeconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="w-full max-w-xl mx-auto my-6 p-6 bg-slate-900 border border-slate-800 rounded-xl text-white font-sans select-none">
            <header className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-400 tracking-wider uppercase">
                    ⚡ Automated Smart Slicing
                </h3>
                <span className="text-xs font-mono bg-slate-950 px-2 py-0.5 border border-slate-800 rounded text-indigo-400 font-semibold">
                    On-Device Filter Loop
                </span>
            </header>

            {/* Playlist Filter Selectors */}
            <div className="grid grid-cols-3 gap-2 mb-6">
                {(['RECENTLY_ADDED', 'HEAVY_ROTATION', 'LOFI_AMBIENT'] as const).map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setSelectedSmartFilter(filter)}
                        className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all text-center tracking-tight ${selectedSmartFilter === filter
                                ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                            }`}
                    >
                        {filter.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Smart Playlist Results Grid Rendering Area */}
            <div className="space-y-2">
                {dynamicSmartPlaylist.length === 0 ? (
                    <div className="p-6 text-center bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-500 font-medium font-sans">
                        No local database records matched your active smart cluster pipeline rule criteria.
                    </div>
                ) : (
                    dynamicSmartPlaylist.map((track: OfflineTrackItem) => {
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
                                <div className="text-xs font-mono text-slate-500 whitespace-nowrap pl-2">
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
