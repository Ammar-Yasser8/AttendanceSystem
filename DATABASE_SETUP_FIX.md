# Quick Fix - Database Setup

## Issue
EF Core migrations are failing due to a constraint error with byte array indexing.

## ✅ Quick Solution

### Option 1: Use Code-First with EnsureCreated (Fastest)

**1. Temporarily modify `Program.cs`** - Add this BEFORE the seeder call:

```csharp
// Add this line BEFORE DbSeeder.SeedData
context.Database.EnsureCreated();
DbSeeder.SeedData(context);
```

**2. Stop running app (Ctrl+C) and run:**
```bash
dotnet run
```

This will create the database using Code-First approach instead of migrations.

---


### Option 2: Manual Table Creation

**1. Open SQL Server Management Studio** or any SQL client

**2. Connect to your server:** `.` (or `localhost`)

**3. Create database:**
```sql
CREATE DATABASE AttendanceSecuredDB;
GO
USE AttendanceSecuredDB;
GO
```

**4. Run this script to create all tables:**

```sql
-- Users table
CREATE TABLE Users (
    UserID NVARCHAR(50) PRIMARY KEY,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    Role NVARCHAR(50) NOT NULL,
    HashedPassword NVARCHAR(255),
    Salt NVARCHAR(100),
    IsActive BIT NOT NULL DEFAULT 1
);

-- FingerprintTemplates table
CREATE TABLE FingerprintTemplates (
    TemplateID INT IDENTITY(1,1) PRIMARY KEY,
    UserID NVARCHAR(50) NOT NULL,
    CredentialID VARBINARY(MAX) NOT NULL,
    PublicKeyCOSE VARBINARY(MAX) NOT NULL,
    AAGUID UNIQUEIDENTIFIER NOT NULL,
    SignCount INT NOT NULL,
    CreatedAt DATETIME2 NOT NULL,
    FOREIGN KEY (UserID) REFERENCES Users(UserID)
);

-- Courses table
CREATE TABLE Courses (
    CourseID NVARCHAR(50) PRIMARY KEY,
    CourseName NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    InstructorID NVARCHAR(50) NOT NULL,
    FOREIGN KEY (InstructorID) REFERENCES Users(UserID)
);

-- Sessions table
CREATE TABLE Sessions (
    SessionID UNIQUEIDENTIFIER PRIMARY KEY,
    CourseID NVARCHAR(50) NOT NULL,
    SessionDate DATE NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL,
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);

-- AttendanceRecords table
CREATE TABLE AttendanceRecords (
    RecordID INT IDENTITY(1,1) PRIMARY KEY,
    SessionID UNIQUEIDENTIFIER NOT NULL,
    StudentID NVARCHAR(50) NOT NULL,
    CheckedInAt DATETIME2 NOT NULL,
    FOREIGN KEY (SessionID) REFERENCES Sessions(SessionID),
    FOREIGN KEY (StudentID) REFERENCES Users(UserID)
);

-- Migrations history table (for EF Core)
CREATE TABLE __EFMigrationsHistory (
    MigrationId NVARCHAR(150) PRIMARY KEY,
    ProductVersion NVARCHAR(32) NOT NULL
);

-- Mark migration as applied
INSERT INTO __EFMigrationsHistory (MigrationId, ProductVersion)
VALUES ('20251204235643_InitialCreate', '10.0.0');
```

**5. Run the app:**
```bash
dotnet run
```

---

## 🎯 After Database is Created

The app will:
1. ✅ Auto-seed test data (Admin, Doctors, Students, Courses)
2. ✅ Start on https://localhost:5001

**Open Swagger UI**: https://localhost:5001/swagger

**Test login:**
```http
POST /api/auth/login
{
  "email": "admin@university.edu",
  "password": "Admin@123"
}
```

---

## 📝 Test Credentials (Auto-Seeded)

- **Admin**: admin@university.edu / Admin@123
- **Doctor**: sara.mohamed@university.edu / Doctor@123  
- **Doctor**: khaled.ali@university.edu / Doctor@123
- **Students**: STU001-STU005 (use FIDO2 mock endpoints)

---

## 🔍 Verify Seeded Data

**Check in SQL:**
```sql
SELECT * FROM Users;
SELECT * FROM Courses;
```

You should see the seeded data!

---

**Quick Start**: Use Option 1 (EnsureCreated) - it's the fastest! 🚀
