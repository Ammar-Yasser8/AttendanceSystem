-- Add HasFingerprintRegistered column to Users table
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Users' AND COLUMN_NAME = 'HasFingerprintRegistered')
BEGIN
    ALTER TABLE Users ADD HasFingerprintRegistered BIT NOT NULL DEFAULT 0;
END
GO

-- Create CourseEnrollments table
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CourseEnrollments')
BEGIN
    CREATE TABLE CourseEnrollments (
        EnrollmentID INT PRIMARY KEY IDENTITY(1,1),
        StudentID NVARCHAR(50) NOT NULL,
        CourseID NVARCHAR(50) NOT NULL,
        EnrollmentDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        FOREIGN KEY (StudentID) REFERENCES Users(UserID) ON DELETE CASCADE,
        FOREIGN KEY (CourseID) REFERENCES Courses(CourseID) ON DELETE CASCADE
    );
    
    CREATE INDEX IX_CourseEnrollments_StudentID ON CourseEnrollments(StudentID);
    CREATE INDEX IX_CourseEnrollments_CourseID ON CourseEnrollments(CourseID);
END
GO
