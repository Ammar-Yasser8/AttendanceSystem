using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Services;

namespace SecureAttendance.API.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> TraditionalLogin([FromBody] LoginRequest request)
        {
            var token = await _authService.TraditionalLoginAsync(request.Email, request.Password);
            return Ok(new { Token = token });
        }
    }
}
