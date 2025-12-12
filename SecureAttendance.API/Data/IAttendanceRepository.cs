using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public interface IAttendanceRepository
    {
        Task<Session> StartNewSessionAsync(string courseId, string instructorId);
        Task<Session> GetSessionByIdAsync(Guid sessionId);
        Task<List<AttendanceRecord>> GetAttendanceBySessionIdAsync(Guid sessionId);
        Task<List<AttendanceRecord>> GetAttendanceByStudentIdAsync(string studentId);
        Task<List<AttendanceRecord>> GetAttendanceByStudentAndCourseAsync(string studentId, string courseId);
        Task<List<Session>> GetSessionsByCourseIdAsync(string courseId);
        Task<List<AttendanceRecord>> GetAllAttendanceAsync();
        Task<int> GetAttendanceCountBySessionAsync(Guid sessionId);
        Task<bool> RecordAttendanceAsync(AttendanceRecord record);
        Task EndSessionAsync(Guid sessionId);
        Task<Session> GetActiveSessionForInstructorAsync(string instructorId);
    }

}
