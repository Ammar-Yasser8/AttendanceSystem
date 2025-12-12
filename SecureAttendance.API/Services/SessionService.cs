using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using SecureAttendance.API.Data;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Services
{
    public class SessionService : ISessionService
    {
        private readonly IAttendanceRepository _attendanceRepository;
        private readonly IConfiguration _configuration;

        public SessionService(IAttendanceRepository attendanceRepository, IConfiguration configuration)
        {
            _attendanceRepository = attendanceRepository;
            _configuration = configuration;
        }

        public async Task<Session> StartSessionAsync(string courseId, string instructorId)
        {
            return await _attendanceRepository.StartNewSessionAsync(courseId, instructorId);
        }

        public string GenerateQrToken(Guid sessionId)
        {
            var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            var payloadObj = new { sid = sessionId, ts = timestamp };
            var payloadJson = JsonSerializer.Serialize(payloadObj);
            var payloadBytes = Encoding.UTF8.GetBytes(payloadJson);

            var secretKey = _configuration["QrSecretKey"] ?? "DefaultSecretKeyForDevOnly12345";
            var keyBytes = Encoding.UTF8.GetBytes(secretKey);

            using var hmac = new HMACSHA256(keyBytes);
            var signatureBytes = hmac.ComputeHash(payloadBytes);
            var signature = Convert.ToBase64String(signatureBytes);

            // Return payload and signature separated by a dot or similar, or just return a JSON containing both
            // The plan says "Returns the payload + signature string".
            // I'll return a JSON string containing both to be easily parsed by the client.
            // Or better, return "payload.signature" format.
            return $"{Convert.ToBase64String(payloadBytes)}.{signature}";
        }

        public async Task<List<AttendanceRecord>> GetSessionAttendanceAsync(Guid sessionId)
        {
            return await _attendanceRepository.GetAttendanceBySessionIdAsync(sessionId);
        }

        public async Task EndSessionAsync(Guid sessionId)
        {
            await _attendanceRepository.EndSessionAsync(sessionId);
        }

        public async Task<Session> GetActiveSessionAsync(string instructorId)
        {
            return await _attendanceRepository.GetActiveSessionForInstructorAsync(instructorId);
        }

        public async Task<List<Session>> GetSessionsByCourseIdAsync(string courseId)
        {
            return await _attendanceRepository.GetSessionsByCourseIdAsync(courseId);
        }
    }
}
