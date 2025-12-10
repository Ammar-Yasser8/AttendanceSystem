# 🚀 Secure Attendance System - Build & Run Guide

## ✅ Build Verification Results

### Backend API
```
✓ Build Status: SUCCESS
✓ Project: SecureAttendance.API (net8.0)
✓ Build Time: 3.3s
✓ Output: bin\Debug\net8.0\SecureAttendance.API.dll
```

### Frontend Client
```
✓ Build Status: SUCCESS
✓ Modules Transformed: 2,707
✓ Build Time: 13.53s
✓ Output Files:
  - dist/index.html (0.47 kB)
  - dist/assets/index-DAoRSRTS.css (31.34 kB)
  - dist/assets/index-B3y5eqsp.js (1,189.27 kB)
```

---

## 📋 Prerequisites

- ✅ .NET 8.0 SDK
- ✅ Node.js (with npm)
- ⚠️ **SQL Server** (LocalDB or full instance)
- ⚠️ **Database Migration** (REQUIRED before first run)

---

## 🗄️ Database Setup (CRITICAL - DO THIS FIRST!)

### Option 1: Automated Setup (Recommended)

**PowerShell:**
```powershell
cd f:/Attendance_System/SecureAttendance.API/Migrations
./setup_database.ps1
```

**Command Prompt:**
```cmd
cd f:\Attendance_System\SecureAttendance.API\Migrations
setup_database.bat
```

### Option 2: Manual Setup

1. **Open SQL Server Management Studio (SSMS)**

2. **Connect to your SQL Server instance:**
   - Server: `.` or `localhost` or `(LocalDB)\MSSQLLocalDB`
   - Authentication: Windows Authentication

3. **Create database (if it doesn't exist):**
   ```sql
   CREATE DATABASE SecureAttendanceDB;
   ```

4. **Execute the migration script:**
   - Open: `f:\Attendance_System\SecureAttendance.API\Migrations\manual_migration_enrollments.sql`
   - Select database: `SecureAttendanceDB`
   - Click Execute (F5)

5. **Verify migration:**
   ```sql
   -- Check for new column
   SELECT COLUMN_NAME 
   FROM INFORMATION_SCHEMA.COLUMNS 
   WHERE TABLE_NAME = 'Users' 
   AND COLUMN_NAME = 'HasFingerprintRegistered';
   
   -- Check for new table
   SELECT * FROM INFORMATION_SCHEMA.TABLES 
   WHERE TABLE_NAME = 'CourseEnrollments';
   ```

---

## 🏃 Running the Application

### 1. Start Backend API

```bash
cd f:/Attendance_System/SecureAttendance.API
dotnet run
```

**Expected Output:**
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: https://localhost:5001
```

**Access Points:**
- API Base URL: `http://localhost:5000`
- Swagger UI: `http://localhost:5000/swagger`
- HTTPS: `https://localhost:5001`

### 2. Start Frontend Client (New Terminal)

```bash
cd f:/Attendance_System/SecureAttendance.Client
npm run dev
```

**Expected Output:**
```
  VITE v7.2.7  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**Access Point:**
- Frontend URL: `http://localhost:5173`

---

## 🧪 Testing the New Features

### 1. Test One-Time Biometric Registration

1. Navigate to: `http://localhost:5173/student/login`
2. Register a student with mock fingerprint
3. Try to register again ➜ Should show error: *"User already has a fingerprint registered"*
4. Verify in database:
   ```sql
   SELECT UserID, Email, HasFingerprintRegistered 
   FROM Users 
   WHERE HasFingerprintRegistered = 1;
   ```

### 2. Test Student Dashboard

1. Login as a student
2. **Scan QR Tab**: Test QR code scanning
3. **My Attendance Tab**: 
   - View attendance history
   - Filter by course
   - Check formatted dates and times
4. **Statistics Tab**:
   - View attendance percentage
   - See pie chart visualization
   - Check performance insights

### 3. Test Attendance History API

**Backend Test (Swagger):**
1. Go to: `http://localhost:5000/swagger`
2. Navigate to: `GET /api/attendance/student/{studentId}`
3. Execute with a student ID
4. Verify response includes course details

**Frontend Test:**
1. Check "My Attendance" tab shows records
2. Test course filtering dropdown
3. Verify all columns display correctly

### 4. Test Statistics Dashboard

**Student Statistics:**
- Navigate to Statistics tab in Student Dashboard
- Verify displays:
  - Attendance percentage
  - Courses enrolled
  - Sessions attended
  - Current streak
  - Pie chart

**API Endpoints to Test:**
```
GET /api/statistics/student/{studentId}
GET /api/statistics/professor/{professorId}
GET /api/statistics/admin
```

---

## 🔍 Troubleshooting

### Database Connection Issues

**Error:** "Cannot open database requested by the login"

**Solution:**
```sql
-- Verify database exists
SELECT name FROM sys.databases WHERE name = 'SecureAttendanceDB';

-- If missing, create it
CREATE DATABASE SecureAttendanceDB;
```

**Error:** "Login failed for user"

**Solution:** Check `appsettings.json` connection string:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=SecureAttendanceDB;Trusted_Connection=True;TrustServerCertificate=True"
  }
}
```

### Migration Not Applied

**Symptom:** "Invalid column name 'HasFingerprintRegistered'"

**Solution:** Run the migration script again:
```powershell
cd f:/Attendance_System/SecureAttendance.API/Migrations
./setup_database.ps1
```

### Frontend Build Errors

**Error:** "Module not found"

**Solution:**
```bash
cd f:/Attendance_System/SecureAttendance.Client
npm install
npm run build
```

### CORS Errors

**Symptom:** "Access to fetch blocked by CORS policy"

**Solution:** Ensure backend is running and `AllowReactApp` CORS policy includes `http://localhost:5173`

