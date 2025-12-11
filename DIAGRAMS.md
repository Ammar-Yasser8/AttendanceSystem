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
