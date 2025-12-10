const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const studentRoutes = require('./routes/students');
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
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongo:27017/student_db', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ MongoDB Connected - Student Service');
        
        // Initialize sample data
        await initializeSampleData();
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error);
        setTimeout(connectDB, 5000);
    }
};

// Initialize sample data
const initializeSampleData = async () => {
    const Student = require('./models/Student');
    const count = await Student.countDocuments();
    
    if (count === 0) {
        console.log('📝 Initializing sample students...');
        
        const sampleStudents = [
            {
                studentId: 'STU2024001',
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@student.edu',
                phone: '+1-555-0101',
                dateOfBirth: new Date('2002-05-15'),
                gender: 'Male',
                address: {
                    street: '123 Main Street',
                    city: 'New York',
                    state: 'NY',
                    zipCode: '10001',
                    country: 'USA'
                },
                program: 'Computer Science',
                department: 'Engineering',
                semester: 6,
                enrollmentDate: new Date('2022-09-01'),
                status: 'active',
                gpa: 3.85
            },
            {
                studentId: 'STU2024002',
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane.smith@student.edu',
                phone: '+1-555-0102',
                dateOfBirth: new Date('2003-08-22'),
                gender: 'Female',
                address: {
                    street: '456 Oak Avenue',
                    city: 'Los Angeles',
                    state: 'CA',
                    zipCode: '90001',
                    country: 'USA'
                },
                program: 'Business Administration',
                department: 'Business',
                semester: 4,
                enrollmentDate: new Date('2023-09-01'),
                status: 'active',
                gpa: 3.92
            },
            {
                studentId: 'STU2024003',
                firstName: 'Michael',
                lastName: 'Johnson',
                email: 'michael.johnson@student.edu',
                phone: '+1-555-0103',
                dateOfBirth: new Date('2001-12-10'),
                gender: 'Male',
                address: {
                    street: '789 Pine Road',
                    city: 'Chicago',
                    state: 'IL',
                    zipCode: '60601',
                    country: 'USA'
                },
                program: 'Electrical Engineering',
                department: 'Engineering',
                semester: 8,
                enrollmentDate: new Date('2021-09-01'),
                status: 'active',
                gpa: 3.67
            },
            {
                studentId: 'STU2024004',
                firstName: 'Emily',
                lastName: 'Davis',
                email: 'emily.davis@student.edu',
                phone: '+1-555-0104',
                dateOfBirth: new Date('2002-03-18'),
                gender: 'Female',
                address: {
                    street: '321 Elm Street',
                    city: 'Boston',
                    state: 'MA',
                    zipCode: '02101',
                    country: 'USA'
                },
                program: 'Psychology',
                department: 'Arts and Sciences',
                semester: 5,
                enrollmentDate: new Date('2022-09-01'),
                status: 'active',
                gpa: 3.78
            },
            {
                studentId: 'STU2024005',
                firstName: 'David',
                lastName: 'Wilson',
                email: 'david.wilson@student.edu',
                phone: '+1-555-0105',
                dateOfBirth: new Date('2003-07-25'),
                gender: 'Male',
                address: {
                    street: '654 Maple Drive',
                    city: 'Seattle',
                    state: 'WA',
                    zipCode: '98101',
                    country: 'USA'
                },
                program: 'Data Science',
                department: 'Engineering',
                semester: 3,
                enrollmentDate: new Date('2023-09-01'),
                status: 'active',
                gpa: 3.95
            }
        ];
        
        await Student.insertMany(sampleStudents);
        console.log('✅ Sample students created successfully!');
        console.log(`📊 Created ${sampleStudents.length} student records`);
    }
};

connectDB();

// Routes
app.use('/api/students', studentRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        service: 'Student Management Service',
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

const PORT = process.env.PORT || 3002;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Student Service running on port ${PORT}`);
});
