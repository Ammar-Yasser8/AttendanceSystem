using System;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Services
{
    public interface ISessionService
    {
        Task<Session> StartSessionAsync(string courseId, string instructorId);
        string GenerateQrToken(Guid sessionId);
        Task EndSessionAsync(Guid sessionId);
    }
}
