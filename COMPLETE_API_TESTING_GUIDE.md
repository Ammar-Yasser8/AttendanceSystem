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
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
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

### 2.2 Get All Users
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
    "role": "Admin",
    ...
  }
]
```

### 2.3 Get User by ID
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
  "role": "Doctor",
  ...
}
```

---

## 📚 3. Course Management APIs

### 3.1 Get All Courses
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
    "instructorID": "DOC001"
  }
]
```

### 3.2 Get Course by ID
**Request**:
```http
GET /api/courses/CS101
```

**Expected Response** (200 OK):
```json
{
  "courseID": "CS101",
  "courseName": "Introduction to Programming",
  "instructorName": "Dr. Sara Mohamed"
}
```

### 3.3 Create Course (Admin Only)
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
  ...
}
```

### 3.4 Update Course (Admin Only)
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

### 3.5 Delete Course (Admin Only)
**Request**:
```http
DELETE /api/courses/CS999
Authorization: Bearer {admin_token}
```

### 3.6 Get Courses by Instructor
**Request**:
```http
GET /api/courses/instructor/DOC001
```

---

## 📝 4. Enrollment Management APIs

### 4.1 Enroll Student in Course
**Request**:
```http
POST /api/enrollments
Content-Type: application/json

{
  "studentID": "STU001",
  "courseID": "CS101"
}
```

**Expected Response** (200 OK):
```json
{
  "message": "Enrollment created successfully",
  "enrollmentId": 1
}
```

### 4.2 Get Student Enrollments
**Request**:
```http
GET /api/enrollments/student/STU001
```

**Expected Response** (200 OK):
```json
[
  {
    "enrollmentID": 1,
    "courseID": "CS101",
    "course": { ... },
    "enrollmentDate": "2025-12-10T..."
  }
]
```

### 4.3 Get Course Enrollments
**Request**:
```http
GET /api/enrollments/course/CS101
```

**Expected Response** (200 OK):
```json
[
  {
    "enrollmentID": 1,
    "studentID": "STU001",
    "student": { ... }
  }
]
```

### 4.4 Delete Enrollment
**Request**:
```http
DELETE /api/enrollments/{enrollmentId}
```

---

## 📅 5. Session Management APIs (Doctor/Admin Only)

### 5.1 Start Session
**Request**:
```http
POST /api/sessions/start/CS101
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
{
  "sessionID": "3fa85f64-...",
  "isActive": true
}
```

### 5.2 Get Active Session for Instructor
**Request**:
```http
GET /api/sessions/active
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
{
  "sessionID": "3fa85f64-...",
  "courseID": "CS101",
  "isActive": true
}
```
*Returns 204 No Content if no active session.*

### 5.3 Generate QR Token
**Request**:
```http
GET /api/sessions/{sessionID}/qr
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
{
  "qrToken": "eyJzaWQiOiIz..."
}
```
**Token Format**: `{base64_payload}.{base64_signature}` valid for 30s.

### 5.4 Get Session Attendance List
**Request**:
```http
GET /api/sessions/{sessionID}/attendance
Authorization: Bearer {doctor_token}
```

**Expected Response** (200 OK):
```json
[
  {
    "studentID": "STU001",
    "studentName": "Omar Ibrahim",
    "checkInTime": "2025-12-05T10:15:00",
    "validationMethod": "FIDO2_QR"
  }
]
```

### 5.5 End Session
**Request**:
```http
POST /api/sessions/{sessionID}/end
Authorization: Bearer {doctor_token}
```

---

## ✅ 6. Attendance APIs (Student Only)

### 6.1 Submit Attendance
**Request**:
```http
POST /api/attendance/submit
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "qrTokenPayload": "eyJzaWQiOiIz...",
  "qrTokenSignature": "hKp1x..."
}
```

**Expected Response** (200 OK):
```json
{
  "message": "Attendance recorded successfully"
}
```

### 6.2 Get Student Attendance History
**Request**:
```http
GET /api/attendance/student/{studentId}
```

**Expected Response** (200 OK):
```json
[
  {
    "attendanceId": 1,
    "sessionId": "...",
    "courseName": "Introduction to Programming",
    "checkInTime": "...",
    "sessionDate": "..."
  }
]
```

### 6.3 Get Student Attendance for Specific Course
**Request**:
```http
GET /api/attendance/student/{studentId}/course/{courseId}
```

---

## 📈 7. Statistics APIs

### 7.1 Get Admin Statistics
**Request**:
```http
GET /api/statistics/admin
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
{
  "totalUsers": 150,
  "totalCourses": 12,
  "activeSessions": 2,
  "totalAttendanceToday": 45
}
```

### 7.2 Get Professor Statistics
**Request**:
```http
GET /api/statistics/professor/{professorId}
```

**Expected Response** (200 OK):
```json
{
  "totalCourses": 3,
  "totalSessions": 24,
  "totalStudents": 85
}
```

### 7.3 Get Student Statistics
**Request**:
```http
GET /api/statistics/student/{studentId}
```

**Expected Response** (200 OK):
```json
{
  "coursesEnrolled": 4,
  "totalAttendance": 38,
  "attendanceRate": 95.5
}
```

---

## 🔐 8. Mock FIDO2 APIs (Testing Only)

These endpoints mock the FIDO2 flow for use in tools like Postman where real WebAuthn isn't available.

### 8.1 Register Mock Credential
**Request**:
```http
POST /api/mock-fido/register
Content-Type: application/json

{
  "userId": "STU001",
  "deviceName": "Mock Device"
}
```

**Expected Response** (200 OK):
```json
{
  "credentialId": "very_long_string...",
  "message": "Mock FIDO2 credential registered successfully. Use the CredentialId for login."
}
```

### 8.2 Login with Mock Credential
**Request**:
```http
POST /api/mock-fido/login
Content-Type: application/json

{
  "userId": "STU001",
  "credentialId": "very_long_string..."
}
```

**Expected Response** (200 OK):
```json
{
  "token": "eyJhbGci..."
}
```

---

## 🔑 9. Real FIDO2 APIs (Browser Integration)

These endpoints are used by the client application for real WebAuthn authentication.

- `POST /api/fido/makeCredentialOptions`: Start registration ceremony.
- `POST /api/fido/makeCredential`: Complete registration (sends attestation).
- `POST /api/fido/assertionOptions`: Start login ceremony.
- `POST /api/fido/makeAssertion`: Complete login (sends assertion).
- `GET /api/fido/registration-status/{userId}`: Check if user has registered a fingerprint.
