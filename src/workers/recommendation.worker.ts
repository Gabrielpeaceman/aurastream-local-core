// src/workers/recommendation.worker.ts
import { pipeline } from '@xenova/transformers';

let featureExtractorPipeline: any = null;

/**
 * Lazily fetches and instantiates the open-source embedding model inside the worker scope.
 * Uses a tiny, highly-quantized text model (~14MB) stored in the browser's Cache Storage API.
 */
async function initModel() {
    if (!featureExtractorPipeline) {
        // Sourced via free public unpkg/cdnjs networks, then permanently cached on local client disk
        featureExtractorPipeline = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
            quantized: true
        });
    }
}

/**
 * Standard array vector mathematics: Calculates the directional similarity between two memory vectors
 */
function calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    let dotProduct = 0.0;
    let normA = 0.0;
    let normB = 0.0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        normA += vectorA[i] * vectorA[i];
        normB += vectorB[i] * vectorB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Global Event Routing Hub for the background processing worker thread
self.onmessage = async (event: MessageEvent) => {
    const { type, payload } = event.data;

    try {
        if (type === 'BOOTSTRAP_MODEL') {
            await initModel();
            self.postMessage({ type: 'MODEL_READY' });
            return;
        }

        if (type === 'COMPUTE_RECOMMENDATIONS') {
            const { historicalTracks, candidatePool } = payload;

            if (historicalTracks.length === 0 || candidatePool.length === 0) {
                self.postMessage({ type: 'RECOMMENDATIONS_COMPLETE', payload: [] });
                return;
            }

            await initModel();

            // Step 1: Synthesize text strings from metadata attributes to construct feature vectors
            const historyTexts = historicalTracks.map((t: any) => `${t.title} ${t.artist} ${t.genre}`);
            const candidateTexts = candidatePool.map((t: any) => `${t.title} ${t.artist} ${t.genre}`);

            // Step 2: Compute math embeddings concurrently on client thread framework
            const historyEmbeddings = await Promise.all(
                historyTexts.map(async (text: string) => {
                    const output = await featureExtractorPipeline(text, { pooling: 'mean', normalize: true });
                    return Array.from(output.data) as number[];
                })
            );

            const candidateEmbeddings = await Promise.all(
                candidateTexts.map(async (text: string) => {
                    const output = await featureExtractorPipeline(text, { pooling: 'mean', normalize: true });
                    return Array.from(output.data) as number[];
                })
            );

            // Step 3: Match candidates against listening logs based on user performance weights
            const scoredCandidates = candidatePool.map((candidate: any, index: number) => {
                const candidateVector = candidateEmbeddings[index];
                let runningSimilaritySum = 0;
                let cumulativeWeight = 0;

                historicalTracks.forEach((historyItem: any, historyIndex: number) => {
                    const historyVector = historyEmbeddings[historyIndex];
                    const similarityScore = calculateCosineSimilarity(candidateVector, historyVector);

                    // Apply historical interaction weights (skips suppress visibility, full plays amplify it)
                    runningSimilaritySum += similarityScore * historyItem.weight;
                    cumulativeWeight += Math.abs(historyItem.weight);
                });

                const finalScore = cumulativeWeight > 0 ? (runningSimilaritySum / cumulativeWeight) : 0;
                return { ...candidate, algorithmicScore: finalScore };
            });

            // Step 4: Sort recommendations descending and return top matches
            const rankedResults = scoredCandidates
                .sort((a: any, b: any) => b.algorithmicScore - a.algorithmicScore)
                .slice(0, 20);

            self.postMessage({ type: 'RECOMMENDATIONS_COMPLETE', payload: rankedResults });
        }
    } catch (error: any) {
        self.postMessage({ type: 'COMPUTE_ERROR', payload: error.message });
    }
};
