const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const feeRoutes = require('./routes/fees');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Database connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongo:27017/fee_db', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ MongoDB Connected - Fee Service');
        
        // Initialize sample data
        await initializeSampleData();
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error);
        setTimeout(connectDB, 5000);
    }
};

// Initialize sample data
const initializeSampleData = async () => {
    const Fee = require('./models/Fee');
    const count = await Fee.countDocuments();
    
    if (count === 0) {
        console.log('📝 Initializing sample fee records...');
        
        const sampleFees = [
            {
                studentId: 'STU2024001',
                studentName: 'John Doe',
                semester: 'Fall 2024',
                feeType: 'Tuition',
                amount: 5000,
                dueDate: new Date('2024-12-31'),
                status: 'paid',
                paymentDate: new Date('2024-09-15'),
                paymentMethod: 'Credit Card',
                transactionId: 'TXN2024001'
            },
            {
                studentId: 'STU2024001',
                studentName: 'John Doe',
                semester: 'Fall 2024',
                feeType: 'Library',
                amount: 200,
                dueDate: new Date('2024-12-31'),
                status: 'paid',
                paymentDate: new Date('2024-09-15'),
                paymentMethod: 'Credit Card',
                transactionId: 'TXN2024002'
            },
            {
                studentId: 'STU2024002',
                studentName: 'Jane Smith',
                semester: 'Fall 2024',
                feeType: 'Tuition',
                amount: 5000,
                dueDate: new Date('2024-12-31'),
                status: 'pending',
                paymentMethod: null,
                transactionId: null
            },
            {
                studentId: 'STU2024002',
                studentName: 'Jane Smith',
                semester: 'Fall 2024',
                feeType: 'Lab',
                amount: 300,
                dueDate: new Date('2024-12-31'),
                status: 'pending',
                paymentMethod: null,
                transactionId: null
            },
            {
                studentId: 'STU2024003',
                studentName: 'Michael Johnson',
                semester: 'Fall 2024',
                feeType: 'Tuition',
                amount: 5000,
                dueDate: new Date('2024-11-30'),
                status: 'overdue',
                paymentMethod: null,
                transactionId: null
            },
            {
                studentId: 'STU2024004',
                studentName: 'Emily Davis',
                semester: 'Fall 2024',
                feeType: 'Tuition',
                amount: 5000,
                dueDate: new Date('2024-12-31'),
                status: 'paid',
                paymentDate: new Date('2024-09-20'),
                paymentMethod: 'Bank Transfer',
                transactionId: 'TXN2024003'
            },
            {
                studentId: 'STU2024005',
                studentName: 'David Wilson',
                semester: 'Fall 2024',
                feeType: 'Tuition',
                amount: 5000,
                dueDate: new Date('2024-12-31'),
                status: 'partial',
                paymentDate: new Date('2024-09-25'),
                paymentMethod: 'Credit Card',
                transactionId: 'TXN2024004',
                paidAmount: 2500
            }
        ];
        
        await Fee.insertMany(sampleFees);
        console.log('✅ Sample fee records created successfully!');
        console.log(`📊 Created ${sampleFees.length} fee records`);
    }
};

connectDB();

// Routes
app.use('/api/fees', feeRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        service: 'Fee Processing Service',
        timestamp: new Date().toISOString()
    });
});

// Serve HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Fee Service running on port ${PORT}`);
});
