IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [Users] (
    [UserID] nvarchar(50) NOT NULL,
    [FirstName] nvarchar(100) NOT NULL,
    [LastName] nvarchar(100) NOT NULL,
    [Email] nvarchar(255) NOT NULL,
    [Role] nvarchar(50) NOT NULL,
    [HashedPassword] nvarchar(255) NULL,
    [Salt] nvarchar(100) NULL,
    [IsActive] bit NOT NULL,
    CONSTRAINT [PK_Users] PRIMARY KEY ([UserID])
);

CREATE TABLE [Courses] (
    [CourseID] nvarchar(50) NOT NULL,
    [CourseName] nvarchar(255) NOT NULL,
    [Description] nvarchar(max) NULL,
    [InstructorID] nvarchar(50) NOT NULL,
    CONSTRAINT [PK_Courses] PRIMARY KEY ([CourseID]),
    CONSTRAINT [FK_Courses_Users_InstructorID] FOREIGN KEY ([InstructorID]) REFERENCES [Users] ([UserID]) ON DELETE CASCADE
);

CREATE TABLE [FingerprintTemplates] (
    [TemplateID] int NOT NULL IDENTITY,
    [UserID] nvarchar(50) NOT NULL,
    [CredentialID] varbinary(max) NOT NULL,
    [PublicKeyCOSE] varbinary(max) NOT NULL,
    [AAGUID] uniqueidentifier NOT NULL,
    [SignCount] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_FingerprintTemplates] PRIMARY KEY ([TemplateID]),
    CONSTRAINT [FK_FingerprintTemplates_Users_UserID] FOREIGN KEY ([UserID]) REFERENCES [Users] ([UserID]) ON DELETE CASCADE
);

CREATE TABLE [Sessions] (
    [SessionID] uniqueidentifier NOT NULL,
    [CourseID] nvarchar(50) NOT NULL,
    [SessionDate] datetime2 NOT NULL,
    [StartTime] time NOT NULL,
    [EndTime] time NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Sessions] PRIMARY KEY ([SessionID]),
    CONSTRAINT [FK_Sessions_Courses_CourseID] FOREIGN KEY ([CourseID]) REFERENCES [Courses] ([CourseID]) ON DELETE CASCADE
);

CREATE TABLE [AttendanceRecords] (
    [AttendanceID] int NOT NULL IDENTITY,
    [SessionID] uniqueidentifier NOT NULL,
    [StudentID] nvarchar(50) NOT NULL,
    [CheckInTime] datetime2 NOT NULL,
    [ValidationMethod] nvarchar(50) NOT NULL,
    CONSTRAINT [PK_AttendanceRecords] PRIMARY KEY ([AttendanceID]),
    CONSTRAINT [FK_AttendanceRecords_Sessions_SessionID] FOREIGN KEY ([SessionID]) REFERENCES [Sessions] ([SessionID]) ON DELETE CASCADE,
    CONSTRAINT [FK_AttendanceRecords_Users_StudentID] FOREIGN KEY ([StudentID]) REFERENCES [Users] ([UserID]) ON DELETE CASCADE
);

CREATE INDEX [IX_AttendanceRecords_SessionID] ON [AttendanceRecords] ([SessionID]);

CREATE INDEX [IX_AttendanceRecords_StudentID] ON [AttendanceRecords] ([StudentID]);

CREATE INDEX [IX_Courses_InstructorID] ON [Courses] ([InstructorID]);

CREATE INDEX [IX_FingerprintTemplates_UserID] ON [FingerprintTemplates] ([UserID]);

CREATE INDEX [IX_Sessions_CourseID] ON [Sessions] ([CourseID]);

CREATE UNIQUE INDEX [IX_Users_Email] ON [Users] ([Email]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20251204235811_InitialCreate', N'10.0.0');

COMMIT;
GO

