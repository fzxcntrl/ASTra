import { runAnalysis } from '../services/analysisService.js';
import { query } from '../database/db.js';

export const runAnalysisAndSave = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No files uploaded' });
        }

        if (req.files.length < 2) {
            return res.status(400).json({ success: false, message: 'At least 2 files are required for analysis.' });
        }

        const userId = req.user.id;
        const filePaths = req.files.map(file => ({ path: file.path, name: file.originalname }));

        // Ensure paths is what analysis service expects
        const pathsForService = req.files.map(file => file.path);
        const results = await runAnalysis(pathsForService);

        // --- Save to Database ---
        try {
            // 1. Create Analysis record
            const analysisRes = await query(
                'INSERT INTO analyses (user_id) VALUES ($1) RETURNING id, created_at',
                [userId]
            );
            const analysisId = analysisRes.rows[0].id;

            // 2. Save Submissions
            for (const file of filePaths) {
                await query(
                    'INSERT INTO submissions (analysis_id, filename, filepath) VALUES ($1, $2, $3)',
                    [analysisId, file.name, file.path]
                );
            }

            // 3. Save Results
            for (const r of results) {
                await query(
                    'INSERT INTO results (analysis_id, file_a, file_b, similarity, flagged) VALUES ($1, $2, $3, $4, $5)',
                    [analysisId, r.fileA, r.fileB, r.similarity, r.flagged]
                );
            }

            res.json({
                success: true,
                analysisId,
                results
            });

        } catch (dbError) {
            console.error("Database save error:", dbError);
            // We still return results even if DB save fails to not break the UI flow
            res.json({
                success: true,
                warning: 'Failed to save to history',
                results
            });
        }

    } catch (error) {
        console.error("Error analyzing code:", error);
        res.status(500).json({
            success: false,
            message: 'Server error during analysis'
        });
    }
};

export const getUserAnalyses = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch all analyses
        const analyses = await query(
            'SELECT * FROM analyses WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );

        if (analyses.rows.length === 0) {
            return res.json({ success: true, analyses: [] });
        }

        const analysesList = [];

        for (const analysis of analyses.rows) {
            const results = await query(
                'SELECT file_a, file_b, similarity, flagged FROM results WHERE analysis_id = $1 ORDER BY similarity DESC',
                [analysis.id]
            );
            const submissions = await query(
                'SELECT filename FROM submissions WHERE analysis_id = $1',
                [analysis.id]
            );

            analysesList.push({
                id: analysis.id,
                created_at: analysis.created_at,
                files: submissions.rows.map(s => s.filename),
                results: results.rows.map(row => ({
                    fileA: row.file_a,
                    fileB: row.file_b,
                    similarity: row.similarity,
                    flagged: row.flagged
                }))
            });
        }

        res.json({ success: true, analyses: analysesList });

    } catch (error) {
        console.error("Error fetching history:", error);
        res.status(500).json({ success: false, message: 'Server error fetching history' });
    }
};
