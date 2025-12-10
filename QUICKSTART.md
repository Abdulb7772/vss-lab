# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Ensure Docker is Running
Make sure Docker Desktop is installed and running on your system.

### Step 2: Start the Application
Open PowerShell in the project directory and run:
```powershell
docker-compose up --build
```

Wait for all services to start (approximately 2-3 minutes on first run).

### Step 3: Access the Application
Open your browser and navigate to:
- **Main Website**: http://localhost
- **Auth Service**: http://localhost:3001
- **Student Management**: http://localhost:3002
- **Fee Processing**: http://localhost:3003

## 🔑 Test Login

Use these credentials to test the system:

**Admin Account:**
- Email: `admin@university.edu`
- Password: `admin123`

**Student Account:**
- Email: `john.doe@student.edu`
- Password: `student123`

## 🛑 Stopping the Application

To stop all services:
```powershell
docker-compose down
```

To stop and remove all data:
```powershell
docker-compose down -v
```

## 📱 Usage Flow

1. **Login** - Go to main website, click "Login" and use test credentials
2. **Access Services** - Click on any service card to access that microservice
3. **Student Management** - Add, edit, view, and manage student records
4. **Fee Processing** - Create fees, process payments, view financial reports
5. **Authentication** - Manage user accounts and roles

## 🎯 Key Features to Test

### Student Service
- ✅ Add a new student
- ✅ Search for students
- ✅ Filter by program/status
- ✅ View student details
- ✅ Update student information

### Fee Service
- ✅ Create new fee
- ✅ Process payment
- ✅ View payment history
- ✅ Check overdue fees
- ✅ Download receipt (transaction ID)

### Auth Service
- ✅ Register new user
- ✅ Login with different roles
- ✅ View all users
- ✅ Role-based access

## 📊 Sample Data

The system comes pre-loaded with:
- 4 users (Admin, Students, Faculty)
- 5 student records
- 7 fee records with various statuses

## 🔧 Common Commands

### View running containers:
```powershell
docker ps
```

### View service logs:
```powershell
docker-compose logs -f auth-service
docker-compose logs -f student-service
docker-compose logs -f fee-service
```

### Restart a specific service:
```powershell
docker-compose restart auth-service
```

### Rebuild a specific service:
```powershell
docker-compose up -d --build auth-service
```

## 💡 Tips

- The first build takes longer as it downloads all dependencies
- All data is stored in Docker volumes and persists between restarts
- Use `docker-compose down -v` only if you want to reset all data
- Each service runs independently - you can restart one without affecting others

## 🆘 Need Help?

Check the main README.md for:
- Detailed API documentation
- Architecture diagrams
- Troubleshooting guide
- Full feature list

---

**Happy Testing! 🎓**
