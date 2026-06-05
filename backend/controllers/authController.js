const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID');

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @desc    Register a new user (student)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please fill in all fields' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: role === 'admin' ? 'admin' : 'student',
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Upload or update logged in student's resume
// @route   PUT /api/auth/resume
// @access  Private (student)
const uploadResume = async (req, res) => {
    try {
        const { fileName, mimeType, size, data } = req.body;

        if (!fileName || !mimeType || !size || !data) {
            return res.status(400).json({ message: 'Resume payload is incomplete' });
        }

        if (req.user.role !== 'student') {
            return res.status(403).json({ message: 'Only students can upload resume' });
        }

        const maxSize = 5 * 1024 * 1024;
        if (Number(size) > maxSize) {
            return res.status(400).json({ message: 'Resume must be under 5MB' });
        }

        if (!/^data:/.test(data)) {
            return res.status(400).json({ message: 'Invalid resume data format' });
        }

        const user = await User.findById(req.user._id);
        user.resume = {
            fileName,
            mimeType,
            size: Number(size),
            data,
            updatedAt: new Date(),
        };
        await user.save();

        res.json({
            message: 'Resume uploaded',
            resume: {
                fileName: user.resume.fileName,
                mimeType: user.resume.mimeType,
                size: user.resume.size,
                updatedAt: user.resume.updatedAt,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove logged in student's resume
// @route   DELETE /api/auth/resume
// @access  Private (student)
const deleteResume = async (req, res) => {
    try {
        if (req.user.role !== 'student') {
            return res.status(403).json({ message: 'Only students can remove resume' });
        }

        const user = await User.findById(req.user._id);
        user.resume = {
            fileName: '',
            mimeType: '',
            size: 0,
            data: '',
            updatedAt: null,
        };
        await user.save();

        res.json({ message: 'Resume removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get student's resume (admin only)
// @route   GET /api/auth/students/:id/resume
// @access  Private (admin)
const getStudentResume = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admins only' });
        }

        const student = await User.findById(req.params.id).select('name email role resume');
        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (!student.resume?.data) {
            return res.status(404).json({ message: 'No resume uploaded' });
        }

        res.json({
            student: {
                _id: student._id,
                name: student.name,
                email: student.email,
            },
            resume: {
                fileName: student.resume.fileName,
                mimeType: student.resume.mimeType,
                size: student.resume.size,
                updatedAt: student.resume.updatedAt,
                data: student.resume.data,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Google OAuth Login
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;
        if (!credential) {
            return res.status(400).json({ message: 'Google token missing' });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
        });

        const { name, email } = ticket.getPayload();

        let user = await User.findOne({ email });

        if (!user) {
            // Auto-register student if they don't exist
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
            user = await User.create({
                name,
                email,
                password: randomPassword,
                role: 'student',
            });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: 'Google Auth verification failed' });
    }
};

module.exports = { register, login, getMe, googleLogin, uploadResume, deleteResume, getStudentResume };
