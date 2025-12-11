# Secure Attendance API

The backend implementation for the Secure Biometric Attendance System, built with ASP.NET Core 8 Web API. This service handles all business logic, database operations, and secure authentications including standard JWT flows and FIDO2 biometric ceremonies.

## 🌟 Key Features

### 🔐 Advanced Security
- **FIDO2 / WebAuthn**: Native support for passwordless login using local authenticators (TouchID, FaceID, Windows Hello).
- **JWT Authentication**: Stateless, secure token-based authorization for all API endpoints.
- **Secure Password Hashing**: Industry-standard hashing for non-biometric backups.

### 📱 Dynamic Validation
- **OTP QR Codes**: Generates time-sensitive, cryptographically signed QR codes (30s validity) to prevent attendance fraud.
- **Geofencing Capable**: Extensible architecture to support location-based checks.

### 🏗️ Robust Architecture
- **Layered Design**: Clean implementation separating Controllers, Services, and Repositories.
- **Entity Framework Core**: Code-first approach with SQL Server.
- **Dependency Injection**: Fully decoupled components for testability.

---

## 🛠️ Technology Stack

- **Framework**: [.NET 8 SDK](https://dotnet.microsoft.com/)
- **Database**: [SQL Server](https://www.microsoft.com/sql-server) (LocalDB supported)
- **ORM**: [Entity Framework Core](https://learn.microsoft.com/ef/core)
- **Documentation**: [Swagger / OpenAPI](https://swagger.io/)
- **Libraries**:
  - `Fido2.NetLib` for WebAuthn
  - `System.IdentityModel.Tokens.Jwt` for Auth
  - `QRCoder` for Token Generation

---

## 🚀 Getting Started

### Prerequisites
- .NET 8.0 SDK installed
- SQL Server instance (or LocalDB)

### Setup Instructions

1.  **Clone & Navigate**
    ```bash
    cd SecureAttendance.API
    ```

2.  **Configure Database**
    Update `appsettings.json` with your connection string:
    ```json
    "ConnectionStrings": {
      "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=SecureAttendanceDb;Trusted_Connection=True;MultipleActiveResultSets=true"
    }
    ```

3.  **Apply Migrations**
    Creates the database and seeds initial data (Admin/Doctors/Courses):
    ```bash
    dotnet ef database update
    ```

4.  **Run the Service**
    ```bash
    dotnet run
    ```
    - API URL: `https://localhost:5001`
    - Swagger UI: `https://localhost:5001/swagger`

---

## 📚 API Overview

Detailed endpoint documentation is available in the [Complete API Testing Guide](../COMPLETE_API_TESTING_GUIDE.md).

### 🔑 Authentication
- `POST /api/auth/login` - Doctor/Admin login
- `POST /api/fido/*` - FIDO2 Registration & Assertion ceremonies

### 👨‍🏫 Session Management
- `POST /api/sessions/start/{courseId}` - Doctor starts class
- `GET /api/sessions/{sessionId}/qr` - Get current rotating OTP
- `GET /api/sessions/active` - Check active session status

### 🎓 Attendance & Statistics
- `POST /api/attendance/submit` - Student submits signed OTP
- `GET /api/attendance/student/{id}` - Student history
- `GET /api/statistics/*` - Role-based analytics

### 👥 User & Course Management (Admin)
- `POST /api/users/register` - Onboard new staff
- `POST /api/enrollments` - Enroll students in courses

---

## ⚙️ Configuration

Key settings explained:

| Setting Key | Purpose |
|-------------|---------|
| `JwtSettings:SecretKey` | Key used to sign JWTs. Must match verification. |
| `QrSecretKey` | Key used to sign the dynamic QR payloads. |
| `fido2:origins` | Allowed origins for WebAuthn (must be HTTPS or localhost). |

---

## 📂 Project Structure

```
SecureAttendance.API/
├── Controllers/       # API Endpoints
├── Services/          # Business Logic (Auth, Validation, Stats)
├── Repositories/      # Database Access Layer
├── Data/              # EF Core Context & Migrations
├── Models/            # Database Entities
├── DTOs/              # Data Transfer Objects
└── Utilities/         # Helpers (Crypto, QR Gen)
```

---

## 🧪 Testing

We recommend using the **Swagger UI** (`/swagger`) for interactive testing of endpoints. 
For complex flows like FIDO2, use the Client application or the Mock endpoints documented in the testing guide.
