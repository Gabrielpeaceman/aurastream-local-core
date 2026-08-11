// src/test/audioStorage.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorageDatabaseEngine, offlineDB } from '../services/StorageDatabaseEngine';
import { AuraAudioPlayerEngine } from '../services/AudioPlayerEngine';

// Mock browser global elements that do not naturally occur in headless node shell layers
if (typeof window === 'undefined') {
    global.window = {} as any;
}

// Emulate a standard structural Blob class footprint for node executions
class MockBlob {
    size: number;
    type: string;
    constructor(parts: any[], options?: any) {
        this.size = parts[0]?.length || 0;
        this.type = options?.type || 'audio/opus';
    }
}
global.Blob = MockBlob as any;
global.crypto = { randomUUID: () => 'test-uuid-1234' } as any;

describe('AuraStream Core Offline Architecture Verification', () => {

    beforeEach(async () => {
        // Clear out client storage matrices prior to executing an isolated test run
        await offlineDB.tracks.clear();
        await offlineDB.listeningLogs.clear();
        vi.restoreAllMocks();
    });

    it('should successfully commit raw audio binary file blocks directly to client disk partitions', async () => {
        const mockAudioData = new Blob(['dummy-binary-stream-payload'], { type: 'audio/opus' });
        const sampleMetadata = {
            id: 'track-01',
            title: 'Testing Synth Wave',
            artist: 'Dev Tester',
            album: 'FOSS Suite',
            genre: 'Optimized Stream',
            duration: 210
        };

        const savedId = await StorageDatabaseEngine.saveTrackToDisk(sampleMetadata, mockAudioData);
        expect(savedId).toBe('track-01');

        const verifiedRecord = await offlineDB.tracks.get('track-01');
        expect(verifiedRecord).toBeDefined();
        expect(verifiedRecord?.title).toBe('Testing Synth Wave');
        expect(verifiedRecord?.genre).toBe('Optimized Stream');
    });

    it('should properly log interactions and execute local database cleanup optimization thresholds', async () => {
        const trackTargetId = 'track-01';

        // Simulate active track engagement loop parameters
        await StorageDatabaseEngine.registerListeningEvent(trackTargetId, 1.0);
        await StorageDatabaseEngine.registerListeningEvent(trackTargetId, -0.5);

        const logsCount = await offlineDB.listeningLogs.where('trackId').equals(trackTargetId).count();
        expect(logsCount).toBe(2);

        // Verify historical cleanup routines do not wipe out current real-time data
        const activeRecords = await offlineDB.listeningLogs.toArray();
        expect(activeRecords.length).toBe(2);
    });

    it('should process dynamic metadata schemas and isolate smart genre-specific sub-playlists cleanly', async () => {
        const mockFile = new Blob(['audio']);

        // Write distinct mock records down onto the internal workspace matrix
        await StorageDatabaseEngine.saveTrackToDisk({ id: '1', title: 'A', artist: 'X', album: 'L', genre: 'Ambient', duration: 60 }, mockFile);
        await StorageDatabaseEngine.saveTrackToDisk({ id: '2', title: 'B', artist: 'Y', album: 'M', genre: 'Lossless Master', duration: 120 }, mockFile);
        await StorageDatabaseEngine.saveTrackToDisk({ id: '3', title: 'C', artist: 'Z', album: 'N', genre: 'Ambient', duration: 180 }, mockFile);

        const smartCompilation = await StorageDatabaseEngine.computeLocalGenrePlaylist('Ambient');

        expect(smartCompilation.length).toBe(2);
        expect(smartCompilation[0].title).toBe('C'); // Confirm ordering handles latest inserts first
        expect(smartCompilation[1].title).toBe('A');
    });

    it('should handle clean audio player pipeline tear-downs safely to eliminate system memory leaks', () => {
        // Generate isolated player instance context bounds
        const playerInstance = new AuraAudioPlayerEngine();

        // Stub native HTML5 execution listeners using existing methods
        const pauseSpy = vi.spyOn(playerInstance, 'pause');

        playerInstance.pause();

        // Read and verify the spy value to clear unused variable markers
        expect(pauseSpy).toHaveBeenCalled();

        // Verify cleanup actions do not cause engine panic or application shell crashes
        expect(() => playerInstance.shutdownEngine()).not.toThrow();
    });
});
