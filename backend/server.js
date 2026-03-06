import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import similarityRoutes from './routes/similarityRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import clusterRoutes from './routes/clusterRoutes.js';
import codeRoutes from './routes/codeRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import { protect } from './middleware/authMiddleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// Security Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Rate Limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
});

// Serve uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routes
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/courses', protect, courseRoutes);
app.use('/api/analyses', analysisRoutes);
app.use('/api/upload', protect, uploadRoutes);
app.use('/api/similarity', protect, similarityRoutes);
app.use('/api/analytics', protect, analyticsRoutes);
app.use('/api/clusters', protect, clusterRoutes);
app.use('/api/code-analyze', protect, codeRoutes);

// Serve frontend static build
const frontendBuildPath = path.join(__dirname, '../frontend/out');
if (fs.existsSync(frontendBuildPath)) {
    app.use(express.static(frontendBuildPath, { extensions: ['html'] }));
    app.get('*', (req, res) => {
        const indexPath = path.join(frontendBuildPath, 'index.html');
        if (fs.existsSync(indexPath)) {
            res.sendFile(indexPath);
        } else {
            res.status(404).json({ success: false, message: 'ASTra Platform Frontend not compiled.' });
        }
    });
}

app.listen(PORT, () => {
    console.log(`ASTra backend running on port ${PORT}`);
});
