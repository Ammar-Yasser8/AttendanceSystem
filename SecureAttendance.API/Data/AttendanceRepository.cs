using System;
using System.Collections.Generic;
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
                EndTime = DateTime.UtcNow.AddHours(2).TimeOfDay, // Default 2 hours, handles day overflow correctly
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

        public async Task<List<AttendanceRecord>> GetAttendanceBySessionIdAsync(Guid sessionId)
        {
            return await _context.AttendanceRecords
                .Include(a => a.Student)
                .Where(a => a.SessionID == sessionId)
                .ToListAsync();
        }

        public async Task<List<AttendanceRecord>> GetAttendanceByStudentIdAsync(string studentId)
        {
            return await _context.AttendanceRecords
                .Include(a => a.Session)
                    .ThenInclude(s => s.Course)
                .Where(a => a.StudentID == studentId)
                .OrderByDescending(a => a.CheckInTime)
                .ToListAsync();
        }

        public async Task<List<AttendanceRecord>> GetAttendanceByStudentAndCourseAsync(string studentId, string courseId)
        {
            return await _context.AttendanceRecords
                .Include(a => a.Session)
                    .ThenInclude(s => s.Course)
                .Where(a => a.StudentID == studentId && a.Session.CourseID == courseId)
                .ToListAsync();
        }

        public async Task<List<Session>> GetSessionsByCourseIdAsync(string courseId)
        {
            return await _context.Sessions
                .Where(s => s.CourseID == courseId)
                .OrderByDescending(s => s.SessionDate)
                .ThenByDescending(s => s.StartTime)
                .ToListAsync();
        }

        public async Task<List<AttendanceRecord>> GetAllAttendanceAsync()
        {
            return await _context.AttendanceRecords
                .Include(a => a.Student)
                .Include(a => a.Session)
                    .ThenInclude(s => s.Course)
                .OrderByDescending(a => a.CheckInTime)
                .ToListAsync();
        }

        public async Task<int> GetAttendanceCountBySessionAsync(Guid sessionId)
        {
            return await _context.AttendanceRecords
                .Where(a => a.SessionID == sessionId)
                .CountAsync();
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
        public async Task<Session> GetActiveSessionForInstructorAsync(string instructorId)
        {
            return await _context.Sessions
                .Include(s => s.Course)
                .Where(s => s.Course.InstructorID == instructorId && s.IsActive)
                .OrderByDescending(s => s.SessionDate)
                .ThenByDescending(s => s.StartTime)
                .FirstOrDefaultAsync();
        }
    }

}
