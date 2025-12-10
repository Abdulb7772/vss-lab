# University Management System

A comprehensive microservices-based university management system built with Node.js, Express, MongoDB, and Docker. This system provides three core services: Authentication, Student Management, and Fee Processing.

![University Management System](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-brightgreen.svg)

## 🎓 Project Overview

This is a **semester project** demonstrating a complete microservices architecture for university management. The system includes:

- **Professional UI** with responsive design
- **3 Independent Microservices** with separate databases
- **Docker containerization** for easy deployment
- **RESTful APIs** for all services
- **Sample data** for testing and demonstration

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Main Website (Port 80)                    │
│                Professional UI - Landing Page                │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐      ┌──────────────┐     ┌──────────────┐
│ Auth Service │      │Student Service│     │ Fee Service  │
│  Port 3001   │      │   Port 3002   │     │  Port 3003   │
└──────────────┘      └──────────────┘     └──────────────┘
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐      ┌──────────────┐     ┌──────────────┐
│   auth_db    │      │  student_db   │     │   fee_db     │
└──────────────┘      └──────────────┘     └──────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  MongoDB (27017) │
                    └──────────────────┘
```

## 🚀 Features

### 1. Authentication Service (Port 3001)
- ✅ User registration (Student, Faculty, Admin)
- ✅ Secure login with JWT tokens
- ✅ Password hashing with bcrypt
- ✅ Role-based access control
- ✅ User profile management
- ✅ Sample users pre-loaded

### 2. Student Management Service (Port 3002)
- ✅ Add new students
- ✅ Update student information
- ✅ View student profiles
- ✅ Search and filter students
- ✅ Track academic records (GPA, semester)
- ✅ Department and program management
- ✅ Sample student data included

### 3. Fee Processing Service (Port 3003)
- ✅ Create fee records
- ✅ Process payments
- ✅ Payment tracking (Credit Card, Bank Transfer, Cash, etc.)
- ✅ Fee status management (Pending, Paid, Partial, Overdue)
- ✅ Transaction ID generation
- ✅ Financial reports and statistics
- ✅ Sample fee records included

### 4. Main Website (Port 80)
- ✅ Professional landing page
- ✅ Responsive design
- ✅ Service integration
- ✅ Modern UI/UX
- ✅ Smooth animations

## 📋 Prerequisites

Before running this project, ensure you have:

- [Docker](https://www.docker.com/get-started) installed (v20.10 or higher)
- [Docker Compose](https://docs.docker.com/compose/install/) installed (v2.0 or higher)
- At least 4GB of free RAM
- Ports 80, 3001, 3002, 3003, and 27017 available

## 🔧 Installation & Setup

### Option 1: Using Docker Compose (Recommended)

1. **Clone or navigate to the project directory:**
   ```powershell
   cd "c:\Users\mkr20\OneDrive\Desktop\VSSLA PROJECAT"
   ```

2. **Build and start all services:**
   ```powershell
   docker-compose up --build
   ```

3. **Access the application:**
   - Main Website: http://localhost
   - Auth Service: http://localhost:3001
   - Student Service: http://localhost:3002
   - Fee Service: http://localhost:3003
   - MongoDB: localhost:27017

4. **Stop all services:**
   ```powershell
   docker-compose down
   ```

5. **Stop and remove all data:**
   ```powershell
   docker-compose down -v
   ```

### Option 2: Manual Setup (Development)

If you want to run services individually for development:

#### 1. Start MongoDB:
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

#### 2. Install dependencies for each service:

**Auth Service:**
```powershell
cd auth-service
npm install
npm start
```

**Student Service:**
```powershell
cd student-service
npm install
npm start
```

**Fee Service:**
```powershell
cd fee-service
npm install
npm start
```

#### 3. Serve the main website using any web server or open index.html directly.

## 🧪 Sample Credentials

The system comes with pre-loaded sample data for testing:

### Authentication Service
| Role    | Email                    | Password   | Student ID |
|---------|--------------------------|------------|------------|
| Admin   | admin@university.edu     | admin123   | ADMIN001   |
| Student | john.doe@student.edu     | student123 | STU2024001 |
| Student | jane.smith@student.edu   | student123 | STU2024002 |
| Faculty | faculty@university.edu   | faculty123 | FAC001     |

### Sample Students (5 records)
- John Doe - Computer Science
- Jane Smith - Business Administration
- Michael Johnson - Electrical Engineering
- Emily Davis - Psychology
- David Wilson - Data Science

### Sample Fee Records (7 records)
Various fee types including Tuition, Library, Lab fees with different statuses (Paid, Pending, Overdue, Partial)

## 📁 Project Structure

```
VSSLA PROJECAT/
├── auth-service/
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   └── auth.js
│   ├── public/
│   │   ├── index.html
│   │   └── signup.html
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env
├── student-service/
│   ├── models/
│   │   └── Student.js
│   ├── routes/
│   │   └── students.js
│   ├── public/
│   │   ├── index.html
│   │   ├── css/style.css
│   │   └── js/script.js
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env
├── fee-service/
│   ├── models/
│   │   └── Fee.js
│   ├── routes/
│   │   └── fees.js
│   ├── public/
│   │   ├── index.html
│   │   ├── css/style.css
│   │   └── js/script.js
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env
├── css/
│   └── style.css
├── js/
│   └── script.js
├── index.html
├── Dockerfile
├── nginx.conf
├── docker-compose.yml
└── README.md
```

## 🔌 API Documentation

### Authentication Service API (Port 3001)

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Verify Token
```http
POST /api/auth/verify
Authorization: Bearer <token>
```

#### Get All Users
```http
GET /api/auth/users
```

### Student Management API (Port 3002)

#### Get All Students
```http
GET /api/students?program=<program>&status=<status>&search=<term>
```

#### Get Student by ID
```http
GET /api/students/:id
```

#### Create Student
```http
POST /api/students
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@student.edu",
  "phone": "+1-555-0101",
  "dateOfBirth": "2002-05-15",
  "gender": "Male",
  "program": "Computer Science",
  "department": "Engineering",
  "semester": 6
}
```

#### Update Student
```http
PUT /api/students/:id
Content-Type: application/json
```

#### Delete Student
```http
DELETE /api/students/:id
```

#### Get Statistics
```http
GET /api/students/stats/overview
```

### Fee Processing API (Port 3003)

#### Get All Fees
```http
GET /api/fees?studentId=<id>&status=<status>&semester=<semester>
```

#### Get Fee by ID
```http
GET /api/fees/:id
```

#### Get Student Fees
```http
GET /api/fees/student/:studentId
```

#### Create Fee
```http
POST /api/fees
Content-Type: application/json

