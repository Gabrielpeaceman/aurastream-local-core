// src/hooks/useOnDeviceRecommendations.ts
import { useEffect, useState, useRef } from 'react';
import { offlineDB, type OfflineTrackItem } from '../services/StorageDatabaseEngine';

export const useOnDeviceRecommendations = () => {
    const [recommendedTracks, setRecommendedTracks] = useState<OfflineTrackItem[]>([]);
    const [isComputing, setIsComputing] = useState<boolean>(false);
    const [isModelLoaded, setIsModelLoaded] = useState<boolean>(false);
    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        // Initialize standard background Web Worker system mapping
        workerRef.current = new Worker(new URL('../workers/recommendation.worker.ts', import.meta.url), {
            type: 'module'
        });

        workerRef.current.onmessage = (event) => {
            const { type, payload } = event.data;
            if (type === 'MODEL_READY') {
                setIsModelLoaded(true);
            } else if (type === 'RECOMMENDATIONS_COMPLETE') {
                setRecommendedTracks(payload);
                setIsComputing(false);
            } else if (type === 'COMPUTE_ERROR') {
                console.error("[AuraStream ML Worker] Algorithm processing exception thrown:", payload);
                setIsComputing(false);
            }
        };

        // Bootstrap model download sequence silently in background threads
        workerRef.current.postMessage({ type: 'BOOTSTRAP_MODEL' });

        return () => {
            workerRef.current?.terminate();
        };
    }, []);

    const triggerLocalRecommendationCycle = async () => {
        if (!workerRef.current || !isModelLoaded || isComputing) return;
        setIsComputing(true);

        // Pull raw historical interaction profiles from local storage partitions
        const highWeightLogs = await offlineDB.listeningLogs
            .where('engagementWeight')
            .above(0.2)
            .reverse()
            .limit(10)
            .toArray();

        const historicalTrackIds = highWeightLogs.map(log => log.trackId);
        const historicalTracks = await offlineDB.tracks.where('id').anyOf(historicalTrackIds).toArray();

        // Map analytical interaction weights straight onto metadata vectors
        const historyPayload = historicalTracks.map(track => {
            const logMatch = highWeightLogs.find(l => l.trackId === track.id);
            return {
                title: track.title,
                artist: track.artist,
                genre: track.genre,
                weight: logMatch ? logMatch.engagementWeight : 1.0
            };
        });

        // Gather all local database items as recommendation candidates
        const fullTrackPool = await offlineDB.tracks.toArray();

        // Filter out items already inside active listening logs to avoid repetitiveness [Avoid Redundancy]
        const candidatePool = fullTrackPool.filter(track => !historicalTrackIds.includes(track.id));

        // Submit payload array parameters directly over the client thread line boundary
        workerRef.current.postMessage({
            type: 'COMPUTE_RECOMMENDATIONS',
            payload: { historicalTracks: historyPayload, candidatePool }
        });
    };

    return {
        recommendedTracks,
        isComputing,
        isModelLoaded,
        triggerLocalRecommendationCycle
    };
};
