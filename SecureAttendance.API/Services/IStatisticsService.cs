using System.Threading.Tasks;

namespace SecureAttendance.API.Services
{
    public interface IStatisticsService
    {
        Task<AdminStatistics> GetAdminStatisticsAsync();
        Task<ProfessorStatistics> GetProfessorStatisticsAsync(string professorId);
        Task<StudentStatistics> GetStudentStatisticsAsync(string studentId);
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
