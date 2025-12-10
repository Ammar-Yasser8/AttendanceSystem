-- ============================================
-- Create All Tables for AttendanceSecuredDB
-- Run this in SQL Server Management Studio or Azure Data Studio
-- ============================================

USE AttendanceSecuredDB;
GO

-- Drop existing tables if they exist (in correct order due to foreign keys)
IF OBJECT_ID('AttendanceRecords', 'U') IS NOT NULL DROP TABLE AttendanceRecords;
IF OBJECT_ID('Sessions', 'U') IS NOT NULL DROP TABLE Sessions;
IF OBJECT_ID('FingerprintTemplates', 'U') IS NOT NULL DROP TABLE FingerprintTemplates;
IF OBJECT_ID('Courses', 'U') IS NOT NULL DROP TABLE Courses;
IF OBJECT_ID('Users', 'U') IS NOT NULL DROP TABLE Users;
GO

-- Create Users table
CREATE TABLE Users (
    UserID NVARCHAR(50) PRIMARY KEY,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    Role NVARCHAR(50) NOT NULL,
    HashedPassword NVARCHAR(255) NULL,
    Salt NVARCHAR(100) NULL,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

-- Create FingerprintTemplates table
CREATE TABLE FingerprintTemplates (
    TemplateID INT IDENTITY(1,1) PRIMARY KEY,
    UserID NVARCHAR(50) NOT NULL,
    CredentialID VARBINARY(MAX) NOT NULL,
    PublicKeyCOSE VARBINARY(MAX) NOT NULL,
    AAGUID UNIQUEIDENTIFIER NOT NULL,
    SignCount INT NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

-- Create Courses table
CREATE TABLE Courses (
    CourseID NVARCHAR(50) PRIMARY KEY,
    CourseName NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    InstructorID NVARCHAR(50) NOT NULL,
    FOREIGN KEY (InstructorID) REFERENCES Users(UserID)
);
GO

-- Create Sessions table
CREATE TABLE Sessions (
    SessionID UNIQUEIDENTIFIER PRIMARY KEY,
    CourseID NVARCHAR(50) NOT NULL,
    SessionDate DATE NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID) ON DELETE CASCADE
);
GO

-- Create AttendanceRecords table
CREATE TABLE AttendanceRecords (
    RecordID INT IDENTITY(1,1) PRIMARY KEY,
    SessionID UNIQUEIDENTIFIER NOT NULL,
    StudentID NVARCHAR(50) NOT NULL,
    CheckedInAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    FOREIGN KEY (SessionID) REFERENCES Sessions(SessionID) ON DELETE CASCADE,
    FOREIGN KEY (StudentID) REFERENCES Users(UserID)
);
GO

PRINT 'All tables created successfully!';
PRINT 'Now restart your application to seed the data.';
GO
