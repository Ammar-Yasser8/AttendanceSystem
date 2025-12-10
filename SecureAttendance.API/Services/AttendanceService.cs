using System;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using SecureAttendance.API.Data;
using SecureAttendance.API.Models;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Services
{
    public class AttendanceService : IAttendanceService
    {
        private readonly IAttendanceRepository _attendanceRepository;
        private readonly ICourseEnrollmentRepository _enrollmentRepository;
        private readonly IConfiguration _configuration;

        public AttendanceService(IAttendanceRepository attendanceRepository, ICourseEnrollmentRepository enrollmentRepository, IConfiguration configuration)
        {
            _attendanceRepository = attendanceRepository;
            _enrollmentRepository = enrollmentRepository;
            _configuration = configuration;
        }

        public async Task<bool> SubmitAttendanceAsync(string studentId, string qrTokenPayload, string qrTokenSignature)
        {
            // 1. Integrity Check
            var secretKey = _configuration["QrSecretKey"] ?? "DefaultSecretKeyForDevOnly12345";
            var keyBytes = Encoding.UTF8.GetBytes(secretKey);
            var payloadBytes = Encoding.UTF8.GetBytes(qrTokenPayload);

            using var hmac = new HMACSHA256(keyBytes);
            var computedHash = hmac.ComputeHash(payloadBytes);
            var computedSignature = Convert.ToBase64String(computedHash);

            if (computedSignature != qrTokenSignature)
            {
                throw new InvalidQrSignatureException("Invalid QR Token Signature");
            }

            // 2. Time Check
            using var doc = JsonDocument.Parse(qrTokenPayload);
            var root = doc.RootElement;
            
            if (!root.TryGetProperty("ts", out var tsElement) || !root.TryGetProperty("sid", out var sidElement))
            {
                throw new Exception("Invalid QR Token Format");
            }

            long timestamp = tsElement.GetInt64();
            Guid sessionId = Guid.Parse(sidElement.GetString());

            var currentTimestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            if (Math.Abs(currentTimestamp - timestamp) > 30) // 30 seconds window
            {
                throw new ExpiredQrTokenException("QR Token Expired");
            }

            // 3. Session Check
            var session = await _attendanceRepository.GetSessionByIdAsync(sessionId);
            if (session == null || !session.IsActive)
            {
                throw new Exception("Session is not active or does not exist");
            }

            // 3.5 Auto-Enrollment Check
            var isEnrolled = await _enrollmentRepository.IsStudentEnrolledAsync(studentId, session.CourseID);
            if (!isEnrolled)
            {
                var enrollment = new CourseEnrollment
                {
                    StudentID = studentId,
                    CourseID = session.CourseID,
                    EnrollmentDate = DateTime.UtcNow
                };
                await _enrollmentRepository.CreateEnrollmentAsync(enrollment);
            }

            // 4. Record Attendance
            var record = new AttendanceRecord
            {
                SessionID = sessionId,
                StudentID = studentId,
                CheckInTime = DateTime.UtcNow,
                ValidationMethod = "FIDO2_QR"
            };

            return await _attendanceRepository.RecordAttendanceAsync(record);
        }
    }
}
