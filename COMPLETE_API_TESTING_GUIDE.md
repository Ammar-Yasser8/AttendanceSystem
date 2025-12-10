# Complete API Testing Guide

## 🚀 Quick Start

**Base URL**: `https://localhost:5001`

**Start the app**:
```bash
dotnet run
```

**Swagger UI**: https://localhost:5001/swagger

---

## 📊 Seeded Test Data

The database is auto-seeded on startup with:

### Users
| User ID | Email | Password | Role |
|---------|-------|----------|------|
| ADM001 | admin@university.edu | Admin@123 | Admin |
| DOC001 | sara.mohamed@university.edu | Doctor@123 | Doctor |
| DOC002 | khaled.ali@university.edu | Doctor@123 | Doctor |
| STU001-STU005 | (various) | (FIDO2 only) | Student |

### Courses
- **CS101** - Introduction to Programming (DOC001)
- **CS202** - Data Structures and Algorithms (DOC001)
- **CS303** - Database Management Systems (DOC002)
- **CS404** - Web Development (DOC002)

---

## 🔐 1. Authentication APIs

### 1.1 Traditional Login

#### ✅ Correct Case
**Request**:
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@university.edu",
  "password": "Admin@123"
}
```

**Expected Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJBRE0wMDEiLCJlbWFpbCI6ImFkbWluQHVuaXZlcnNpdHkuZWR1Iiwicm9sZSI6IkFkbWluIiwianRpIjoiNjE0ZTJhNGItYjM3Yi00ZTBhLThhZTAtOGI5YzVmNmU3ZTZhIiwiZXhwIjoxNzMzNDQ4MDAwfQ.vK8pL3qR9tY2uJ5xN1mZ7wE0bC4hD6fG8aS3vR0qW5e"
}
```

#### ❌ Wrong Password
**Request**:
```json
{
  "email": "admin@university.edu",
  "password": "WrongPassword"
}
```

**Expected Response** (401 Unauthorized):
```json
{
  "error": "Invalid email or password"
}
```

#### ❌ Non-existent User
**Request**:
```json
{
  "email": "nobody@university.edu",
  "password": "anything"
}
```

**Expected Response** (401 Unauthorized):
```json
{
  "error": "Invalid email or password"
}
```

#### ❌ Missing Fields
**Request**:
```json
{
  "email": "admin@university.edu"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "type": "https://tools.ietf.org/html/rfc7231#section-6.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Password": ["The Password field is required."]
  }
}
```

---

## 👤 2. User Management APIs (Admin Only)

### 2.1 Register New User

#### ✅ Register Doctor
**Request**:
```http
POST /api/users/register
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "userID": "DOC999",
  "firstName": "Test",
  "lastName": "Doctor",
  "email": "test.doctor@university.edu",
  "role": "Doctor",
  "password": "Doctor@999"
}
```

**Expected Response** (200 OK):
```json
{
  "message": "User registered successfully",
  "userId": "DOC999",
  "email": "test.doctor@university.edu",
  "role": "Doctor",
  "note": "User can login with email and password"
}
```

#### ✅ Register Student
**Request**:
```json
{
  "userID": "STU999",
  "firstName": "Test",
  "lastName": "Student",
  "email": "test.student@university.edu",
  "role": "Student"
}
```

**Expected Response** (200 OK):
```json
{
  "message": "User registered successfully",
  "userId": "STU999",
  "email": "test.student@university.edu",
  "role": "Student",
  "note": "Student must register FIDO2 credential to login"
}
```

#### ❌ Duplicate User ID
**Request**: Same userID as above

**Expected Response** (400 Bad Request):
```json
{
  "error": "User ID already exists"
}
```

#### ❌ Missing Password for Doctor
**Request**:
```json
{
  "userID": "DOC888",
  "firstName": "Test",
  "lastName": "Doctor",
  "email": "test@university.edu",
  "role": "Doctor"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Password is required for Doctor and Admin roles"
}
```

#### ❌ Invalid Role
**Request**:
```json
{
  "userID": "USR001",
  "firstName": "Test",
  "lastName": "User",
  "email": "test@university.edu",
  "role": "InvalidRole",
  "password": "Test@123"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Invalid role. Must be Student, Doctor, or Admin"
}
```

#### ❌ No Authorization
**Request**: POST /api/users/register (without Authorization header)

