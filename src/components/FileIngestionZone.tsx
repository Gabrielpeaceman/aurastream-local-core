// src/components/FileIngestionZone.tsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone'; // Add dependency via terminal: npm i react-dropzone
import { StorageDatabaseEngine } from '../services/StorageDatabaseEngine';

interface LocalIngestionSummary {
    totalSubmitted: number;
    successfullySaved: number;
    processingFailures: number;
}

export const FileIngestionZone: React.FC = () => {
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [ingestionSummary, setIngestionSummary] = useState<LocalIngestionSummary | null>(null);

    /**
     * Reads raw track bytes in a separate browser hardware thread to calculate precision track durations
     */
    const calculateTrackDuration = (file: File): Promise<number> => {
        return new Promise((resolve) => {
            const sandboxAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const fileFileReader = new FileReader();

            fileFileReader.onload = async (event) => {
                const structuralArrayBuffer = event.target?.result as ArrayBuffer;
                try {
                    // Decode audio file bytes briefly in client memory thread to extract precise duration metrics
                    const parsedAudioBuffer = await sandboxAudioContext.decodeAudioData(structuralArrayBuffer);
                    resolve(Math.round(parsedAudioBuffer.duration));
                } catch {
                    // Fallback time parameter rule for tracks with corrupt metadata or structural alignment anomalies
                    resolve(180);
                } finally {
                    sandboxAudioContext.close();
                }
            };

            fileFileReader.readAsArrayBuffer(file);
        });
    };

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        setIsProcessing(true);
        let successfullySaved = 0;
        let processingFailures = 0;

        for (const targetedFile of acceptedFiles) {
            try {
                // Natively parse basic title and artist metadata straight from standard file name patterns
                const cleanedFileName = targetedFile.name.substring(0, targetedFile.name.lastIndexOf('.')) || targetedFile.name;
                const processingTokens = cleanedFileName.split(' - ');

                const extractedArtist = processingTokens[0] ? processingTokens[0].trim() : 'Local Indie Artist';
                const extractedTitle = processingTokens[1] ? processingTokens[1].trim() : cleanedFileName.trim();

                // Dynamically compute runtime play lengths directly inside the client sandbox context
                const computedDuration = await calculateTrackDuration(targetedFile);

                // Map broad local structural taxonomy groups based on common file extension arrays
                let mappedGenreGroup = "Local Import";
                if (targetedFile.name.endsWith('.flac') || targetedFile.name.endsWith('.wav')) {
                    mappedGenreGroup = "Lossless Master";
                } else if (targetedFile.name.endsWith('.opus') || targetedFile.name.endsWith('.ogg')) {
                    mappedGenreGroup = "Optimized Stream";
                }

                // Commit the asset package parameters directly into the local IndexedDB database layer
                await StorageDatabaseEngine.saveTrackToDisk({
                    id: crypto.randomUUID(), // Generates an atomic cryptographic unique key without central cloud handshakes
                    title: extractedTitle,
                    artist: extractedArtist,
                    album: "Offline Archive",
                    genre: mappedGenreGroup,
                    duration: computedDuration
                }, targetedFile);

                successfullySaved++;
            } catch (err) {
                console.error(`[AuraStream Ingestion] Structural error parsing local media file target: ${targetedFile.name}`, err);
                processingFailures++;
            }
        }

        setIngestionSummary({
            totalSubmitted: acceptedFiles.length,
            successfullySaved,
            processingFailures
        });
        setIsProcessing(false);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'audio/*': ['.mp3', '.flac', '.ogg', '.opus', '.wav', '.m4a'] }
    });

    return (
        <div className="w-full max-w-xl mx-auto my-6 p-6 bg-slate-900 border border-slate-800 rounded-xl text-white font-sans select-none">
            <div
                {...getRootProps()}
                className={`p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-indigo-500 bg-slate-800/50' : 'border-slate-700 bg-slate-950 hover:border-slate-600'
                    }`}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center gap-3">
                    <span className="text-4xl">💾</span>
                    {isDragActive ? (
                        <p className="text-indigo-400 font-semibold text-sm">Drop the audio assets now...</p>
                    ) : (
                        <p className="text-slate-300 font-medium text-sm">
                            Drag & drop your local music files here, or click to browse disk
                        </p>
                    )}
                    <p className="text-xs text-slate-500 font-normal">Supports standard MP3, FLAC, OGG, OPUS, WAV, and M4A profiles</p>
                </div>
            </div>

            {isProcessing && (
                <div className="mt-4 flex items-center justify-center gap-3 text-xs font-semibold text-indigo-400 tracking-wide">
                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    ALGORITHMICALLY PARSING MEDIA SAMPLES DIRECTLY ON CLIENT STORAGE DISK...
                </div>
            )}

            {ingestionSummary && !isProcessing && (
                <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-lg font-mono text-xs space-y-1">
                    <div className="text-emerald-400 font-black mb-1">✓ INGESTION CYCLE COMPLETE</div>
                    <div>Files processed: <span className="text-slate-300 font-bold">{ingestionSummary.totalSubmitted}</span></div>
                    <div>Committed to database: <span className="text-emerald-400 font-bold">{ingestionSummary.successfullySaved}</span></div>
                    <div>Skipped or invalid: <span className="text-rose-400 font-bold">{ingestionSummary.processingFailures}</span></div>
                </div>
            )}
        </div>
    );
};
