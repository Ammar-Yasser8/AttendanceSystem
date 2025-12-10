using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Services;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Controllers
{
    [Route("api/attendance")]
    [ApiController]
    [Authorize(Roles = "Student")]
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceService _attendanceService;

        public AttendanceController(IAttendanceService attendanceService)
        {
            _attendanceService = attendanceService;
        }

        [HttpPost("submit")]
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
    }
}
