using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureAttendance.API.Data;

namespace SecureAttendance.API.Services
{
    public class StatisticsService : IStatisticsService
    {
        private readonly ApplicationDbContext _context;

        public StatisticsService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AdminStatistics> GetAdminStatisticsAsync()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalStudents = await _context.Users.CountAsync(u => u.Role == "Student");
            var totalProfessors = await _context.Users.CountAsync(u => u.Role == "Doctor" || u.Role == "Professor");
            var totalCourses = await _context.Courses.CountAsync();
            var totalSessions = await _context.Sessions.CountAsync();
            var totalAttendance = await _context.AttendanceRecords.CountAsync();
            var registeredFingerprints = await _context.Users.CountAsync(u => u.HasFingerprintRegistered);

            var avgAttendance = totalSessions > 0 
                ? (double)totalAttendance / totalSessions 
                : 0;

            return new AdminStatistics
            {
                TotalUsers = totalUsers,
                TotalStudents = totalStudents,
                TotalProfessors = totalProfessors,
                TotalCourses = totalCourses,
                TotalSessions = totalSessions,
                TotalAttendanceRecords = totalAttendance,
                RegisteredFingerprints = registeredFingerprints,
                AverageAttendancePerSession = Math.Round(avgAttendance, 2)
            };
        }

        public async Task<ProfessorStatistics> GetProfessorStatisticsAsync(string professorId)
        {
            var courses = await _context.Courses
                .Where(c => c.InstructorID == professorId)
                .ToListAsync();

            var courseIds = courses.Select(c => c.CourseID).ToList();

            var totalSessions = await _context.Sessions
                .Where(s => courseIds.Contains(s.CourseID))
                .CountAsync();

            var totalEnrollments = await _context.CourseEnrollments
                .Where(e => courseIds.Contains(e.CourseID))
                .Select(e => e.StudentID)
                .Distinct()
                .CountAsync();

            // Calculate attendance rate
            var sessionIds = await _context.Sessions
                .Where(s => courseIds.Contains(s.CourseID))
                .Select(s => s.SessionID)
                .ToListAsync();

            var totalAttendance = await _context.AttendanceRecords
                .Where(a => sessionIds.Contains(a.SessionID))
                .CountAsync();

            var expectedAttendance = totalSessions * totalEnrollments;
            var attendanceRate = expectedAttendance > 0 
                ? (double)totalAttendance / expectedAttendance * 100 
                : 0;

            // Find most active course
            var courseAttendance = await _context.AttendanceRecords
                .Include(a => a.Session)
                .Where(a => courseIds.Contains(a.Session.CourseID))
                .GroupBy(a => a.Session.CourseID)
                .Select(g => new { CourseID = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .FirstOrDefaultAsync();

            var mostActiveCourse = courseAttendance != null 
                ? courses.FirstOrDefault(c => c.CourseID == courseAttendance.CourseID)?.CourseName ?? "N/A"
                : "N/A";

            return new ProfessorStatistics
            {
                TotalCourses = courses.Count,
                TotalSessions = totalSessions,
                TotalStudentsAcrossCourses = totalEnrollments,
                AverageAttendanceRate = Math.Round(attendanceRate, 2),
                MostActiveCourse = mostActiveCourse
            };
        }

        public async Task<StudentStatistics> GetStudentStatisticsAsync(string studentId)
        {
            var enrollments = await _context.CourseEnrollments
                .Where(e => e.StudentID == studentId)
                .Select(e => e.CourseID)
                .ToListAsync();

            var totalAvailableSessions = await _context.Sessions
                .Where(s => enrollments.Contains(s.CourseID))
                .CountAsync();

            var attendedSessions = await _context.AttendanceRecords
                .Where(a => a.StudentID == studentId)
                .CountAsync();

            var attendancePercentage = totalAvailableSessions > 0 
                ? (double)attendedSessions / totalAvailableSessions * 100 
                : 0;

            // Calculate current streak
            var recentAttendance = await _context.AttendanceRecords
                .Where(a => a.StudentID == studentId)
                .OrderByDescending(a => a.CheckInTime)
                .Select(a => a.CheckInTime.Date)
                .Distinct()
                .Take(30)
                .ToListAsync();

            int streak = 0;
            DateTime? lastDate = null;
            foreach (var date in recentAttendance.OrderByDescending(d => d))
            {
                if (lastDate == null)
                {
                    streak = 1;
                    lastDate = date;
                }
                else if ((lastDate.Value - date).Days == 1)
                {
                    streak++;
                    lastDate = date;
                }
                else
                {
                    break;
                }
            }

            // Find best course by attendance percentage
            var courseAttendance = await _context.AttendanceRecords
                .Include(a => a.Session)
                    .ThenInclude(s => s.Course)
                .Where(a => a.StudentID == studentId && enrollments.Contains(a.Session.CourseID))
                .GroupBy(a => new { a.Session.CourseID, a.Session.Course.CourseName })
                .Select(g => new 
                { 
                    CourseName = g.Key.CourseName,
                    AttendedCount = g.Count(),
                    CourseID = g.Key.CourseID
                })
                .ToListAsync();

            var bestCourse = "N/A";
            if (courseAttendance.Any())
            {
                var bestCourseData = courseAttendance.OrderByDescending(c => c.AttendedCount).First();
                bestCourse = bestCourseData.CourseName;
            }

            return new StudentStatistics
            {
                TotalCoursesEnrolled = enrollments.Count,
                TotalSessionsAttended = attendedSessions,
                TotalSessionsAvailable = totalAvailableSessions,
                OverallAttendancePercentage = Math.Round(attendancePercentage, 2),
                CurrentStreak = streak,
                BestCourse = bestCourse
            };

        }
        

        public async Task<CourseAttendanceStatistics> GetCourseAttendanceStatisticsAsync(string courseId)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) return null;

            var sessions = await _context.Sessions
                .Where(s => s.CourseID == courseId)
                .ToListAsync();

            var totalSessions = sessions.Count;
            var sessionIds = sessions.Select(s => s.SessionID).ToList();

            var enrollments = await _context.CourseEnrollments
                .Include(e => e.Student)
                .Where(e => e.CourseID == courseId)
                .ToListAsync();

            var studentStats = new List<StudentCourseStat>();

            foreach (var enrollment in enrollments)
            {
                var attendedCount = await _context.AttendanceRecords
                    .Where(a => a.StudentID == enrollment.StudentID && sessionIds.Contains(a.SessionID))
                    .CountAsync();

                var absentCount = totalSessions - attendedCount;
                var percentage = totalSessions > 0 ? (double)attendedCount / totalSessions * 100 : 0;

                studentStats.Add(new StudentCourseStat
                {
                    StudentID = enrollment.StudentID,
                    StudentName = $"{enrollment.Student.FirstName} {enrollment.Student.LastName}",
                    AttendedSessions = attendedCount,
                    AbsentSessions = absentCount,
                    AttendancePercentage = Math.Round(percentage, 2)
                });
            }

            return new CourseAttendanceStatistics
            {
                CourseName = course.CourseName,
                TotalSessions = totalSessions,
                TotalStudents = enrollments.Count,
                StudentStats = studentStats
            };
        }

