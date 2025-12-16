# System Diagrams

## 1. Database Diagram (ERD)

This diagram represents the database schema and the relationships between the tables.

```mermaid
erDiagram
    User ||--o{ Course : "instructs"
    User ||--o{ CourseEnrollment : "enrolls in"
    User ||--o{ AttendanceRecord : "has"
    User ||--o{ FingerprintTemplate : "registers"
    
    Course ||--o{ Session : "has"
    Course ||--o{ CourseEnrollment : "has students"
    
    Session ||--o{ AttendanceRecord : "contains"

    User {
        string UserID PK "Student/Employee ID"
        string FirstName
        string LastName
        string Email
        string Role "Student, Doctor, Admin"
        string HashedPassword
        string Salt
        bool IsActive
        bool HasFingerprintRegistered
    }

    Course {
        string CourseID PK
        string CourseName
        string Description
        string InstructorID FK
    }

    Session {
        guid SessionID PK
        string CourseID FK
        datetime SessionDate
        timespan StartTime
        timespan EndTime
        bool IsActive
        datetime CreatedAt
    }

    AttendanceRecord {
        int AttendanceID PK
        guid SessionID FK
        string StudentID FK
        datetime CheckInTime
        string ValidationMethod
    }

    CourseEnrollment {
        int EnrollmentID PK
        string StudentID FK
        string CourseID FK
        datetime EnrollmentDate
    }

    FingerprintTemplate {
        int TemplateID PK
        string UserID FK
        byte[] CredentialID
        byte[] PublicKeyCOSE
        int SignCount
        datetime CreatedAt
    }
```

## 2. Object-Oriented Class Diagram

This diagram shows the classes, their attributes, and their associations within the application code.

```mermaid
classDiagram
    class User {
        +String UserID
        +String FirstName
        +String LastName
        +String Email
        +String Role
        +String HashedPassword
        +String Salt
        +Boolean IsActive
        +Boolean HasFingerprintRegistered
    }

    class Course {
        +String CourseID
        +String CourseName
        +String Description
        +String InstructorID
        +User Instructor
    }

    class Session {
        +Guid SessionID
        +String CourseID
        +Course Course
        +DateTime SessionDate
        +TimeSpan StartTime
        +TimeSpan EndTime
        +Boolean IsActive
        +DateTime CreatedAt
    }

    class AttendanceRecord {
        +Int AttendanceID
        +Guid SessionID
        +Session Session
        +String StudentID
        +User Student
        +DateTime CheckInTime
        +String ValidationMethod
    }

    class CourseEnrollment {
        +Int EnrollmentID
        +String StudentID
        +User Student
        +String CourseID
        +Course Course
        +DateTime EnrollmentDate
    }

    class FingerprintTemplate {
        +Int TemplateID
        +String UserID
        +User User
        +Byte[] CredentialID
        +Byte[] PublicKeyCOSE
        +Guid AAGUID
        +Int SignCount
        +DateTime CreatedAt
    }

    User "1" --> "*" Course : Instructor
    User "1" --> "*" CourseEnrollment : Student
    User "1" --> "*" AttendanceRecord : Student
    User "1" --> "*" FingerprintTemplate : Owner
    Course "1" --> "*" Session : Sessions
    Course "1" --> "*" CourseEnrollment : Enrollments
    Session "1" --> "*" AttendanceRecord : Records
```

## 3. UML Sequence Diagram (Attendance Logic)

This diagram illustrates the flow of interactions when a student marks their attendance.

