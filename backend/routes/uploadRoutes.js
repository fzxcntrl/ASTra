import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';
import { generateFeedback } from '../services/aiFeedback.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const UPLOADS_DIR = path.join(__dirname, '../uploads');
const JSON_FILE = path.join(UPLOADS_DIR, 'uploads.json');

// Ensure uploads dir and JSON file exist
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(JSON_FILE)) {
    fs.writeFileSync(JSON_FILE, JSON.stringify([]));
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for docs
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (['.pdf', '.txt', '.docx'].includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, TXT, and DOCX files are allowed'));
        }
    }
});

// Helper for saving to uploads.json
const saveMetadata = (data) => {
    const current = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
    current.push(data);
    fs.writeFileSync(JSON_FILE, JSON.stringify(current, null, 2));
};

// Helper for deleting from uploads.json
const deleteMetadata = (filename) => {
    let current = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
    current = current.filter(item => item.filename !== filename);
    fs.writeFileSync(JSON_FILE, JSON.stringify(current, null, 2));
};

const extractText = async (filePath, ext) => {
    try {
        if (ext === '.txt') {
            return fs.readFileSync(filePath, 'utf8');
        }
        if (ext === '.pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdfParse(dataBuffer);
            return data.text;
        }
        if (ext === '.docx') {
            const result = await mammoth.extractRawText({ path: filePath });
            return result.value;
        }
        return '';
    } catch (err) {
        console.error(`Error parsing ${filePath}:`, err);
        return '';
    }
};

const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const cleanText = (text) => {
    return text.toLowerCase().replace(/[^\w\s]|_/g, '').replace(/\s+/g, ' ').trim();
};

const getWordFrequency = (text) => {
    const words = cleanText(text).split(' ');
    const freq = {};
    words.forEach(w => {
        if (w) freq[w] = (freq[w] || 0) + 1;
    });
    return freq;
};

const cosineSimilarity = (freq1, freq2) => {
    let dotProduct = 0;
    let mag1 = 0;
    let mag2 = 0;

    for (let w in freq1) {
        if (freq2[w]) dotProduct += freq1[w] * freq2[w];
        mag1 += freq1[w] ** 2;
    }
    for (let w in freq2) {
        mag2 += freq2[w] ** 2;
    }

    mag1 = Math.sqrt(mag1);
    mag2 = Math.sqrt(mag2);

    if (mag1 === 0 || mag2 === 0) return 0;
    return (dotProduct / (mag1 * mag2)) * 100;
};

router.post('/', upload.array('files'), async (req, res) => {
    try {
        const { courseId } = req.body;
        if (!courseId) {
            return res.status(400).json({ success: false, message: 'courseId is required' });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No files uploaded' });
        }

        const currentFiles = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
        const results = [];

        for (const file of req.files) {
            const ext = path.extname(file.originalname).toLowerCase();
            const text = await extractText(file.path, ext);

            const words = text.trim() ? text.trim().split(/\s+/).length : 0;
            const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
            const readingTimeMinutes = Math.ceil(words / 200);
            const strReadingTime = `${readingTimeMinutes} min`;

            const freqMap = getWordFrequency(text);

            let maxSimPercent = 0;
            const similarityResults = [];
            for (const existing of currentFiles) {
                // Ensure we only compare within the same course/teacher
                if (existing.courseId !== courseId) continue;
                if (!existing.wordFrequency) continue;

                const sim = cosineSimilarity(freqMap, existing.wordFrequency);
                if (sim > 0) {
                    if (sim > maxSimPercent) maxSimPercent = sim;
                    similarityResults.push({
                        comparedWith: existing.originalName,
                        similarity: `${sim.toFixed(1)}%`,
                        flag: sim > 30 ? 'Possible Plagiarism' : 'OK',
                        rawSim: sim
                    });
                }
            }

            // Only keep flags > 0 and sort highest first
            similarityResults.sort((a, b) => b.rawSim - a.rawSim);

            const aiFeedbackText = generateFeedback(words, strReadingTime, maxSimPercent);

            const metadata = {
                filename: file.filename,
                originalName: file.originalname,
                courseId: courseId,
                teacherId: req.user.id,
                size: formatSize(file.size),
                rawSize: file.size,
                uploadTime: new Date().toISOString(),
                wordCount: words,
                paragraphs: paragraphs || 1, // At least 1 if there's text
                readingTime: strReadingTime,
                wordFrequency: freqMap,
                similarityResults: similarityResults.map(({ rawSim, ...rest }) => rest),
                aiFeedback: aiFeedbackText
            };

            saveMetadata(metadata);
            currentFiles.push(metadata);

            // Omit the massive word array from the frontend response
            const { wordFrequency, ...frontendMetadata } = metadata;
            results.push(frontendMetadata);
        }

        res.json({ success: true, files: results });
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
});

router.get('/', (req, res) => {
    try {
        const { courseId } = req.query;
        let data = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));

        // Filter by teacher
        data = data.filter(item => item.teacherId === req.user.id);

        if (courseId) {
            data = data.filter(item => item.courseId === courseId);
        }

        res.json({ success: true, files: data });
    } catch (err) {
        res.json({ success: true, files: [] });
    }
});

router.delete('/:filename', (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(UPLOADS_DIR, filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        deleteMetadata(filename);
        res.json({ success: true, message: 'File deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to delete file' });
    }
});

export default router;
