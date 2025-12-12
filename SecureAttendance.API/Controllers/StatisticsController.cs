using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.Services;

namespace SecureAttendance.API.Controllers
{
    [Route("api/statistics")]
    [ApiController]
    public class StatisticsController : ControllerBase
    {
        private readonly IStatisticsService _statisticsService;

        public StatisticsController(IStatisticsService statisticsService)
        {
            _statisticsService = statisticsService;
        }

        [HttpGet("admin")]
        public async Task<IActionResult> GetAdminStatistics()
        {
            try
            {
                var stats = await _statisticsService.GetAdminStatisticsAsync();
                return Ok(stats);
            }
            catch (System.Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("professor/{professorId}")]
        public async Task<IActionResult> GetProfessorStatistics(string professorId)
        {
            try
            {
                var stats = await _statisticsService.GetProfessorStatisticsAsync(professorId);
                return Ok(stats);
            }
            catch (System.Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("student/{studentId}")]
        public async Task<IActionResult> GetStudentStatistics(string studentId)
        {
            try
            {
                var stats = await _statisticsService.GetStudentStatisticsAsync(studentId);
                return Ok(stats);
            }
            catch (System.Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        [HttpGet("course/{courseId}")]
        [Authorize(Roles = "Admin,Professor")]
        public async Task<IActionResult> GetCourseStatistics(string courseId)
        {
            var stats = await _statisticsService.GetCourseAttendanceStatisticsAsync(courseId);
            if (stats == null) return NotFound("Course not found");
            return Ok(stats);
        }

        [HttpGet("student/{studentId}/summary")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetStudentSummary(string studentId)
        {
            var stats = await _statisticsService.GetStudentAttendanceSummaryAsync(studentId);
            return Ok(stats);
        }
    }
}
