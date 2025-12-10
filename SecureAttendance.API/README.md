# Secure Attendance API

The backend implementation for the Secure Biometric Attendance System, built with ASP.NET Core 8 Web API.

## Features

- 🔐 **FIDO2/WebAuthn Ready** - Biometric authentication for students
- 🔑 **JWT Authentication** - Secure token-based access
- 📱 **QR Code Validation** - Time-sensitive, cryptographically signed QR codes
- 👥 **Role-Based Access** - Student, Doctor, and Admin roles
- 🛡️ **Security First** - HMAC-SHA256, replay attack prevention, secure password hashing
- 🏗️ **Clean Architecture** - 3-tier design (DAL, BLL, Controllers)

## Quick Start

### Prerequisites
- .NET 8 SDK
- SQL Server (or LocalDB)

### Setup & Run

1.  **Configure Database**
    Edit `appsettings.json` and update the connection string:
    ```json
    "ConnectionStrings": {
      "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=SecureAttendanceDb;Trusted_Connection=True;MultipleActiveResultSets=true"
    }
    ```

2.  **Apply Migrations**
    Initialize the database schema:
    ```bash
    dotnet ef migrations add InitialCreate
    dotnet ef database update
    ```

3.  **Run the API**
    ```bash
    dotnet run
    ```
    The API will start (default: `https://localhost:5001`).

4.  **Swagger UI**
    Access the interactive API documentation at: `https://localhost:5001/swagger`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Traditional login (email/password)
- `POST /api/auth/fido/register/start` - Begin FIDO2 registration
- `POST /api/auth/fido/register/finish` - Complete FIDO2 registration
- `POST /api/auth/fido/login/start` - Begin FIDO2 authentication
- `POST /api/auth/fido/login/finish` - Complete FIDO2 authentication

### Sessions (Doctor/Admin)
- `POST /api/sessions/start/{courseId}` - Start a new session
- `GET /api/sessions/{sessionId}/qr` - Generate QR token
- `POST /api/sessions/{sessionId}/end` - End session

### Attendance (Student)
- `POST /api/attendance/submit` - Submit attendance with QR validation

## Configuration

Key settings in `appsettings.json`:

```json
{
  "JwtSettings": {
    "SecretKey": "YourSecretKeyHere...",
    "Issuer": "SecureAttendanceAPI",
    "Audience": "SecureAttendanceClient",
    "ExpiryHours": "24"
  },
  "QrSecretKey": "YourQrSecretKey...",
  "fido2": {
    "serverDomain": "localhost",
    "serverName": "Secure Attendance",
    "origins": ["https://localhost:5001", "http://localhost:5173"]
  }
}
```

## Architecture

```
┌─────────────────┐
│   Controllers   │  ← API Layer (Endpoints)
├─────────────────┤
│    Services     │  ← Business Logic Layer (Validation, Auth)
├─────────────────┤
│  Repositories   │  ← Data Access Layer (DB Operations)
├─────────────────┤
│  EF Core/SQL    │  ← Database
└─────────────────┘
```
