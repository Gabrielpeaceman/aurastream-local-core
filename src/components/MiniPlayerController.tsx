// src/components/MiniPlayerController.tsx
import React from 'react';
import { usePlayback } from '../context/PlaybackContext';

export const MiniPlayerController: React.FC = () => {
    const { playerState, pausePlayback, resumePlayback, seekPlayback, adjustVolume } = usePlayback();

    const formatTime = (timeInSeconds: number) => {
        if (isNaN(timeInSeconds)) return "0:00";
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 p-4 text-white font-sans select-none z-50">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

                {/* Track info tag block */}
                <div className="flex items-center gap-3 w-full md:w-1/4">
                    <div className="w-10 h-10 bg-indigo-600 rounded-md flex items-center justify-center text-lg shadow-inner">
                        🎵
                    </div>
                    <div className="overflow-hidden">
                        <h4 className="text-sm font-semibold truncate text-slate-100">
                            {playerState.currentTrackId ? "Local Active Audio" : "No Track Loaded"}
                        </h4>
                        <p className="text-xs text-slate-400 truncate">Offline Memory Storage Matrix</p>
                    </div>
                </div>

                {/* Playback action triggers and progress timeline bar */}
                <div className="flex flex-col items-center gap-1 w-full md:w-2/4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => playerState.isPlaying ? pausePlayback() : resumePlayback()}
                            className="w-8 h-8 rounded-full bg-white text-slate-950 font-bold flex items-center justify-center text-sm shadow hover:bg-slate-200 transition-colors"
                            aria-label={playerState.isPlaying ? "Pause track" : "Play track"}
                        >
                            {playerState.isPlaying ? "⏸" : "▶"}
                        </button>
                    </div>

                    <div className="w-full flex items-center gap-2 text-xs font-mono text-slate-400">
                        <span>{formatTime(playerState.currentTime)}</span>
                        <input
                            type="range"
                            min={0}
                            max={playerState.duration || 100}
                            value={playerState.currentTime}
                            onChange={(e) => seekPlayback(parseFloat(e.target.value))}
                            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                            aria-label="Seek tracking positioning timeline slider"
                        />
                        <span>{formatTime(playerState.duration)}</span>
                    </div>
                </div>

                {/* Volume controls */}
                <div className="flex items-center gap-2 w-full md:w-1/4 justify-end">
                    <span className="text-xs">🔊</span>
                    <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={playerState.volume}
                        onChange={(e) => adjustVolume(parseFloat(e.target.value))}
                        className="w-20 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                        aria-label="Adjust system output playback scale amplification slider"
                    />
                </div>

            </div>
        </div>
    );
};
