using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public class CourseEnrollmentRepository : ICourseEnrollmentRepository
    {
        private readonly ApplicationDbContext _context;

        public CourseEnrollmentRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<CourseEnrollment> GetEnrollmentByIdAsync(int enrollmentId)
        {
            return await _context.CourseEnrollments
                .Include(e => e.Student)
                .Include(e => e.Course)
                .FirstOrDefaultAsync(e => e.EnrollmentID == enrollmentId);
        }

        public async Task<List<CourseEnrollment>> GetEnrollmentsByStudentAsync(string studentId)
        {
            return await _context.CourseEnrollments
                .Include(e => e.Course)
                    .ThenInclude(c => c.Instructor)
                .Where(e => e.StudentID == studentId)
                .OrderBy(e => e.EnrollmentDate)
                .ToListAsync();
        }

        public async Task<List<CourseEnrollment>> GetEnrollmentsByCourseAsync(string courseId)
        {
            return await _context.CourseEnrollments
                .Include(e => e.Student)
                .Where(e => e.CourseID == courseId)
                .OrderBy(e => e.Student.LastName)
                .ThenBy(e => e.Student.FirstName)
                .ToListAsync();
        }

        public async Task<bool> IsStudentEnrolledAsync(string studentId, string courseId)
        {
            return await _context.CourseEnrollments
                .AnyAsync(e => e.StudentID == studentId && e.CourseID == courseId);
        }

        public async Task<bool> CreateEnrollmentAsync(CourseEnrollment enrollment)
        {
            try
            {
                _context.CourseEnrollments.Add(enrollment);
                await _context.SaveChangesAsync();
                return true;
            }
            catch
            {
                return false;
            }
        }

        public async Task<bool> DeleteEnrollmentAsync(int enrollmentId)
        {
            try
            {
                var enrollment = await _context.CourseEnrollments.FindAsync(enrollmentId);
                if (enrollment == null) return false;

                _context.CourseEnrollments.Remove(enrollment);
                await _context.SaveChangesAsync();
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}
