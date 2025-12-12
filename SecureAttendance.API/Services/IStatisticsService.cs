using System.Threading.Tasks;

namespace SecureAttendance.API.Services
{
    public interface IStatisticsService
    {
        Task<AdminStatistics> GetAdminStatisticsAsync();
        Task<ProfessorStatistics> GetProfessorStatisticsAsync(string professorId);
        Task<StudentStatistics> GetStudentStatisticsAsync(string studentId);
        
        // New methods for detailed reports
        Task<CourseAttendanceStatistics> GetCourseAttendanceStatisticsAsync(string courseId);
        Task<StudentAttendanceSummary> GetStudentAttendanceSummaryAsync(string studentId);
    }

    public class CourseAttendanceStatistics
    {
        public string CourseName { get; set; }
        public int TotalSessions { get; set; }
        public int TotalStudents { get; set; }
        public List<StudentCourseStat> StudentStats { get; set; }
    }

    public class StudentCourseStat
    {
        public string StudentName { get; set; }
        public string StudentID { get; set; }
        public int AttendedSessions { get; set; }
        public int AbsentSessions { get; set; }
        public double AttendancePercentage { get; set; }
    }

    public class StudentAttendanceSummary
    {
        public int TotalCourses { get; set; }
        public double OverallAttendance { get; set; }
        public List<CourseProgress> Courses { get; set; }
    }

    public class CourseProgress
    {
        public string CourseID { get; set; }
        public string CourseName { get; set; }
        public int AttendedSessions { get; set; }
        public int TotalSessions { get; set; }
        public double Percentage { get; set; }
    }

    public class AdminStatistics
    {
        public int TotalUsers { get; set; }
        public int TotalStudents { get; set; }
        public int TotalProfessors { get; set; }
        public int TotalCourses { get; set; }
        public int TotalSessions { get; set; }
        public int TotalAttendanceRecords { get; set; }
        public int RegisteredFingerprints { get; set; }
        public double AverageAttendancePerSession { get; set; }
    }

    public class ProfessorStatistics
    {
        public int TotalCourses { get; set; }
        public int TotalSessions { get; set; }
        public int TotalStudentsAcrossCourses { get; set; }
        public double AverageAttendanceRate { get; set; }
        public string MostActiveCourse { get; set; }
    }

    public class StudentStatistics
    {
        public int TotalCoursesEnrolled { get; set; }
        public int TotalSessionsAttended { get; set; }
        public int TotalSessionsAvailable { get; set; }
        public double OverallAttendancePercentage { get; set; }
        public int CurrentStreak { get; set; }
        public string BestCourse { get; set; }
    }
}
