import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractASTSequence } from '../services/astService.js';
import { calculateASTSimilarity } from '../services/similarityService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const UPLOADS_DIR = path.join(__dirname, '../uploads/code');
const JSON_FILE = path.join(__dirname, '../uploads/uploads.json');

// Ensure uploads dir
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Ensure json
if (!fs.existsSync(JSON_FILE)) {
    fs.mkdirSync(path.dirname(JSON_FILE), { recursive: true });
    fs.writeFileSync(JSON_FILE, JSON.stringify([]));
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit for code
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (['.js', '.ts'].includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only JS and TS files are allowed for code analysis'));
        }
    }
});

const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

router.post('/', upload.array('files'), async (req, res) => {
    try {
        const { courseId } = req.body;
        if (!courseId) {
            return res.status(400).json({ success: false, message: 'courseId is required' });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No code files uploaded' });
        }

        const currentFiles = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
        const results = [];

        for (const file of req.files) {
            // Read raw code
            const code = fs.readFileSync(file.path, 'utf8');

            // Extract the seq
            const astSequence = extractASTSequence(code);

            // Compare only against old asts natively
            const astSimilarity = [];
            for (const existing of currentFiles) {
                if (existing.courseId !== courseId) continue;

                if (existing.type === 'code' && existing.astSequence) {
                    const sim = calculateASTSimilarity(astSequence, existing.astSequence);
                    if (sim > 0) {
                        astSimilarity.push({
                            comparedWith: existing.originalName,
                            similarity: sim,
                            flag: sim > 60 ? 'High Similarity' : 'OK'
                        });
                    }
                }
            }

            // High sim first
            astSimilarity.sort((a, b) => b.similarity - a.similarity);

            const metadata = {
                filename: file.filename,
                originalName: file.originalname,
                courseId: courseId,
                teacherId: req.user.id,
                type: 'code',
                size: formatSize(file.size),
                rawSize: file.size,
                uploadTime: new Date().toISOString(),
                astSequence: astSequence,
                astSimilarity: astSimilarity
            };

            currentFiles.push(metadata);

            // Hide the massive AST array
            const { astSequence: hidden, ...frontendMeta } = metadata;
            results.push(frontendMeta);
        }

        // Save down
        fs.writeFileSync(JSON_FILE, JSON.stringify(currentFiles, null, 2));

        res.json({ success: true, files: results });
    } catch (error) {
        console.error("Code Analysis Error:", error);
        res.status(500).json({ success: false, message: error.message || 'Server error computing AST Similarity' });
    }
});

router.delete('/:filename', (req, res) => {
    try {
        const { filename } = req.params;
        const filePath = path.join(UPLOADS_DIR, filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from uploads.json
        const currentFiles = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
        const remaining = currentFiles.filter(item => item.filename !== filename);
        fs.writeFileSync(JSON_FILE, JSON.stringify(remaining, null, 2));

        res.json({ success: true, message: 'Code file deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to delete code file' });
    }
});

export default router;