{
  "studentId": "STU2024001",
  "studentName": "John Doe",
  "semester": "Fall 2024",
  "feeType": "Tuition",
  "amount": 5000,
  "dueDate": "2024-12-31"
}
```

#### Process Payment
```http
POST /api/fees/:id/pay
Content-Type: application/json

{
  "amount": 5000,
  "paymentMethod": "Credit Card"
}
```

#### Get Statistics
```http
GET /api/fees/stats/overview
```

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcrypt.js** - Password hashing

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling
- **JavaScript** - Interactivity
- **Font Awesome** - Icons
- **Google Fonts** - Typography

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Web server for main site

## 🐳 Docker Configuration

Each service has its own Dockerfile and runs in an isolated container:

- **mongo**: MongoDB 7.0 with persistent volume
- **auth-service**: Node.js 18 Alpine
- **student-service**: Node.js 18 Alpine
- **fee-service**: Node.js 18 Alpine
- **website**: Nginx Alpine for static site

All services communicate through a Docker bridge network called `university-network`.

## 📊 Database Schema

### Auth Database - Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (student|faculty|admin),
  studentId: String (unique),
  isActive: Boolean,
  createdAt: Date,
  lastLogin: Date
}
```

### Student Database - Students Collection
```javascript
{
  studentId: String (unique),
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String,
  dateOfBirth: Date,
  gender: String,
  address: Object,
  program: String,
  department: String,
  semester: Number,
  enrollmentDate: Date,
  status: String,
  gpa: Number
}
```

### Fee Database - Fees Collection
```javascript
{
  studentId: String,
  studentName: String,
  semester: String,
  feeType: String,
  amount: Number,
  paidAmount: Number,
  dueDate: Date,
  status: String,
  paymentDate: Date,
  paymentMethod: String,
  transactionId: String
}
```

## 🚦 Health Checks

All services include health check endpoints:

- Auth Service: http://localhost:3001/health
- Student Service: http://localhost:3002/health
- Fee Service: http://localhost:3003/health

## 🔍 Troubleshooting

### Port Already in Use
If you get a port conflict error:
```powershell
# Find and kill the process using the port
netstat -ano | findstr :3001
taskkill /PID <process_id> /F
```

### Docker Issues
```powershell
# Restart Docker Desktop
# Or rebuild without cache
docker-compose build --no-cache
docker-compose up
```

### Database Connection Issues
```powershell
# Check if MongoDB is running
docker ps | findstr mongo

# View MongoDB logs
docker logs university_mongodb
```

### Service Not Starting
```powershell
# View service logs
docker-compose logs auth-service
docker-compose logs student-service
docker-compose logs fee-service
```

## 📈 Future Enhancements

- [ ] Add course management service
- [ ] Implement email notifications
- [ ] Add file upload for student documents
- [ ] Generate PDF reports
- [ ] Add real-time chat support
- [ ] Implement attendance tracking
- [ ] Add grade management
- [ ] Create mobile app
- [ ] Add analytics dashboard
- [ ] Implement backup system

## 👥 Contributing

This is a semester project, but suggestions are welcome! Feel free to fork and improve.

## 📝 License

This project is created for educational purposes as a semester project.

## 📞 Support

For issues or questions:
- Create an issue in the repository
- Contact: info@university.edu

## 🎯 Learning Outcomes

This project demonstrates:
- ✅ Microservices architecture
- ✅ RESTful API design
- ✅ Database design and modeling
- ✅ Docker containerization
- ✅ Frontend-backend integration
- ✅ Authentication and authorization
- ✅ CRUD operations
- ✅ Error handling
- ✅ API documentation

## 🌟 Acknowledgments

- MongoDB documentation
- Express.js guides
- Docker documentation
- Font Awesome for icons
- Unsplash for images

---

**Built with ❤️ for University Management**

*Last Updated: December 2024*
