const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Fee = require('../models/Fee');

// Get all fees
router.get('/', async (req, res) => {
    try {
        const { studentId, status, semester, feeType } = req.query;
        let query = {};

        if (studentId) query.studentId = studentId;
        if (status) query.status = status;
        if (semester) query.semester = semester;
        if (feeType) query.feeType = feeType;

        const fees = await Fee.find(query).sort({ createdAt: -1 });
        
        res.json({
            success: true,
            count: fees.length,
            fees
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch fees', 
            error: error.message 
        });
    }
});

// Get fee by ID
router.get('/:id', async (req, res) => {
    try {
        const fee = await Fee.findById(req.params.id);
        
        if (!fee) {
            return res.status(404).json({ 
                success: false, 
                message: 'Fee record not found' 
            });
        }

        res.json({
            success: true,
            fee
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch fee', 
            error: error.message 
        });
    }
});

// Get fees by student ID
router.get('/student/:studentId', async (req, res) => {
    try {
        const fees = await Fee.find({ studentId: req.params.studentId }).sort({ createdAt: -1 });
        
        const total = fees.reduce((sum, fee) => sum + fee.amount, 0);
        const paid = fees.reduce((sum, fee) => sum + fee.paidAmount, 0);
        const pending = total - paid;

        res.json({
            success: true,
            count: fees.length,
            fees,
            summary: {
                total,
                paid,
                pending
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch student fees', 
            error: error.message 
        });
    }
});

// Create new fee
router.post('/', [
    body('studentId').trim().notEmpty().withMessage('Student ID is required'),
    body('studentName').trim().notEmpty().withMessage('Student name is required'),
    body('semester').notEmpty().withMessage('Semester is required'),
    body('feeType').notEmpty().withMessage('Fee type is required'),
    body('amount').isNumeric().withMessage('Amount must be a number'),
    body('dueDate').isDate().withMessage('Valid due date is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const fee = new Fee(req.body);
        await fee.save();

        res.status(201).json({
            success: true,
            message: 'Fee created successfully',
            fee
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to create fee', 
            error: error.message 
        });
    }
});

// Update fee
router.put('/:id', async (req, res) => {
    try {
        const fee = await Fee.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        if (!fee) {
            return res.status(404).json({ 
                success: false, 
                message: 'Fee record not found' 
            });
        }

        res.json({
            success: true,
            message: 'Fee updated successfully',
            fee
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update fee', 
            error: error.message 
        });
    }
});

// Process payment
router.post('/:id/pay', [
    body('amount').isNumeric().withMessage('Payment amount is required'),
    body('paymentMethod').notEmpty().withMessage('Payment method is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const fee = await Fee.findById(req.params.id);
        
        if (!fee) {
            return res.status(404).json({ 
                success: false, 
                message: 'Fee record not found' 
            });
        }

        const { amount, paymentMethod } = req.body;
        const newPaidAmount = fee.paidAmount + parseFloat(amount);

        // Generate transaction ID
        const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        fee.paidAmount = newPaidAmount;
        fee.paymentMethod = paymentMethod;
        fee.transactionId = transactionId;
        
        if (newPaidAmount >= fee.amount) {
            fee.status = 'paid';
            fee.paymentDate = new Date();
        } else if (newPaidAmount > 0) {
            fee.status = 'partial';
        }

        await fee.save();

        res.json({
            success: true,
            message: 'Payment processed successfully',
            fee,
            transactionId
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to process payment', 
            error: error.message 
        });
    }
});

// Delete fee
router.delete('/:id', async (req, res) => {
    try {
        const fee = await Fee.findByIdAndDelete(req.params.id);

        if (!fee) {
            return res.status(404).json({ 
                success: false, 
                message: 'Fee record not found' 
            });
        }

        res.json({
            success: true,
            message: 'Fee deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to delete fee', 
            error: error.message 
        });
    }
});

// Get statistics
router.get('/stats/overview', async (req, res) => {
    try {
        const totalFees = await Fee.countDocuments();
        const paidFees = await Fee.countDocuments({ status: 'paid' });
        const pendingFees = await Fee.countDocuments({ status: 'pending' });
        const overdueFees = await Fee.countDocuments({ status: 'overdue' });
        
        const totalAmount = await Fee.aggregate([
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const totalPaid = await Fee.aggregate([
            { $group: { _id: null, total: { $sum: '$paidAmount' } } }
        ]);

        const feeTypeStats = await Fee.aggregate([
            { $group: { _id: '$feeType', count: { $sum: 1 }, total: { $sum: '$amount' } } }
        ]);

        res.json({
            success: true,
            stats: {
                totalRecords: totalFees,
                paid: paidFees,
                pending: pendingFees,
                overdue: overdueFees,
                totalAmount: totalAmount[0]?.total || 0,
                totalPaid: totalPaid[0]?.total || 0,
                byFeeType: feeTypeStats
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