        public async Task<StudentAttendanceSummary> GetStudentAttendanceSummaryAsync(string studentId)
        {
            var enrollments = await _context.CourseEnrollments
                .Include(e => e.Course)
                .Where(e => e.StudentID == studentId)
                .ToListAsync();

            var courseProgress = new List<CourseProgress>();
            int totalAttendedAllCourses = 0;
            int totalSessionsAllCourses = 0;

            foreach (var enrollment in enrollments)
            {
                var totalSessions = await _context.Sessions
                    .Where(s => s.CourseID == enrollment.CourseID)
                    .CountAsync();

                var attendedSessions = await _context.AttendanceRecords
                    .Include(a => a.Session)
                    .Where(a => a.StudentID == studentId && a.Session.CourseID == enrollment.CourseID)
                    .CountAsync();

                totalSessionsAllCourses += totalSessions;
                totalAttendedAllCourses += attendedSessions;

                var percentage = totalSessions > 0 ? (double)attendedSessions / totalSessions * 100 : 0;

                courseProgress.Add(new CourseProgress
                {
                    CourseID = enrollment.CourseID,
                    CourseName = enrollment.Course.CourseName,
                    TotalSessions = totalSessions,
                    AttendedSessions = attendedSessions,
                    Percentage = Math.Round(percentage, 2)
                });
            }

            var overallPercentage = totalSessionsAllCourses > 0 
                ? (double)totalAttendedAllCourses / totalSessionsAllCourses * 100 
                : 0;

            return new StudentAttendanceSummary
            {
                TotalCourses = enrollments.Count,
                OverallAttendance = Math.Round(overallPercentage, 2),
                Courses = courseProgress
            };
        }
    }
}
