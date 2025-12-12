using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.Data;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Services;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Controllers
{
    [Route("api/attendance")]
    [ApiController]
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceService _attendanceService;
        private readonly IAttendanceRepository _attendanceRepository;

        public AttendanceController(IAttendanceService attendanceService, IAttendanceRepository attendanceRepository)
        {
            _attendanceService = attendanceService;
            _attendanceRepository = attendanceRepository;
        }

        [HttpPost("submit")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> SubmitAttendance([FromBody] AttendanceSubmitRequest request)
        {
            var studentId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(studentId))
            {
                return Unauthorized();
            }

            try
            {
                var success = await _attendanceService.SubmitAttendanceAsync(studentId, request.QrTokenPayload, request.QrTokenSignature);
                if (success)
                {
                    return Ok(new { Message = "Attendance recorded successfully" });
                }
                else
                {
                    return BadRequest("Attendance recording failed (possibly already recorded)");
                }
            }
            catch (ExpiredQrTokenException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (InvalidQrSignatureException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("student/{studentId}")]
        public async Task<IActionResult> GetStudentAttendance(string studentId)
        {
            try
            {
                var records = await _attendanceRepository.GetAttendanceByStudentIdAsync(studentId);
                var response = records.Select(r => new
                {
                    attendanceId = r.AttendanceID,
                    sessionId = r.SessionID,
                    courseName = r.Session?.Course?.CourseName ?? "N/A",
                    courseId = r.Session?.CourseID ?? "N/A",
                    checkInTime = r.CheckInTime,
                    validationMethod = r.ValidationMethod,
                    sessionDate = r.Session?.SessionDate
                });
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("student/{studentId}/course/{courseId}")]
        public async Task<IActionResult> GetStudentCourseAttendance(string studentId, string courseId)
        {
            try
            {
                var records = await _attendanceRepository.GetAttendanceByStudentAndCourseAsync(studentId, courseId);
                var response = records.Select(r => new
                {
                    attendanceId = r.AttendanceID,
                    sessionId = r.SessionID,
                    courseName = r.Session?.Course?.CourseName ?? "N/A",
                    checkInTime = r.CheckInTime,
                    validationMethod = r.ValidationMethod,
                    sessionDate = r.Session?.SessionDate
                });
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }



        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllAttendance()
        {
            try
            {
                var records = await _attendanceService.GetAllAttendanceAsync();
                var response = records.Select(r => new
                {
                    attendanceId = r.AttendanceID,
                    sessionId = r.SessionID,
                    studentId = r.StudentID,
                    studentName = r.Student != null ? $"{r.Student.FirstName} {r.Student.LastName}" : "Unknown",
                    courseName = r.Session?.Course?.CourseName ?? "N/A",
                    courseId = r.Session?.CourseID ?? "N/A",
                    checkInTime = r.CheckInTime,
                    validationMethod = r.ValidationMethod,
                    sessionDate = r.Session?.SessionDate
                });
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

    }
}

