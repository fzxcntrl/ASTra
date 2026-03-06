export type SimilarityResult = {
    fileA: string;
    fileB: string;
    similarity: number;
};

export type AnalysisResponse = {
    results: SimilarityResult[];
    status: 'success' | 'error';
    message?: string;
    analysisId?: string;
};
