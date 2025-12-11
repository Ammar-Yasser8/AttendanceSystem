# Secure Biometric Attendance System

A comprehensive solution for managing student attendance using FIDO2/WebAuthn biometric authentication and secure, dynamic QR code validation. This repository contains both the backend API and the frontend client application.

## Repository Structure

- **`SecureAttendance.API/`**: The ASP.NET Core 8 Web API backend. Handles authentication, database operations, and core logic.
- **`SecureAttendance.Client/`** (formerly `clintby`): The React + Vite frontend application. Provides the user interface for Students, Professors, and Admins.

## System Features

- 🔐 **FIDO2/WebAuthn Ready** - Biometric logins (FaceID, TouchID) for students.
- 🔑 **JWT Authentication** - Secure, stateless authentication flow.
- 📱 **Dynamic QR Validation** - Time-sensitive, encrypted QR codes to prevent proxy attendance.
- 👥 **Role-Based Access** - Distinct portals for Students, Professors, and Administrators.
- 🏗️ **Modern Stack** - .NET 8, Entity Framework Core, React, Tailwind CSS.

## Getting Started

### Prerequisites

- **.NET 8 SDK** (for Backend)
- **Node.js v18+ & npm** (for Frontend)
- **SQL Server** (or compatible database)

### Backend Setup

1.  Navigate to the API directory:
    ```bash
    cd SecureAttendance.API
    ```
2.  Update `appsettings.json` with your connection string.
3.  Apply database migrations:
    ```bash
    dotnet ef database update
    ```
4.  Run the API:
    ```bash
    dotnet run
    ```
    The API will be available at `https://localhost:5001`.

### Frontend Setup

1.  Navigate to the Client directory:
    ```bash
    cd SecureAttendance.Client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:5173`.

## Documentation

- [Backend Documentation (API)](./SecureAttendance.API/README.md)
- [Client Documentation](./SecureAttendance.Client/README.md)
- [System Diagrams (ERD, Class, Sequence)](./DIAGRAMS.md)
- [Complete API Testing Guide](./COMPLETE_API_TESTING_GUIDE.md)
- [Build and Run Guide](./BUILD_AND_RUN.md)

## License

