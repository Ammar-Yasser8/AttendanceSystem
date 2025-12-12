using System;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.Services;

namespace SecureAttendance.API.Controllers
{
    [Route("api/sessions")]
    [ApiController]
    [Authorize(Roles = "Doctor")]
    public class SessionController : ControllerBase
    {
        private readonly ISessionService _sessionService;

        public SessionController(ISessionService sessionService)
        {
            _sessionService = sessionService;
        }

        [HttpPost("start/{courseId}")]
        public async Task<IActionResult> StartSession(string courseId)
        {
            var instructorId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(instructorId))
            {
                return Unauthorized();
            }

            try
            {
                var session = await _sessionService.StartSessionAsync(courseId, instructorId);
                return Ok(session);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("active")]
        public async Task<IActionResult> GetActiveSession()
        {
            var instructorId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(instructorId))
            {
                return Unauthorized();
            }

            try
            {
                var session = await _sessionService.GetActiveSessionAsync(instructorId);
                if (session == null)
                {
                    return NoContent();
                }
                return Ok(session);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{sessionId}/qr")]
        public IActionResult GetQrToken(Guid sessionId)
        {
            try
            {
                var token = _sessionService.GenerateQrToken(sessionId);
                return Ok(new { QrToken = token });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("{sessionId}/end")]
        public async Task<IActionResult> EndSession(Guid sessionId)
        {
            try
            {
                await _sessionService.EndSessionAsync(sessionId);
                return Ok(new { Message = "Session ended" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{sessionId}/attendance")]
        public async Task<IActionResult> GetSessionAttendance(Guid sessionId)
        {
            try
            {
                var records = await _sessionService.GetSessionAttendanceAsync(sessionId);
                
                var result = records.Select(r => new 
                {
                    r.StudentID,
                    StudentName = r.Student != null ? $"{r.Student.FirstName} {r.Student.LastName}" : "Unknown",
                    r.CheckInTime,
                    r.ValidationMethod
                });

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetSessionsByCourse(string courseId)
        {
            try
            {
                var sessions = await _sessionService.GetSessionsByCourseIdAsync(courseId);
                return Ok(sessions);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