---

## 📊 Database Schema Changes

### New Column: Users.HasFingerprintRegistered
```sql
ALTER TABLE Users 
ADD HasFingerprintRegistered BIT NOT NULL DEFAULT 0;
```

**Purpose:** Prevents duplicate biometric registrations

### New Table: CourseEnrollments
```sql
CREATE TABLE CourseEnrollments (
    EnrollmentID INT PRIMARY KEY IDENTITY(1,1),
    StudentID NVARCHAR(50) NOT NULL,
    CourseID NVARCHAR(50) NOT NULL,
    EnrollmentDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    FOREIGN KEY (StudentID) REFERENCES Users(UserID),
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);
```

**Purpose:** Tracks student course enrollments for statistics

---

## 📁 Project Structure

```
SecureAttendance/
├── SecureAttendance.API/         ✅ Backend (Build: SUCCESS)
│   ├── Controllers/
│   │   ├── FidoController.cs           (Updated)
│   │   ├── AttendanceController.cs     (Updated)
│   │   ├── StatisticsController.cs     (NEW)
│   │   └── EnrollmentController.cs     (NEW)
│   ├── Services/
│   │   ├── StatisticsService.cs        (NEW)
│   │   └── IStatisticsService.cs       (NEW)
│   ├── Data/
│   │   ├── CourseEnrollmentRepository.cs (NEW)
│   │   └── ICourseEnrollmentRepository.cs (NEW)
│   └── Migrations/
│       ├── manual_migration_enrollments.sql
│       ├── setup_database.bat          (NEW)
│       └── setup_database.ps1          (NEW)
│
└── SecureAttendance.Client/      ✅ Frontend (Build: SUCCESS)
    ├── src/
    │   ├── components/
    │   │   ├── AttendanceHistory.tsx     (NEW)
    │   │   ├── StudentStatistics.tsx     (NEW)
    │   │   ├── ProfessorStatistics.tsx   (NEW)
    │   │   └── AdminStatistics.tsx       (NEW)
    │   ├── services/
    │   │   ├── statisticsService.ts      (NEW)
    │   │   ├── enrollmentService.ts      (NEW)
    │   │   └── attendanceService.ts      (NEW)
    │   └── pages/
    │       └── StudentDashboard.tsx      (Updated - Tabs)
    └── dist/                     (Production build ready)
```

---

## ✅ Verification Checklist

- [x] Backend builds successfully
- [x] Frontend builds successfully
- [ ] Database migration executed
- [ ] Both servers running
- [ ] Can access Swagger UI
- [ ] Can access frontend
- [ ] One-time registration tested
- [ ] Attendance history displays
- [ ] Statistics dashboard works

---

## 🎯 Next Steps

1. ✅ Builds verified - No compilation errors
2. ⚠️ **Execute database migration** (if not done)
3. 🚀 Run both servers
4. 🧪 Test all new features
5. 📱 Test on different browsers/devices

---

## 📞 Support

If you encounter issues:
1. Check Swagger UI for API errors
2. Check browser console for frontend errors  
3. Verify database connection
4. Review server logs

**All systems are built and ready to run!**