**Expected Response** (401 Unauthorized)

#### ❌ Wrong Role (Doctor trying to register)
**Request**: With Doctor token instead of Admin

**Expected Response** (403 Forbidden)

### 2.2 Get All Users

#### ✅ Correct Case
**Request**:
```http
GET /api/users
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
[
  {
    "userID": "ADM001",
    "firstName": "Ahmed",
    "lastName": "Hassan",
    "email": "admin@university.edu",
    "role": "Admin",
    "isActive": true,
    "hasPassword": true
  },
  {
    "userID": "STU001",
    "firstName": "Omar",
    "lastName": "Ibrahim",
    "email": "omar.ibrahim@student.edu",
    "role": "Student",
    "isActive": true,
    "hasPassword": false
  }
]
```

### 2.3 Get User by ID

#### ✅ Correct Case
**Request**:
```http
GET /api/users/DOC001
Authorization: Bearer {any_token}
```

**Expected Response** (200 OK):
```json
{
  "userID": "DOC001",
  "firstName": "Dr. Sara",
  "lastName": "Mohamed",
  "email": "sara.mohamed@university.edu",
  "role": "Doctor",
  "isActive": true
}
```

#### ❌ User Not Found
**Request**: GET /api/users/INVALID999

**Expected Response** (404 Not Found):
```json
{
  "error": "User not found"
}
```

---

## 📚 3. Course Management APIs

### 3.1 Get All Courses

#### ✅ Correct Case (No Auth Required)
**Request**:
```http
GET /api/courses
```

**Expected Response** (200 OK):
```json
[
  {
    "courseID": "CS101",
    "courseName": "Introduction to Programming",
    "description": "Fundamentals of programming using C#",
    "instructorID": "DOC001",
    "instructorName": "Dr. Sara Mohamed"
  },
  {
    "courseID": "CS202",
    "courseName": "Data Structures and Algorithms",
    "description": "Advanced data structures and algorithm design",
    "instructorID": "DOC001",
    "instructorName": "Dr. Sara Mohamed"
  }
]
```

### 3.2 Get Course by ID

#### ✅ Correct Case
**Request**:
```http
GET /api/courses/CS101
```

**Expected Response** (200 OK):
```json
{
  "courseID": "CS101",
  "courseName": "Introduction to Programming",
  "description": "Fundamentals of programming using C#",
  "instructorID": "DOC001",
  "instructorName": "Dr. Sara Mohamed",
  "instructorEmail": "sara.mohamed@university.edu"
}
```

#### ❌ Course Not Found
**Request**: GET /api/courses/INVALID999

**Expected Response** (404 Not Found):
```json
{
  "error": "Course not found"
}
```

### 3.3 Create Course (Admin Only)

#### ✅ Correct Case
**Request**:
```http
POST /api/courses
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "courseID": "CS999",
  "courseName": "Test Course",
  "description": "This is a test course",
  "instructorID": "DOC001"
}
```

**Expected Response** (201 Created):
```json
{
  "courseID": "CS999",
  "courseName": "Test Course",
  "description": "This is a test course",
  "instructorID": "DOC001"
}
```

#### ❌ Duplicate Course ID
**Request**: Same courseID as above

**Expected Response** (400 Bad Request):
```json
{
  "error": "Course ID already exists"
}
```

#### ❌ Invalid Instructor
**Request**:
```json
{
  "courseID": "CS888",
  "courseName": "Test",
  "description": "Test",
  "instructorID": "INVALID999"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Instructor not found"
}
```

#### ❌ Student trying to create course
**Request**: With Student token

**Expected Response** (403 Forbidden)

### 3.4 Update Course (Admin Only)

#### ✅ Correct Case
**Request**:
```http
PUT /api/courses/CS999
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "courseName": "Updated Course Name",
  "description": "Updated description"
}
```

**Expected Response** (200 OK):
```json
{
  "courseID": "CS999",
  "courseName": "Updated Course Name",
  "description": "Updated description",
  "instructorID": "DOC001"
}
```

### 3.5 Delete Course (Admin Only)

#### ✅ Correct Case
**Request**:
```http
DELETE /api/courses/CS999
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
{
  "message": "Course deleted successfully"
}
```

### 3.6 Get Courses by Instructor

