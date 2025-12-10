using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public class AttendanceRepository : IAttendanceRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<AttendanceRepository> _logger;

        public AttendanceRepository(ApplicationDbContext context, ILogger<AttendanceRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<Session> StartNewSessionAsync(string courseId, string instructorId)
        {
            var session = new Session
            {
                SessionID = Guid.NewGuid(),
                CourseID = courseId,
                SessionDate = DateTime.UtcNow.Date,
                StartTime = DateTime.UtcNow.TimeOfDay,
                EndTime = DateTime.UtcNow.TimeOfDay.Add(TimeSpan.FromHours(2)), // Default 2 hours, logic can vary
                IsActive = true
            };

            _context.Sessions.Add(session);
            await _context.SaveChangesAsync();
            return session;
        }

        public async Task<Session> GetSessionByIdAsync(Guid sessionId)
        {
            return await _context.Sessions
                .Include(s => s.Course)
                .FirstOrDefaultAsync(s => s.SessionID == sessionId);
        }

        public async Task<bool> RecordAttendanceAsync(AttendanceRecord record)
        {
            try
            {
                // Check if already recorded
                var exists = await _context.AttendanceRecords
                    .AnyAsync(r => r.SessionID == record.SessionID && r.StudentID == record.StudentID);

                if (exists)
                {
                    return false; // Already attended
                }

                _context.AttendanceRecords.Add(record);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error recording attendance for student {StudentId} in session {SessionId}", record.StudentID, record.SessionID);
                return false;
            }
        }

        public async Task EndSessionAsync(Guid sessionId)
        {
            var session = await _context.Sessions.FindAsync(sessionId);
            if (session != null)
            {
                session.IsActive = false;
                await _context.SaveChangesAsync();
            }
        }
    }
}
