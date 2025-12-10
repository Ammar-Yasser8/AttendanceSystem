@echo off
echo ================================================
echo Secure Attendance System - Database Setup
echo ================================================
echo.

echo Current Database Connection:
echo Server: . (localhost)
echo Database: SecureAttendanceDB
echo Authentication: Windows Authentication
echo.

echo STEP 1: Verifying SQL Server is running...
echo.

REM Check if SQL Server is accessible
sqlcmd -S . -E -Q "SELECT @@VERSION" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Cannot connect to SQL Server!
    echo.
    echo Please ensure:
    echo   1. SQL Server is installed and running
    echo   2. Windows Authentication is enabled
    echo   3. You have appropriate permissions
    echo.
    pause
    exit /b 1
)

echo [OK] SQL Server is accessible
echo.

echo STEP 2: Checking if database exists...
echo.

sqlcmd -S . -E -Q "IF EXISTS(SELECT * FROM sys.databases WHERE name='SecureAttendanceDB') SELECT 'EXISTS' ELSE SELECT 'NOT_EXISTS'" -h -1 -W > db_check.txt 2>&1
findstr /C:"EXISTS" db_check.txt >nul 2>&1
if %ERRORLEVEL% EQ 0 (
    echo [OK] Database 'SecureAttendanceDB' exists
) else (
    echo [WARNING] Database 'SecureAttendanceDB' does not exist
    echo The application will create it on first run
)
del db_check.txt >nul 2>&1
echo.

echo STEP 3: Executing migration script...
echo.

sqlcmd -S . -E -d SecureAttendanceDB -i "manual_migration_enrollments.sql"
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Migration failed!
    echo.
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Migration completed successfully!
echo.

echo STEP 4: Verifying migration...
echo.

echo Checking for HasFingerprintRegistered column...
sqlcmd -S . -E -d SecureAttendanceDB -Q "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Users' AND COLUMN_NAME = 'HasFingerprintRegistered'" -h -1 -W
if %ERRORLEVEL% EQ 0 (
    echo [OK] HasFingerprintRegistered column exists
)

echo.
echo Checking for CourseEnrollments table...
sqlcmd -S . -E -d SecureAttendanceDB -Q "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CourseEnrollments'" -h -1 -W
if %ERRORLEVEL% EQ 0 (
    echo [OK] CourseEnrollments table exists
)

echo.
echo ================================================
echo Database setup completed!
echo ================================================
echo.
echo You can now run the application:
echo   Backend:  dotnet run
echo   Frontend: npm run dev
echo.
pause
