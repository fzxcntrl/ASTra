import express from 'express';
import { getClusters } from '../services/clusterService.js';

const router = express.Router();

router.get('/', (req, res) => {
    try {
        const { courseId } = req.query;
        const clusterData = getClusters(req.user.id, courseId);
        res.json({ success: true, ...clusterData });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to retrieve cluster data' });
    }
});

export default router;
