using System;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public interface IAttendanceRepository
    {
        Task<Session> StartNewSessionAsync(string courseId, string instructorId);
        Task<Session> GetSessionByIdAsync(Guid sessionId);
        Task<bool> RecordAttendanceAsync(AttendanceRecord record);
        Task EndSessionAsync(Guid sessionId);
    }
}
