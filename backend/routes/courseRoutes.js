import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect } from '../middleware/authMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const COURSES_FILE = path.join(__dirname, '../data/courses.json');

const router = express.Router();

const getCourses = () => {
    if (!fs.existsSync(COURSES_FILE)) return [];
    return JSON.parse(fs.readFileSync(COURSES_FILE, 'utf8'));
};

const saveCourses = (data) => {
    fs.writeFileSync(COURSES_FILE, JSON.stringify(data, null, 2));
};

router.post('/', protect, (req, res) => {
    try {
        const { courseId, courseName } = req.body;
        if (!courseId || !courseName) {
            return res.status(400).json({ success: false, message: 'Missing course data' });
        }

        const courses = getCourses();
        const newCourse = {
            courseId,
            courseName,
            teacherId: req.user.id,
            createdAt: new Date().toISOString()
        };

        courses.push(newCourse);
        saveCourses(courses);

        res.status(201).json({ success: true, course: newCourse });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to create course' });
    }
});

router.get('/', protect, (req, res) => {
    try {
        const courses = getCourses();
        const myCourses = courses.filter(c => c.teacherId === req.user.id);
        res.json({ success: true, courses: myCourses });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch courses' });
    }
});

router.delete('/:id', protect, (req, res) => {
    try {
        const courses = getCourses();
        const remaining = courses.filter(c => !(c.courseId === req.params.id && c.teacherId === req.user.id));
        saveCourses(remaining);
        res.json({ success: true, message: 'Course deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to delete course' });
    }
});

export default router;
