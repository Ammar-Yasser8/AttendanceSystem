using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Services
{
    public interface ISessionService
    {
        Task<Session> StartSessionAsync(string courseId, string instructorId);
        string GenerateQrToken(Guid sessionId);
        Task<List<AttendanceRecord>> GetSessionAttendanceAsync(Guid sessionId);
        Task EndSessionAsync(Guid sessionId);
        Task<Session> GetActiveSessionAsync(string instructorId);
        Task<List<Session>> GetSessionsByCourseIdAsync(string courseId);
    }
}
