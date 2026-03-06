import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { runAnalysisAndSave, getUserAnalyses } from '../controllers/analysisController.js';
import multer from 'multer';

const router = express.Router();

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024, // 2MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.originalname.toLowerCase().endsWith('.js') && (file.mimetype === 'text/javascript' || file.mimetype === 'application/javascript')) {
            cb(null, true);
        } else {
            cb(new Error('Only .js files (max 2MB) are allowed'));
        }
    }
});

// Protect all following routes
router.use(protect);

router.post('/analyze', upload.array('files'), runAnalysisAndSave);
router.get('/', getUserAnalyses);

export default router;