#### ✅ Correct Case
**Request**:
```http
GET /api/courses/instructor/DOC001
```

**Expected Response** (200 OK):
```json
[
  {
    "courseID": "CS101",
    "courseName": "Introduction to Programming",
    "description": "...",
    "instructorID": "DOC001"
  }
]
```

---

## 📅 4. Session Management APIs (Doctor/Admin Only)

### 4.1 Start Session

#### ✅ Correct Case
**Request**:
```http
POST /api/sessions/start/CS101
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
{
  "sessionID": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "courseID": "CS101",
  "sessionDate": "2025-12-05T00:00:00Z",
  "startTime": "10:00:00",
  "endTime": "12:00:00",
  "isActive": true,
  "createdAt": "2025-12-05T01:15:00Z"
}
```

#### ❌ Student trying to start session
**Request**: With Student token

**Expected Response** (403 Forbidden)

#### ❌ No Authorization
**Request**: Without Authorization header

**Expected Response** (401 Unauthorized)

### 4.2 Generate QR Token

#### ✅ Correct Case
**Request**:
```http
GET /api/sessions/3fa85f64-5717-4562-b3fc-2c963f66afa6/qr
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
{
  "qrToken": "eyJzaWQiOiIzZmE4NWY2NC01NzE3LTQ1NjItYjNmYy0yYzk2M2Y2NmFmYTYiLCJ0cyI6MTczMzM2MTMwMH0=.hKp1xN8F7YqWzJk3mPLvN9Q2sR4tU6vW8xY0zA=="
}
```

**Token Format**: `{base64_payload}.{base64_signature}`
- Payload contains: sessionId, timestamp
- Valid for 30 seconds

### 4.3 End Session

#### ✅ Correct Case
**Request**:
```http
POST /api/sessions/3fa85f64-5717-4562-b3fc-2c963f66afa6/end
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
{
  "message": "Session ended"
}
```

---

## ✅ 5. Attendance APIs (Student Only)

### 5.1 Submit Attendance

#### ✅ Correct Case
**Request**:
```http
POST /api/attendance/submit
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "qrTokenPayload": "eyJzaWQiOiIzZmE4NWY2NC01NzE3LTQ1NjItYjNmYy0yYzk2M2Y2NmFmYTYiLCJ0cyI6MTczMzM2MTMwMH0=",
  "qrTokenSignature": "hKp1xN8F7YqWzJk3mPLvN9Q2sR4tU6vW8xY0zA=="
}
```

**Expected Response** (200 OK):
```json
{
  "message": "Attendance recorded successfully"
}
```

#### ❌ Expired QR Token (>30 seconds)
**Request**: Same as above, but QR generated >30 seconds ago

**Expected Response** (400 Bad Request):
```json
{
  "error": "QR Token Expired"
}
```

#### ❌ Invalid Signature
**Request**:
```json
{
  "qrTokenPayload": "eyJzaWQiOiIzZmE4NWY2NC01NzE3LTQ1NjItYjNmYy0yYzk2M2Y2NmFmYTYiLCJ0cyI6MTczMzM2MTMwMH0=",
  "qrTokenSignature": "INVALID_SIGNATURE"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Invalid QR Token Signature"
}
```

#### ❌ Inactive Session
**Request**: QR token for an ended session

**Expected Response** (400 Bad Request):
```json
{
  "error": "Session is not active"
}
```

#### ❌ Duplicate Attendance
**Request**: Same student submitting twice for same session

**Expected Response** (400 Bad Request):
```json
{
  "error": "Attendance already recorded"
}
```

#### ❌ Doctor trying to submit attendance
**Request**: With Doctor token

**Expected Response** (403 Forbidden)

---

## 🔐 6. Mock FIDO2 APIs (Testing Only)

### 6.1 Get FIDO2 Info

#### ✅ Correct Case
**Request**:
```http
GET /api/mock-fido/info
```

**Expected Response** (200 OK):
```json
{
  "message": "Mock FIDO2 Testing Endpoints",
  "description": "These endpoints simulate FIDO2/WebAuthn without requiring real biometric devices",
  "endpoints": {...},
  "note": "This is for DEVELOPMENT/TESTING only..."
}
```

### 6.2 Register Mock FIDO2 Credential

