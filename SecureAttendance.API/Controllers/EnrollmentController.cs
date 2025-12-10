using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.Data;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Controllers
{
    [Route("api/enrollments")]
    [ApiController]
    public class EnrollmentController : ControllerBase
    {
        private readonly ICourseEnrollmentRepository _enrollmentRepository;
        private readonly ApplicationDbContext _context;

        public EnrollmentController(ICourseEnrollmentRepository enrollmentRepository, ApplicationDbContext context)
        {
            _enrollmentRepository = enrollmentRepository;
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreateEnrollment([FromBody] CreateEnrollmentRequest request)
        {
            try
            {
                // Check if already enrolled
                var exists = await _enrollmentRepository.IsStudentEnrolledAsync(request.StudentID, request.CourseID);
                if (exists)
                {
                    return BadRequest(new { error = "Student is already enrolled in this course" });
                }

                var enrollment = new CourseEnrollment
                {
                    StudentID = request.StudentID,
                    CourseID = request.CourseID,
                    EnrollmentDate = DateTime.UtcNow
                };

                var success = await _enrollmentRepository.CreateEnrollmentAsync(enrollment);
                if (success)
                {
                    return Ok(new { message = "Enrollment created successfully", enrollmentId = enrollment.EnrollmentID });
                }

                return BadRequest(new { error = "Failed to create enrollment" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("student/{studentId}")]
        public async Task<IActionResult> GetStudentEnrollments(string studentId)
        {
            try
            {
                var enrollments = await _enrollmentRepository.GetEnrollmentsByStudentAsync(studentId);
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetCourseEnrollments(string courseId)
        {
            try
            {
                var enrollments = await _enrollmentRepository.GetEnrollmentsByCourseAsync(courseId);
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpDelete("{enrollmentId}")]
        public async Task<IActionResult> DeleteEnrollment(int enrollmentId)
        {
            try
            {
                var success = await _enrollmentRepository.DeleteEnrollmentAsync(enrollmentId);
                if (success)
                {
                    return Ok(new { message = "Enrollment removed successfully" });
                }

                return NotFound(new { error = "Enrollment not found" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }

    public class CreateEnrollmentRequest
    {
        public string StudentID { get; set; }
        public string CourseID { get; set; }
    }
}
