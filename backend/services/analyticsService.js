import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const JSON_FILE = path.join(__dirname, '../uploads/uploads.json');

export const getAnalytics = (teacherId, courseId) => {
    try {
        if (!fs.existsSync(JSON_FILE)) {
            return {
                totalSubmissions: 0,
                averageWordCount: 0,
                flaggedSubmissions: 0,
                highestSimilarity: 0,
                lowestSimilarity: 0
            };
        }

        let data = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));

        if (teacherId) {
            data = data.filter(d => d.teacherId === teacherId);
        }
        if (courseId) {
            data = data.filter(d => d.courseId === courseId);
        }

        if (data.length === 0) {
            return {
                totalSubmissions: 0,
                averageWordCount: 0,
                flaggedSubmissions: 0,
                highestSimilarity: 0,
                lowestSimilarity: 0
            };
        }

        const totalSubmissions = data.length;
        let totalWords = 0;
        let flaggedSubmissions = 0;
        let highestSimilarity = 0;
        let lowestSimilarity = 100;

        data.forEach(sub => {
            totalWords += sub.wordCount || 0;

            let maxSimForSub = 0;
            if (sub.similarityResults && sub.similarityResults.length > 0) {
                sub.similarityResults.forEach(res => {
                    // Extract number from string like "41.5%"
                    const sim = parseFloat(res.similarity);
                    if (!isNaN(sim) && sim > maxSimForSub) {
                        maxSimForSub = sim;
                    }
                });
            }

            if (maxSimForSub > 30) flaggedSubmissions++;
            if (maxSimForSub > highestSimilarity) highestSimilarity = maxSimForSub;
            if (maxSimForSub < lowestSimilarity) lowestSimilarity = maxSimForSub;
        });

        if (lowestSimilarity === 100 && highestSimilarity === 0) {
            lowestSimilarity = 0;
        }

        return {
            totalSubmissions,
            averageWordCount: Math.round(totalWords / totalSubmissions),
            flaggedSubmissions,
            highestSimilarity: Math.round(highestSimilarity),
            lowestSimilarity: Math.round(lowestSimilarity)
        };
    } catch (err) {
        console.error("Error generating analytics:", err);
        throw err;
    }
};
