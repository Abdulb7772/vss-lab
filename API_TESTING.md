# API Testing Guide

This guide helps you test all API endpoints using PowerShell or any HTTP client.

## 🔧 Setup

Set the base URLs:
```powershell
$AUTH_URL = "http://localhost:3001/api/auth"
$STUDENT_URL = "http://localhost:3002/api/students"
$FEE_URL = "http://localhost:3003/api/fees"
```

## 1️⃣ Authentication Service Tests

### Test 1: Register New User
```powershell
$body = @{
    name = "Test User"
    email = "test@university.edu"
    password = "test123"
    role = "student"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$AUTH_URL/register" -Method POST -Body $body -ContentType "application/json"
```

### Test 2: Login
```powershell
$body = @{
    email = "admin@university.edu"
    password = "admin123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$AUTH_URL/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.token
Write-Host "Token: $token"
```

### Test 3: Get All Users
```powershell
Invoke-RestMethod -Uri "$AUTH_URL/users" -Method GET
```

### Test 4: Verify Token
```powershell
$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "$AUTH_URL/verify" -Method POST -Headers $headers
```

## 2️⃣ Student Service Tests

### Test 1: Get All Students
```powershell
Invoke-RestMethod -Uri $STUDENT_URL -Method GET
```

### Test 2: Search Students
```powershell
Invoke-RestMethod -Uri "$STUDENT_URL?search=john" -Method GET
```

### Test 3: Filter by Program
```powershell
Invoke-RestMethod -Uri "$STUDENT_URL?program=Computer Science" -Method GET
```

### Test 4: Create New Student
```powershell
$body = @{
    firstName = "Alice"
    lastName = "Johnson"
    email = "alice.johnson@student.edu"
    phone = "+1-555-0199"
    dateOfBirth = "2003-04-12"
    gender = "Female"
    program = "Mathematics"
    department = "Sciences"
    semester = 4
    address = @{
        street = "456 Oak Street"
        city = "Boston"
        state = "MA"
        zipCode = "02101"
        country = "USA"
    }
} | ConvertTo-Json

$newStudent = Invoke-RestMethod -Uri $STUDENT_URL -Method POST -Body $body -ContentType "application/json"
$studentId = $newStudent.student._id
Write-Host "Created Student ID: $studentId"
```

### Test 5: Get Student by ID
```powershell
Invoke-RestMethod -Uri "$STUDENT_URL/$studentId" -Method GET
```

### Test 6: Update Student
```powershell
$body = @{
    semester = 5
    gpa = 3.75
} | ConvertTo-Json

Invoke-RestMethod -Uri "$STUDENT_URL/$studentId" -Method PUT -Body $body -ContentType "application/json"
```

### Test 7: Get Statistics
```powershell
Invoke-RestMethod -Uri "$STUDENT_URL/stats/overview" -Method GET
```

### Test 8: Delete Student
```powershell
Invoke-RestMethod -Uri "$STUDENT_URL/$studentId" -Method DELETE
```

## 3️⃣ Fee Service Tests

### Test 1: Get All Fees
```powershell
Invoke-RestMethod -Uri $FEE_URL -Method GET
```

### Test 2: Filter by Status
```powershell
Invoke-RestMethod -Uri "$FEE_URL?status=pending" -Method GET
```

### Test 3: Get Student Fees
```powershell
Invoke-RestMethod -Uri "$FEE_URL/student/STU2024001" -Method GET
```

### Test 4: Create New Fee
```powershell
$body = @{
    studentId = "STU2024001"
    studentName = "John Doe"
    semester = "Spring 2025"
    feeType = "Lab"
    amount = 500
    dueDate = "2025-03-31"
    description = "Computer Lab Fee"
} | ConvertTo-Json

$newFee = Invoke-RestMethod -Uri $FEE_URL -Method POST -Body $body -ContentType "application/json"
$feeId = $newFee.fee._id
Write-Host "Created Fee ID: $feeId"
```

### Test 5: Get Fee by ID
```powershell
Invoke-RestMethod -Uri "$FEE_URL/$feeId" -Method GET
```

### Test 6: Process Payment
```powershell
$body = @{
    amount = 500
    paymentMethod = "Credit Card"
} | ConvertTo-Json

$payment = Invoke-RestMethod -Uri "$FEE_URL/$feeId/pay" -Method POST -Body $body -ContentType "application/json"
Write-Host "Transaction ID: $($payment.transactionId)"
```

### Test 7: Update Fee
```powershell
$body = @{
    amount = 550
    description = "Updated Lab Fee"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$FEE_URL/$feeId" -Method PUT -Body $body -ContentType "application/json"
```

### Test 8: Get Statistics
```powershell
Invoke-RestMethod -Uri "$FEE_URL/stats/overview" -Method GET
```

### Test 9: Delete Fee
```powershell
Invoke-RestMethod -Uri "$FEE_URL/$feeId" -Method DELETE
```

## 🧪 Complete Test Script

Save this as `test-api.ps1` and run it:

```powershell
# Test All APIs

Write-Host "=== Testing Authentication Service ===" -ForegroundColor Green

# Login
$loginBody = @{
    email = "admin@university.edu"
    password = "admin123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
Write-Host "✓ Login successful - Token received" -ForegroundColor Green

Write-Host "`n=== Testing Student Service ===" -ForegroundColor Green

# Get all students
$students = Invoke-RestMethod -Uri "http://localhost:3002/api/students" -Method GET
Write-Host "✓ Found $($students.count) students" -ForegroundColor Green

# Get statistics
$studentStats = Invoke-RestMethod -Uri "http://localhost:3002/api/students/stats/overview" -Method GET
Write-Host "✓ Statistics - Total: $($studentStats.stats.total), Active: $($studentStats.stats.active)" -ForegroundColor Green

Write-Host "`n=== Testing Fee Service ===" -ForegroundColor Green

# Get all fees
$fees = Invoke-RestMethod -Uri "http://localhost:3003/api/fees" -Method GET
Write-Host "✓ Found $($fees.count) fee records" -ForegroundColor Green

# Get statistics
$feeStats = Invoke-RestMethod -Uri "http://localhost:3003/api/fees/stats/overview" -Method GET
Write-Host "✓ Fee Statistics - Total: $$($feeStats.stats.totalAmount), Paid: $$($feeStats.stats.totalPaid)" -ForegroundColor Green

Write-Host "`n=== All Tests Completed ===" -ForegroundColor Cyan
```

## 📝 Using Postman or Insomnia

1. Import the base URLs as environment variables
2. Create a collection for each service
3. Add the requests with proper methods and bodies
4. Test the complete flow

## 🔍 Health Check Tests

Check if all services are running:

```powershell
Invoke-RestMethod -Uri "http://localhost:3001/health" -Method GET
Invoke-RestMethod -Uri "http://localhost:3002/health" -Method GET
Invoke-RestMethod -Uri "http://localhost:3003/health" -Method GET
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Service Name",
  "timestamp": "2024-12-10T..."
}
```

## 🎯 Best Practices

1. Always test health endpoints first
2. Login and save the token for protected routes
3. Create test data before testing updates/deletes
4. Check response status codes
5. Validate response structure
6. Test error scenarios (invalid data, missing fields)

## 📊 Response Codes

- `200` - Success (GET, PUT)
- `201` - Created (POST)
- `400` - Bad Request (Validation error)
- `401` - Unauthorized (Invalid token)
- `404` - Not Found
- `500` - Server Error

---

**Happy Testing! 🚀**
