import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const UPLOADS_DIR = path.join(__dirname, '../uploads');
const JSON_FILE = path.join(UPLOADS_DIR, 'uploads.json');

router.get('/', (req, res) => {
    try {
        const { courseId } = req.query;

        if (!fs.existsSync(JSON_FILE)) {
            return res.json({ success: true, similarity: [] });
        }

        let data = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));

        // Filter by teacher
        data = data.filter(item => item.teacherId === req.user.id);

        if (courseId) {
            data = data.filter(item => item.courseId === courseId);
        }

        const similarity = [];

        data.forEach(item => {
            if (item.similarityResults && item.similarityResults.length > 0) {
                similarity.push({
                    filename: item.filename,
                    results: item.similarityResults
                });
            }
        });

        res.json({ success: true, similarity });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error fetching similarity' });
    }
});

export default router;
