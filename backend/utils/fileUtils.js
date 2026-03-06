import fs from 'fs/promises';
import path from 'path';

export const readFileContent = async (filePath) => {
    try {
        const content = await fs.readFile(filePath, 'utf8');
        return content;
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error);
        throw error;
    }
};

export const getFileName = (filePath) => {
    const basename = path.basename(filePath);
    // Original filename was appended to timestamp, extract just the original name for cleaner UI
    // Example: 16123123123-student1.js -> student1.js
    const match = basename.match(/^\d+-(.+)$/);
    if (match && match[1]) {
        return match[1];
    }
    return basename;
};
