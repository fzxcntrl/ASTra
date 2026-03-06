import express from 'express';
import { getAnalytics } from '../services/analyticsService.js';

const router = express.Router();

router.get('/', (req, res) => {
    try {
        const { courseId } = req.query;
        const stats = getAnalytics(req.user.id, courseId);
        res.json({ success: true, ...stats });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to retrieve analytics data' });
    }
});

export default router;
