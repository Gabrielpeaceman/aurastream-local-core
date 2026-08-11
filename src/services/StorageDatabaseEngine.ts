// src/services/StorageDatabaseEngine.ts
import { Dexie, type Table } from 'dexie';

// Define explicit TypeScript interfaces for our local schema mappings
export interface OfflineTrackItem {
  id: string;              // Cryptographic local UUID unique key
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;        // Extracted playtime duration metrics in seconds
  audioBlob: Blob;         // Raw digital audio track file binary stored directly on disk
  artworkBlob?: Blob;      // Optional local cover artwork asset binary
  importedAt: number;      // Unix timestamp record tracing import sequence
}

export interface LocalListeningLog {
  id?: number;             // Auto-incrementing primary key identifier 
  trackId: string;
  engagementWeight: number;// 1.0 = Full track playback completion, -0.5 = Prompt skip sequence
  timestamp: number;       // Unix execution epoch metric
}

export interface LocalSmartPlaylist {
  id: string;              // Locally generated asset lookup ID
  playlistName: string;
  genreFilter: string;     // Match query string criterion parameter
  trackIdArray: string[];  // Cached sequence collection of matching item IDs
}

// Main class block extending Dexie natively
export class AuraOfflineDatabaseStore extends Dexie {
  public tracks!: Table<OfflineTrackItem, string>;
  public listeningLogs!: Table<LocalListeningLog, number>;
  public smartPlaylists!: Table<LocalSmartPlaylist, string>;

  constructor() {
    super('AuraStreamOfflineDataStore');
    
    // Configures lightning-fast local relational database search parameters across keys
    this.version(1).stores({
      tracks: 'id, title, artist, genre, importedAt',
      listeningLogs: '++id, trackId, timestamp',
      smartPlaylists: 'id, playlistName, genreFilter'
    });
  }
}

// Single instantiated database export reference
export const offlineDB = new AuraOfflineDatabaseStore();

export class StorageDatabaseEngine {

  /**
   * Commits a parsed audio file binary package securely into localized browser client persistent storage
   */
  public static async saveTrackToDisk(
    metadata: Omit<OfflineTrackItem, 'audioBlob' | 'importedAt'>, 
    fileData: Blob
  ): Promise<string> {
    const trackPayload: OfflineTrackItem = {
      ...metadata,
      audioBlob: fileData,
      importedAt: Date.now()
    };

    await offlineDB.tracks.put(trackPayload);
    console.log(`[AuraStream DB] Committed track asset directly to client disk: ${metadata.title}`);
    return trackPayload.id;
  }

  /**
   * Extracts a specific track file structural asset blob address pointer to feed local audio context loops
   */
  public static async generatePlayerBlobPointer(trackId: string): Promise<string | null> {
    const trackRecord = await offlineDB.tracks.get(trackId);
    if (!trackRecord) return null;

    // Constructs a zero-copy temporary client memory handle pointing inside raw browser disk assets
    return URL.createObjectURL(trackRecord.audioBlob);
  }

  /**
   * Tracks atomic user listening habits inside a secure client database container block for local analytical indexing
   */
  public static async registerListeningEvent(trackId: string, performanceMetric: number): Promise<void> {
    await offlineDB.listeningLogs.add({
      trackId,
      engagementWeight: performanceMetric,
      timestamp: Date.now()
    });

    // Enforce an automated local retention cycle to keep database footprint lean
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    await offlineDB.listeningLogs.where('timestamp').below(thirtyDaysAgo).delete();
  }

  /**
   * Evaluates dynamic local metadata search indexes to synthesize custom smart playlist structures instantly
   */
  public static async computeLocalGenrePlaylist(targetGenre: string): Promise<OfflineTrackItem[]> {
    return await offlineDB.tracks
      .where('genre')
      .equalsIgnoreCase(targetGenre)
      .reverse()
      .sortBy('importedAt');
  }

  /**
   * Drops a localized track binary cluster block to recover physical workspace device footprint constraints
   */
  public static async purgeTrackFromDisk(trackId: string): Promise<void> {
    await offlineDB.tracks.delete(trackId);
    console.log(`[AuraStream DB] Successfully reclaimed space from track identifier entry: ${trackId}`);
  }
}
