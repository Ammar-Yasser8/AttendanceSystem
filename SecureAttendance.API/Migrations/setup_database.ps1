# Secure Attendance System - Database Setup PowerShell Script

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Secure Attendance System - Database Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Current Database Connection:" -ForegroundColor Yellow
Write-Host "Server: . (localhost)"
Write-Host "Database: SecureAttendanceDB"
Write-Host "Authentication: Windows Authentication"
Write-Host ""

Write-Host "STEP 1: Verifying SQL Server is running..." -ForegroundColor Yellow
Write-Host ""

try {
    $result = sqlcmd -S . -E -Q "SELECT @@VERSION" -h -1
    Write-Host "[OK] SQL Server is accessible" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "[ERROR] Cannot connect to SQL Server!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please ensure:" -ForegroundColor Yellow
    Write-Host "  1. SQL Server is installed and running"
    Write-Host "  2. Windows Authentication is enabled"
    Write-Host "  3. You have appropriate permissions"
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "STEP 2: Checking if database exists..." -ForegroundColor Yellow
Write-Host ""

try {
    $dbCheck = sqlcmd -S . -E -Q "IF EXISTS(SELECT * FROM sys.databases WHERE name='SecureAttendanceDB') SELECT 'EXISTS' ELSE SELECT 'NOT_EXISTS'" -h -1 -W
    if ($dbCheck -like "*EXISTS*") {
        Write-Host "[OK] Database 'SecureAttendanceDB' exists" -ForegroundColor Green
    } else {
        Write-Host "[WARNING] Database 'SecureAttendanceDB' does not exist" -ForegroundColor Yellow
        Write-Host "The application will create it on first run"
    }
} catch {
    Write-Host "[WARNING] Could not check database existence" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "STEP 3: Executing migration script..." -ForegroundColor Yellow
Write-Host ""

try {
    sqlcmd -S . -E -d SecureAttendanceDB -i "manual_migration_enrollments.sql"
    Write-Host ""
    Write-Host "[SUCCESS] Migration completed successfully!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "[ERROR] Migration failed!" -ForegroundColor Red
    Write-Host $_.Exception.Message
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "STEP 4: Verifying migration..." -ForegroundColor Yellow
Write-Host ""

Write-Host "Checking for HasFingerprintRegistered column..."
try {
    $col = sqlcmd -S . -E -d SecureAttendanceDB -Q "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Users' AND COLUMN_NAME = 'HasFingerprintRegistered'" -h -1 -W
    if ($col -like "*HasFingerprintRegistered*") {
        Write-Host "[OK] HasFingerprintRegistered column exists" -ForegroundColor Green
    }
} catch {
    Write-Host "[WARNING] Could not verify column" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Checking for CourseEnrollments table..."
try {
    $table = sqlcmd -S . -E -d SecureAttendanceDB -Q "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CourseEnrollments'" -h -1 -W
    if ($table -like "*CourseEnrollments*") {
        Write-Host "[OK] CourseEnrollments table exists" -ForegroundColor Green
    }
} catch {
    Write-Host "[WARNING] Could not verify table" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Database setup completed!" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can now run the application:" -ForegroundColor Yellow
Write-Host "  Backend:  dotnet run" -ForegroundColor White
Write-Host "  Frontend: npm run dev" -ForegroundColor White
Write-Host ""
Read-Host "Press Enter to exit"
