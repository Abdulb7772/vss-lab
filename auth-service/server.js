const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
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
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongo:27017/auth_db', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ MongoDB Connected - Auth Service');
        
        // Initialize sample data
        await initializeSampleData();
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error);
        setTimeout(connectDB, 5000); // Retry connection after 5 seconds
    }
};

// Initialize sample data
const initializeSampleData = async () => {
    const User = require('./models/User');
    const count = await User.countDocuments();
    
    if (count === 0) {
        console.log('📝 Initializing sample users...');
        const bcrypt = require('bcryptjs');
        
        const sampleUsers = [
            {
                name: 'Admin User',
                email: 'admin@university.edu',
                password: await bcrypt.hash('admin123', 10),
                role: 'admin',
                studentId: 'ADMIN001'
            },
            {
                name: 'John Doe',
                email: 'john.doe@student.edu',
                password: await bcrypt.hash('student123', 10),
                role: 'student',
                studentId: 'STU2024001'
            },
            {
                name: 'Jane Smith',
                email: 'jane.smith@student.edu',
                password: await bcrypt.hash('student123', 10),
                role: 'student',
                studentId: 'STU2024002'
            },
            {
                name: 'Faculty Member',
                email: 'faculty@university.edu',
                password: await bcrypt.hash('faculty123', 10),
                role: 'faculty',
                studentId: 'FAC001'
            }
        ];
        
        await User.insertMany(sampleUsers);
        console.log('✅ Sample users created successfully!');
        console.log('📧 Test Credentials:');
        console.log('   Admin: admin@university.edu / admin123');
        console.log('   Student: john.doe@student.edu / student123');
        console.log('   Faculty: faculty@university.edu / faculty123');
    }
};

connectDB();

// Routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        service: 'Authentication Service',
        timestamp: new Date().toISOString()
    });
});

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/signup.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'signup.html'));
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

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Auth Service running on port ${PORT}`);
});
