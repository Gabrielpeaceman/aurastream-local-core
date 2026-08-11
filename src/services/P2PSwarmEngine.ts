// src/services/P2PSwarmEngine.ts
import WebTorrent from 'webtorrent';
import { StorageDatabaseEngine, offlineDB } from './StorageDatabaseEngine';

export interface SwarmMetrics {
  peerCount: number;
  downloadSpeed: number;
  uploadSpeed: number;
  offloadRatio: number;
}

export class AuraP2PSwarmEngine {
  private client: any | null = null;
  private activeTorrents: Map<string, any> = new Map();
  private metricsCallback: ((metrics: SwarmMetrics) => void) | null = null;

  constructor() {
    this.client = new WebTorrent();
  }

  /**
   * Public Open Signaling Relays requiring zero operational developer upkeep fees.
   */
  private getFreeTrackerArray(): string[] {
    return [
      'wss://://openwebtorrent.com',
      'wss://tracker.btorrent.xyz',
      'wss://tracker.files.fm:7073/announce',
      'wss://tracker.fastcast.nz'
    ];
  }

  /**
   * Registers a locally ingested track binary into the active P2P streaming mesh network
   */
  public async seedTrackToSwarm(trackId: string): Promise<string | null> {
    if (!this.client) return null;

    const trackRecord = await offlineDB.tracks.get(trackId);
    if (!trackRecord) return null;

    const audioFile = new File([trackRecord.audioBlob], `${trackId}.opus`, { type: trackRecord.audioBlob.type });

    return new Promise((resolve) => {
      this.client!.seed(audioFile, {
        announce: this.getFreeTrackerArray(),
        name: `aurastream_${trackId}`
      }, (torrent: any) => {
        console.log(`[AuraStream Swarm] Seeding active. Magnet Info Hash: ${torrent.infoHash}`);
        this.activeTorrents.set(trackId, torrent);
        this.setupTorrentTracking(torrent);
        resolve(torrent.infoHash);
      });
    });
  }

  /**
   * Automatically intercepts a stream request and pulls audio pieces from adjacent consumer machines
   */
  public async fetchTrackFromSwarm(trackId: string, infoHash: string): Promise<string> {
    if (!this.client) throw new Error("P2P Client uninitialized.");

    if (this.activeTorrents.has(trackId)) {
      const existing = this.activeTorrents.get(trackId)!;
      const file = existing.files;
      return URL.createObjectURL(await file.blob());
    }

    return new Promise((resolve, reject) => {
      const magnetUri = `magnet:?xt=urn:btih:${infoHash}` + 
        this.getFreeTrackerArray().map(tr => `&tr=${encodeURIComponent(tr)}`).join('');

      this.client!.add(magnetUri, async (torrent: any) => {
        console.log(`[AuraStream Swarm] Joined swarm cluster node: ${infoHash}`);
        this.activeTorrents.set(trackId, torrent);
        this.setupTorrentTracking(torrent);

        torrent.on('done', async () => {
          const file = torrent.files.find((f: any) => f.name.includes(trackId));
          if (file) {
            const rawDownloadedBlob = await file.blob();
            
            await StorageDatabaseEngine.saveTrackToDisk({
              id: trackId,
              title: torrent.name.replace('aurastream_', ''),
              artist: 'Swarm Discovered Artist',
              album: 'Network Swarm Cache',
              genre: 'Optimized Stream',
              duration: 180
            }, rawDownloadedBlob);

            resolve(URL.createObjectURL(rawDownloadedBlob));
          } else {
            reject("Target asset metadata parsing exception inside swarm stream.");
          }
        });
      });
    });
  }

  private setupTorrentTracking(torrent: any) {
    const updateLoop = () => {
      if (this.metricsCallback) {
        this.metricsCallback({
          peerCount: torrent.numPeers,
          downloadSpeed: torrent.downloadSpeed,
          uploadSpeed: torrent.uploadSpeed,
          offloadRatio: torrent.ratio
        });
      }
    };

    torrent.on('download', updateLoop);
    torrent.on('upload', updateLoop);
    torrent.on('wire', updateLoop);
  }

  public onMetricsUpdate(callback: (metrics: SwarmMetrics) => void) {
    this.metricsCallback = callback;
  }

  public stopStreaming(trackId: string) {
    const torrent = this.activeTorrents.get(trackId);
    if (torrent) {
      torrent.destroy();
      this.activeTorrents.delete(trackId);
    }
  }
}

export const AuraSwarm = new AuraP2PSwarmEngine();