#### ✅ Correct Case
**Request**:
```http
POST /api/mock-fido/register
Content-Type: application/json

{
  "userId": "STU001",
  "deviceName": "Mock iPhone 12"
}
```

**Expected Response** (200 OK):
```json
{
  "userId": "STU001",
  "credentialId": "rK8vN2pQ5tY7uJ9xL4mZ1wE3bC6hD8fG0aS5vR2qW7eT4nM3jK1iH9gF8dA6cB5==",
  "deviceName": "Mock iPhone 12",
  "message": "Mock FIDO2 credential registered successfully. Use the CredentialId for login."
}
```

**Save the credentialId for login!**

#### ❌ Invalid User
**Request**:
```json
{
  "userId": "INVALID999",
  "deviceName": "Device"
}
```

**Expected Response** (404 Not Found):
```json
{
  "error": "User INVALID999 not found"
}
```

### 6.3 Login with Mock FIDO2

#### ✅ Correct Case
**Request**:
```http
POST /api/mock-fido/login
Content-Type: application/json

{
  "userId": "STU001",
  "credentialId": "rK8vN2pQ5tY7uJ9xL4mZ1wE3bC6hD8fG0aS5vR2qW7eT4nM3jK1iH9gF8dA6cB5=="
}
```

**Expected Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJTVFUwMDEi..."
}
```

#### ❌ Wrong Credential
**Request**:
```json
{
  "userId": "STU001",
  "credentialId": "WRONG_CREDENTIAL"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Credential not found. Please register first."
}
```

#### ❌ Credential Belongs to Another User
**Request**:
```json
{
  "userId": "STU002",
  "credentialId": "{STU001's_credential}"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Credential does not belong to this user"
}
```

---

## 🎯 Complete Test Scenarios

### Scenario 1: Doctor Workflow
```bash
# 1. Login
POST /api/auth/login
Body: {"email":"sara.mohamed@university.edu","password":"Doctor@123"}
→ Save token

# 2. Start session
POST /api/sessions/start/CS101
Headers: Authorization: Bearer {token}
→ Save sessionID

# 3. Generate QR
GET /api/sessions/{sessionID}/qr
Headers: Authorization: Bearer {token}
→ Display to students

# 4. End session
POST /api/sessions/{sessionID}/end
Headers: Authorization: Bearer {token}
```

### Scenario 2: Student Workflow
```bash
# 1. Register FIDO2
POST /api/mock-fido/register
Body: {"userId":"STU001","deviceName":"iPhone"}
→ Save credentialId

# 2. Login
POST /api/mock-fido/login
Body: {"userId":"STU001","credentialId":"..."}
→ Save token

# 3. Submit attendance
POST /api/attendance/submit
Headers: Authorization: Bearer {token}
Body: {"qrTokenPayload":"...","qrTokenSignature":"..."}
```

### Scenario 3: Admin Workflow
```bash
# 1. Login
POST /api/auth/login
Body: {"email":"admin@university.edu","password":"Admin@123"}
→ Save token

# 2. Register new doctor
POST /api/users/register
Headers: Authorization: Bearer {token}
Body: {"userID":"DOC999",...,"password":"..."}

# 3. Create course
POST /api/courses
Headers: Authorization: Bearer {token}
Body: {"courseID":"CS999",...}

# 4. View all users
GET /api/users
Headers: Authorization: Bearer {token}
```

---

## 🔧 Using Swagger UI

1. Open: https://localhost:5001/swagger
2. Click **"Authorize"** button (top right)
3. Enter: `Bearer {your_token}`
4. Click **"Authorize"**, then **"Close"**
5. Now all requests include your token!

---

## 📝 Common HTTP Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Successful GET/PUT/DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Invalid input, validation error |
| 401 | Unauthorized | No token or invalid token |
| 403 | Forbidden | Valid token but wrong role |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Something went wrong server-side |

---

## 🎉 Quick Test Commands

### Test Admin Login
```bash
curl -X POST https://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@university.edu","password":"Admin@123"}'
```

### Test Get Courses
```bash
curl https://localhost:5001/api/courses
```

### Test Create Course (replace TOKEN)
```bash
curl -X POST https://localhost:5001/api/courses \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"courseID":"CS999","courseName":"Test","description":"Test","instructorID":"DOC001"}'
```

---

**End of Testing Guide** 🚀
