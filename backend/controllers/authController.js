import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEACHERS_FILE = path.join(__dirname, '../data/teachers.json');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretastrakey';

const generateToken = (id, email) => {
    return jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '30d' });
};

const getTeachers = () => {
    if (!fs.existsSync(TEACHERS_FILE)) return [];
    return JSON.parse(fs.readFileSync(TEACHERS_FILE, 'utf8'));
};

const saveTeachers = (teachers) => {
    fs.writeFileSync(TEACHERS_FILE, JSON.stringify(teachers, null, 2));
};

export const registerUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    try {
        const teachers = getTeachers();
        const userExists = teachers.find(t => t.email === email);
        if (userExists) {
            return res.status(400).json({ success: false, message: 'Teacher already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newTeacher = {
            id: `teacher_${Date.now()}`,
            email,
            password: hashedPassword
        };

        teachers.push(newTeacher);
        saveTeachers(teachers);

        res.status(201).json({
            success: true,
            user: {
                id: newTeacher.id,
                email: newTeacher.email,
                token: generateToken(newTeacher.id, newTeacher.email)
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const teachers = getTeachers();
        const user = teachers.find(t => t.email === email);

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    token: generateToken(user.id, user.email)
                }
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
