import { parseCodeToAST } from '../analysis-engine/parser.js';
import { calculateSimilarity } from '../analysis-engine/similarity.js';
import { readFileContent, getFileName } from '../utils/fileUtils.js';

export const runAnalysis = async (filePaths) => {
    try {
        const parsedFiles = [];

        // 1 & 2. Read and parse each file into AST
        for (const filePath of filePaths) {
            const content = await readFileContent(filePath);
            const ast = parseCodeToAST(content);
            parsedFiles.push({
                fileName: getFileName(filePath),
                ast
            });
        }

        const results = [];

        // 3. Compare every pair of files
        for (let i = 0; i < parsedFiles.length; i++) {
            for (let j = i + 1; j < parsedFiles.length; j++) {
                const fileA = parsedFiles[i];
                const fileB = parsedFiles[j];

                // 4. Calculate similarity score
                const similarity = calculateSimilarity(fileA.ast, fileB.ast);

                results.push({
                    fileA: fileA.fileName,
                    fileB: fileB.fileName,
                    similarity,
                    flagged: similarity >= 70
                });
            }
        }

        // Sort by highest similarity first
        results.sort((a, b) => b.similarity - a.similarity);

        return results;
    } catch (error) {
        console.error("Error in runAnalysis service:", error);
        throw error;
    }
};