```mermaid
sequenceDiagram
    participant Student as Client (Student)
    participant API as AttendanceController
    participant Service as AttendanceService
    participant Repo as AttendanceRepository
    participant DB as SQL Database

    Student->>API: POST /api/attendance/mark
    Note right of Student: JSON { SessionID, StudentID, Token }
    
    API->>Service: MarkAttendanceAsync(model)
    
    activate Service
    Service->>Repo: GetSessionAsync(SessionID)
    Repo-->>Service: Return Session
    
    Service->>Service: Validate(Session is Active)
    Service->>Service: Validate(Time is within Start/End)
    Service->>Service: Validate(Student is Enrolled)
    
    Service->>Repo: HasStudentAttendedAsync(SessionID, StudentID)
    Repo-->>Service: Return Boolean
    
    alt Already Attended
        Service-->>API: Error: "Already checked in"
        API-->>Student: 400 Bad Request
    else Not Attended
        Service->>Repo: AddAttendanceRecordAsync(record)
        activate Repo
        Repo->>DB: INSERT INTO AttendanceRecords...
        DB-->>Repo: Success
        Repo-->>Service: Success
        deactivate Repo
        
        Service-->>API: Success (AttendanceID)
        API-->>Student: 200 OK
    end
    deactivate Service
```

## 4. Data Flow Diagrams (DFD)

Data Flow Diagrams visualize the flow of information through the SecureAttendance system, identifying external entities, processes, and data stores.

### Level 0 - Context Diagram

The Context Diagram represents the entire system as a single process, showing its interactions with external entities.

**Legend:**
- **External Entity**: Square/Rectangle `[ ]`
- **System/Process**: Rounded Rectangle/Oval `(( ))`

```mermaid
graph LR
    %% External Entities (Square/Rectangle)
    Student[Student]
    Professor[Doctor]
    Admin[Admin]
    
    %% System (Rounded Rectangle with ID 0)
    System(0<br/>SecureAttendance System)
    style System rx:10,ry:10

    %% Relationships
    %% Student Inputs/Outputs
    Student -- "Register Attendance" --> System
    System -- "Personal Attendance Report" --> Student
    
    %% Doctor Inputs/Outputs
    Professor -- "Request Reports" --> System
    System -- "Students Attendance, Attendance Report" --> Professor
    
    %% Admin Inputs/Outputs
    Admin -- "Request Reports" --> System
    System -- "Students Attendance, Attendance Report" --> Admin
```

### Level 1 - System Processes

This diagram breaks down the main system into its primary subsystems (functional areas) using standard DFD notation.

**Legend:**
- **External Entity**: Square/Rectangle `[ ]`
- **Process**: Rounded Rectangle `( )`
- **Data Store**: Cylinder `[( )]`

```mermaid
graph TD
    %% Entities
    Student[Student]
    Professor[Doctor]
    Admin[Admin]
    
    %% Processes (Rounded Rectangles with IDs)
    P1(1.0<br/>Authentication)
    P2(2.0<br/>Course Management)
    P3(3.0<br/>Session Management)
    P4(4.0<br/>Attendance Tracking)
    P5(5.0<br/>Reporting)
    
    %% Styling for "small curve" (rounded corners)
    style P1 rx:10,ry:10
    style P2 rx:10,ry:10
    style P3 rx:10,ry:10
    style P4 rx:10,ry:10
    style P5 rx:10,ry:10

    %% Data Stores
    DB[(Database)]

    %% 1.0 Authentication
    Student -->|"Login Credentials"| P1
    Professor -->|"Login Credentials"| P1
    Admin -->|"Login Credentials"| P1
    P1 -->|"Validate User"| DB
    DB -->|"User Data"| P1
    P1 -->|"Access Granted"| Student
    P1 -->|"Access Granted"| Professor
    P1 -->|"Access Granted"| Admin

    %% 4.0 Attendance Tracking (Register Attendance)
    Student -->|"Register Attendance (QR/FIDO)"| P4
    P4 -->|"Verify"| DB
    P4 -->|"Store Record"| DB
    DB -->|"Confirmation"| P4
    P4 -->|"Personal Attendance Report"| Student

    %% 5.0 Reporting (Request Reports)
    Professor -->|"Request Reports"| P5
    Admin -->|"Request Reports"| P5
    P5 -->|"Query Attendance"| DB
    DB -->|"Attendance Data"| P5
    P5 -->|"Students Attendance, Attendance Report"| Professor
    P5 -->|"Students Attendance, Attendance Report"| Admin

    %% Course & Session Management (Context for completeness)
    Professor -->|"Manage Courses"| P2
    P2 -->|"Save"| DB
    Professor -->|"Manage Sessions"| P3
    P3 -->|"Save"| DB
```
