using System.Collections.Generic;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public interface ICourseEnrollmentRepository
    {
        Task<CourseEnrollment> GetEnrollmentByIdAsync(int enrollmentId);
        Task<List<CourseEnrollment>> GetEnrollmentsByStudentAsync(string studentId);
        Task<List<CourseEnrollment>> GetEnrollmentsByCourseAsync(string courseId);
        Task<bool> IsStudentEnrolledAsync(string studentId, string courseId);
        Task<bool> CreateEnrollmentAsync(CourseEnrollment enrollment);
        Task<bool> DeleteEnrollmentAsync(int enrollmentId);
    }
}
