# Secure Attendance Client

The official React frontend for the Secure Biometric Attendance System. This application provides robust, role-based interfaces for Students, Professors, and Administrators, utilizing FIDO2 biometric authentication and dynamic QR codes.

## 🌟 Key Features

### 🎓 Student Portal
- **Biometric Login**: Secure passwordless login using FIDO2/WebAuthn (Fingerprint, FaceID).
- **Dashboard**:
  - **Scan QR**: Camera interface to scan dynamic course QR codes for attendance.
  - **My Attendance**: Detailed history of all attended sessions with date, time, and validation method.
  - **Statistics**: Personal attendance insights including attendance rates per course and streak tracking.
- **One-Time Registration**: Secure flow to link a biometric credential to a student account.

### 👨‍🏫 Professor Portal
- **Session Management**:
  - Start new attendance sessions for assigned courses.
  - Generate and display **Dynamic QR Codes** (auto-refreshing every 30s) to prevent sharing.
  - End sessions securely.
- **Real-Time Monitoring**:
  - View live list of students as they check in.
  - Statistics overview showing total students and active sessions.

### 🛡️ Admin Portal
- **User Management**:
  - Register new Doctors and Students.
  - View system-wide user lists.
- **Course Management**:
  - Create, update, and delete courses.
  - Assign instructors to courses.
- **System Statistics**: High-level metrics on total users, active sessions, and daily attendance.

---

## 🛠️ Technology Stack

- **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Routing**: [React Router 6](https://reactrouter.com/)
- **State Management**: React Hooks
- **Biometrics**: `fido2-lib` ecosystem

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Backend API running on `https://localhost:5001` (Accepting self-signed certs)

### Installation
1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Start Development Server**:
    ```bash
    npm run dev
    ```
    Access the app at `http://localhost:5173`.

---

## 📖 Application Structure

### 📂 Pages (`/src/pages`)
- **`LoginPage`**: Entry point. Handles standard email/password login for Doctors/Admins and redirects Students to their specific login.
- **`StudentLogin`**: Specialized flow for Student identification -> FIDO2 Challenge -> Biometric Verification.
- **`StudentDashboard`**: Tabbed interface for Scanning, History, and Stats.
- **`ProfessorDashboard`**: Course selection, Session control, and Live Attendance view.
- **`AdminDashboard`**: Tabbed management interface for Users and Courses.

### 🧩 Components (`/src/components`)
- **`StudentStatistics`**: Visualizes student performance with charts and metrics.
- **`ProfessorStatistics`**: Summary cards for instructor metrics.
- **`AdminStatistics`**: System-wide health metrics.
- **`AttendanceHistory`**: Filterable table view of student attendance records.

### 📡 Services (`/src/services`)
- **`api`**: Central Axios instance with JWT interceptors.
- **`fidoService`**: Handles WebAuthn registration and authentication ceremonies.
- **`attendanceService`**: Methods for submitting scanned tokens and fetching history.
- **`enrollmentService`**: Manages course enrollments.
- **`statisticsService`**: Fetches simplified stats for all roles.

---

## 🧪 Testing the Flow

### Student Role
1. Go to `/student/login`.
2. Enter Student ID (e.g., `STU001`).
3. **First time?** You'll be prompted to "Register Device" (Mock or Real).
4. **Returning?** You'll use your registered credential to login.
5. In Dashboard, go to "Scan QR" and point camera at a Professor's screen.

### Professor Role
1. Login at `/login` with credentials (e.g., `DOC001` / `Doctor@123`).
2. Select a course (e.g., "CS101").
3. Click "Start Session".
4. A QR code appears. It updates every 30 seconds.
5. Watch the "Live Attendance" list populate as students scan.

### Admin Role
1. Login at `/login` with `admin@university.edu`.
2. Use the "Users" tab to onboard new staff.
3. Use the "Courses" tab to set up new classes.

---

## 📦 Build for Production

```bash
npm run build
```
Artifacts will be generated in `dist/`.
