using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Services;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Controllers
{
    /// <summary>
    /// Mock FIDO2 endpoints for backend testing without real biometric devices
    /// These endpoints simulate FIDO2 registration and authentication
    /// </summary>
    [Route("api/mock-fido")]
    [ApiController]
    public class MockFidoController : ControllerBase
    {
        private readonly IMockFidoService _mockFidoService;

        public MockFidoController(IMockFidoService mockFidoService)
        {
            _mockFidoService = mockFidoService;
        }

        /// <summary>
        /// Register a mock FIDO2 credential for a student
        /// Use this to simulate biometric registration without a real device
        /// </summary>
        [HttpPost("register")]
        public async Task<IActionResult> RegisterMockCredential([FromBody] MockFidoRegisterRequest request)
        {
            try
            {
                var response = await _mockFidoService.RegisterMockCredentialAsync(
                    request.UserId, 
                    request.DeviceName);
                    
                return Ok(response);
            }
            catch (UserNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        /// <summary>
        /// Authenticate using a mock FIDO2 credential
        /// Returns a JWT token if successful
        /// </summary>
        [HttpPost("login")]
        public async Task<IActionResult> LoginWithMockCredential([FromBody] MockFidoLoginRequest request)
        {
            try
            {
                var token = await _mockFidoService.AuthenticateMockCredentialAsync(
                    request.UserId, 
                    request.CredentialId);
                    
                return Ok(new { token });
            }
            catch (UserNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        /// <summary>
        /// Get information about mock FIDO2 testing
        /// </summary>
        [HttpGet("info")]
        public IActionResult GetInfo()
        {
            return Ok(new
            {
                message = "Mock FIDO2 Testing Endpoints",
                description = "These endpoints simulate FIDO2/WebAuthn without requiring real biometric devices",
                endpoints = new
                {
                    register = new
                    {
                        method = "POST",
                        path = "/api/mock-fido/register",
                        body = new
                        {
                            userId = "STU001",
                            deviceName = "Mock Device"
                        }
                    },
                    login = new
                    {
                        method = "POST",
                        path = "/api/mock-fido/login",
                        body = new
                        {
                            userId = "STU001",
                            credentialId = "base64_credential_from_registration"
                        }
                    }
                },
                note = "This is for DEVELOPMENT/TESTING only. Real FIDO2 uses actual biometric devices."
            });
        }
    }
}
