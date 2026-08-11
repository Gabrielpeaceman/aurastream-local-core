// src/context/PlaybackContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuraPlayer, type PlayerState } from '../services/AudioPlayerEngine';
import { StorageDatabaseEngine } from '../services/StorageDatabaseEngine';

interface PlaybackContextType {
  playerState: PlayerState;
  startLocalPlayback: (trackId: string) => Promise<void>;
  pausePlayback: () => void;
  resumePlayback: () => void;
  seekPlayback: (seconds: number) => void;
  adjustVolume: (volume: number) => void;
}

const PlaybackContext = createContext<PlaybackContextType | undefined>(undefined);

export const PlaybackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [playerState, setPlayerState] = useState<PlayerState>({
    isPlaying: false,
    duration: 0,
    currentTime: 0,
    volume: 1.0,
    currentTrackId: null
  });

    useEffect(() => {
    // Bind the browser audio engine events directly to our React state engine
    AuraPlayer.onStateChange((updatedState) => {
      setPlayerState(updatedState); // Fixes the mismatch where 'setEngineState' was called
    });

    return () => {
      AuraPlayer.shutdownEngine();
    };
  }, []);


  /**
   * Orchestration Logic: Bridges IndexedDB assets with the hardware mixer context
   */
  const startLocalPlayback = async (trackId: string) => {
    // Step 1: Pull memory storage asset pointer directly from IndexedDB disk mapping registers
    const dynamicBlobUrl = await StorageDatabaseEngine.generatePlayerBlobPointer(trackId);

    if (dynamicBlobUrl) {
      // Step 2: Pass browser internal blob allocation handle right to the hardware AudioContext mixer framework
      AuraPlayer.playLocalTrack(dynamicBlobUrl, trackId);

      // Step 3: Append tracking interaction data parameters to user performance logs inside client shell bounds
      await StorageDatabaseEngine.registerListeningEvent(trackId, 1.0);
    } else {
      console.error("[AuraStream Core] Target structural audio asset was not found inside local file registry bounds.");
    }
  };

  const pausePlayback = () => AuraPlayer.pause();
  const resumePlayback = () => AuraPlayer.resume();
  const seekPlayback = (seconds: number) => AuraPlayer.seek(seconds);
  const adjustVolume = (volume: number) => AuraPlayer.setVolume(volume);

  return (
    <PlaybackContext.Provider value={{
      playerState,
      startLocalPlayback,
      pausePlayback,
      resumePlayback,
      seekPlayback,
      adjustVolume
    }}>
      {children}
    </PlaybackContext.Provider>
  );
};

export const usePlayback = () => {
  const context = useContext(PlaybackContext);
  if (!context) throw new Error("usePlayback must be nested inside a valid PlaybackProvider wrapper element.");
  return context;
};
