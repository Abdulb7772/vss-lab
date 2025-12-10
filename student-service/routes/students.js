const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');

// Get all students
router.get('/', async (req, res) => {
    try {
        const { program, department, status, search } = req.query;
        let query = {};

        if (program) query.program = program;
        if (department) query.department = department;
        if (status) query.status = status;
        
        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { studentId: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const students = await Student.find(query).sort({ createdAt: -1 });
        
        res.json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch students', 
            error: error.message 
        });
    }
});

// Get student by ID
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        
        if (!student) {
            return res.status(404).json({ 
                success: false, 
                message: 'Student not found' 
            });
        }

        res.json({
            success: true,
            student
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch student', 
            error: error.message 
        });
    }
});

// Get student by student ID
router.get('/studentId/:studentId', async (req, res) => {
    try {
        const student = await Student.findOne({ studentId: req.params.studentId });
        
        if (!student) {
            return res.status(404).json({ 
                success: false, 
                message: 'Student not found' 
            });
        }

        res.json({
            success: true,
            student
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch student', 
            error: error.message 
        });
    }
});

// Create new student
router.post('/', [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').notEmpty().withMessage('Phone number is required'),
    body('dateOfBirth').isDate().withMessage('Valid date of birth is required'),
    body('program').notEmpty().withMessage('Program is required'),
    body('department').notEmpty().withMessage('Department is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        // Generate student ID if not provided
        let studentId = req.body.studentId;
        if (!studentId) {
            const year = new Date().getFullYear();
            const count = await Student.countDocuments();
            studentId = `STU${year}${String(count + 1).padStart(4, '0')}`;
        }

        // Check if student ID already exists
        const existingStudent = await Student.findOne({ 
            $or: [{ studentId }, { email: req.body.email }]
        });

        if (existingStudent) {
            return res.status(400).json({ 
                success: false, 
                message: 'Student with this ID or email already exists' 
            });
        }

        const student = new Student({
            ...req.body,
            studentId,
            enrollmentDate: req.body.enrollmentDate || new Date()
        });

        await student.save();

        res.status(201).json({
            success: true,
            message: 'Student created successfully',
            student
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to create student', 
            error: error.message 
        });
    }
});

// Update student
router.put('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ 
                success: false, 
                message: 'Student not found' 
            });
        }

        res.json({
            success: true,
            message: 'Student updated successfully',
            student
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update student', 
            error: error.message 
        });
    }
});

// Delete student
router.delete('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ 
                success: false, 
                message: 'Student not found' 
            });
        }

        res.json({
            success: true,
            message: 'Student deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to delete student', 
            error: error.message 
        });
    }
});

// Get statistics
router.get('/stats/overview', async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        const activeStudents = await Student.countDocuments({ status: 'active' });
        const graduatedStudents = await Student.countDocuments({ status: 'graduated' });
        
        const programStats = await Student.aggregate([
            { $group: { _id: '$program', count: { $sum: 1 } } }
        ]);

        const departmentStats = await Student.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } }
        ]);

        res.json({
            success: true,
            stats: {
                total: totalStudents,
                active: activeStudents,
                graduated: graduatedStudents,
                byProgram: programStats,
                byDepartment: departmentStats
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch statistics', 
            error: error.message 
        });
    }
});

module.exports = router;
