const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true,
        trim: true
    },
    studentName: {
        type: String,
        required: true,
        trim: true
    },
    semester: {
        type: String,
        required: true
    },
    feeType: {
        type: String,
        required: true,
        enum: ['Tuition', 'Library', 'Lab', 'Sports', 'Hostel', 'Examination', 'Other']
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    paidAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    dueDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'partial', 'overdue', 'cancelled'],
        default: 'pending'
    },
    paymentDate: {
        type: Date
    },
    paymentMethod: {
        type: String,
        enum: ['Credit Card', 'Debit Card', 'Bank Transfer', 'Cash', 'Online Payment', null]
    },
    transactionId: {
        type: String,
        sparse: true
    },
    description: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Automatically update status based on due date
feeSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    
    if (this.status === 'pending' && new Date() > this.dueDate) {
        this.status = 'overdue';
    }
    
    if (this.paidAmount > 0 && this.paidAmount < this.amount) {
        this.status = 'partial';
    } else if (this.paidAmount >= this.amount) {
        this.status = 'paid';
        if (!this.paymentDate) {
            this.paymentDate = new Date();
        }
    }
    
    next();
});

module.exports = mongoose.model('Fee', feeSchema);
