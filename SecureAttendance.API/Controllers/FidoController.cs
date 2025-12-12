using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading; // Added
using System.Threading.Tasks;
using Fido2NetLib;
using Fido2NetLib.Objects;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using SecureAttendance.API.Data;
using SecureAttendance.API.Models;
using SecureAttendance.API.Services;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Controllers
{
    [Route("api/fido")]
    [ApiController]
    public class FidoController : ControllerBase
    {
        // private readonly IFido2 _fido2; // Removed injection
        private readonly IFidoRepository _fidoRepository;
        private readonly ApplicationDbContext _context;
        private readonly IMemoryCache _memoryCache;
        private readonly JwtTokenGenerator _jwtTokenGenerator;
        private readonly IConfiguration _configuration;

        public FidoController(
            // IFido2 fido2,
            IFidoRepository fidoRepository,
            ApplicationDbContext context,
            IMemoryCache memoryCache,
            JwtTokenGenerator jwtTokenGenerator,
            IConfiguration configuration)
        {
            // _fido2 = fido2;
            _fidoRepository = fidoRepository;
            _context = context;
            _memoryCache = memoryCache;
            _jwtTokenGenerator = jwtTokenGenerator;
            _configuration = configuration;
        }


        private IFido2 GetFido2Instance()
        {
            var requestOrigin = Request.Headers["Origin"].ToString();
            var allowedOrigins = _configuration.GetSection("AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();

            // Normalize origin (remove trailing slash if present for comparison flexibility, though exact match is better for security)
            // But usually browsers send exact origin without trailing slash.
            
            if (!allowedOrigins.Contains(requestOrigin) && !allowedOrigins.Contains(requestOrigin + "/")) 
            {
                 // Fallback or throw? For strict security, we should probably throw or return null, 
                 // but let's try to match logic. If unknown origin, we might assume it's invalid.
                 // However, for localhost/development sometimes ports change. 
                 // Let's rely on the config "AllowedOrigins" as the source of truth.
                 // If not found, default to the first one or throw.
                 
                 // If the origin is not allowed, Fido2NetLib checks it internally anyway if we pass the set of origins.
            }

            // Extract domain from origin
            // e.g. https://localhost:5001 -> localhost
            // e.g. https://attendancesys.runasp.net -> attendancesys.runasp.net
            
            var domain = "";
            try {
                var uri = new Uri(requestOrigin);
                domain = uri.Host;
            } catch {
                domain = "localhost"; // Fallback
            }

            var fidoConfig = new Fido2Configuration
            {
                ServerDomain = domain,
                ServerName = "Secure Attendance",
                Origins = new HashSet<string>(allowedOrigins),
                TimestampDriftTolerance = 300000
            };

            return new Fido2(fidoConfig);
        }

        [HttpPost("makeCredentialOptions")]
        public async Task<IActionResult> MakeCredentialOptions([FromBody] MakeCredentialOptionsRequest request)
        {
            try
            {
                var user = await _context.Users.FirstOrDefaultAsync(u => u.UserID == request.UserId);
                if (user == null)
                    return NotFound(new { error = "User not found" });

                // Check if user already has fingerprint registered
                if (user.HasFingerprintRegistered)
                {
                    return BadRequest(new { error = "User already has a fingerprint registered. Cannot register again." });
                }

                var existingCredentials = await _fidoRepository.GetCredentialsByUserAsync(user.UserID);
                var excludeCredentials = existingCredentials
                    .Select(c => new PublicKeyCredentialDescriptor(c.CredentialID))
                    .ToList();

                var authenticatorSelection = new AuthenticatorSelection
                {
                    RequireResidentKey = false,
                    UserVerification = UserVerificationRequirement.Preferred
                };

                var exts = new AuthenticationExtensionsClientInputs() { };

                var userEntity = new Fido2User
                {
                    DisplayName = $"{user.FirstName} {user.LastName}",
                    Name = user.Email,
                    Id = Encoding.UTF8.GetBytes(user.UserID)
                };

                var fido2 = GetFido2Instance();
                var options = fido2.RequestNewCredential(
                    userEntity,
                    excludeCredentials,
                    authenticatorSelection,
                    AttestationConveyancePreference.None,
                    exts
                );

                var jsonOptions = options.ToJson();
                
                var cacheKey = $"fido2_reg_{user.UserID}";
                _memoryCache.Set(cacheKey, options, TimeSpan.FromMinutes(5));

                return Content(jsonOptions, "application/json");
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("makeCredential")]
        public async Task<IActionResult> MakeCredential([FromBody] MakeCredentialRequest request)
        {
            try
            {
                var cacheKey = $"fido2_reg_{request.UserId}";
                if (!_memoryCache.TryGetValue(cacheKey, out CredentialCreateOptions options))
                {
                    return BadRequest(new { error = "Registration session expired or invalid" });
                }

                var fido2 = GetFido2Instance();
                // Use implicit typing or simple lambda to avoid explicit delegate type issues
                var success = await fido2.MakeNewCredentialAsync(
                    request.AttestationResponse,
                    options,
                    async (args, cancellationToken) =>
                    {
                        var exists = await _fidoRepository.GetCredentialByIdAsync(args.CredentialId);
                        return exists == null;
                    }
                );

                var credential = new FingerprintTemplate
                {
                    UserID = request.UserId,
                    CredentialID = success.Result.CredentialId,
                    PublicKeyCOSE = success.Result.PublicKey,
                    SignCount = (int)success.Result.Counter,
                    AAGUID = success.Result.Aaguid,
                    CreatedAt = DateTime.UtcNow
                };

                await _fidoRepository.SaveNewCredentialAsync(credential);

                // Update user registration status
                var user = await _context.Users.FindAsync(request.UserId);
                if (user != null)
                {
                    user.HasFingerprintRegistered = true;
                    await _context.SaveChangesAsync();
                }

                _memoryCache.Remove(cacheKey);

                return Ok(success);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("assertionOptions")]
        public async Task<IActionResult> AssertionOptions([FromBody] AssertionOptionsRequest request)
        {
            try
            {
                 var existingCredentials = new List<PublicKeyCredentialDescriptor>();
                 
                 if (!string.IsNullOrEmpty(request.UserId))
                 {
                     var creds = await _fidoRepository.GetCredentialsByUserAsync(request.UserId);
                     existingCredentials = creds
                         .Select(c => new PublicKeyCredentialDescriptor(c.CredentialID))
                         .ToList();
                 }

                 var exts = new AuthenticationExtensionsClientInputs() { };

                 var fido2 = GetFido2Instance();
                 var options = fido2.GetAssertionOptions(
                     existingCredentials,
                     UserVerificationRequirement.Preferred,
                     exts
                 );

                 var cacheKey = $"fido2_auth_{request.UserId}";
                 _memoryCache.Set(cacheKey, options, TimeSpan.FromMinutes(5));

                 return Content(options.ToJson(), "application/json");
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("makeAssertion")]
        public async Task<IActionResult> MakeAssertion([FromBody] MakeAssertionRequest request)
        {
            try
            {
                var cacheKey = $"fido2_auth_{request.UserId}";
                 if (!_memoryCache.TryGetValue(cacheKey, out AssertionOptions options))
                {
                    return BadRequest(new { error = "Login session expired or invalid" });
                }
                
                var storedCredential = await _fidoRepository.GetCredentialByIdAsync(request.AssertionResponse.Id);
                if (storedCredential == null)
                    return BadRequest(new { error = "Unknown credential" });

                var fido2 = GetFido2Instance();
                var res = await fido2.MakeAssertionAsync(
                    request.AssertionResponse,
                    options,
                    storedCredential.PublicKeyCOSE,
                    (uint)storedCredential.SignCount,
                    async (args, cancellationToken) =>
                    {
                        return await Task.FromResult(true); 
                    }
                );

                await _fidoRepository.UpdateSignCountAsync(storedCredential.CredentialID, (int)res.Counter);

                _memoryCache.Remove(cacheKey);
                
                var user = await _context.Users.FirstOrDefaultAsync(u => u.UserID == request.UserId);
                if (user == null) return Unauthorized();

                var token = _jwtTokenGenerator.GenerateToken(user);

                return Ok(new { token, result = res });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("registration-status/{userId}")]
        public async Task<IActionResult> GetRegistrationStatus(string userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                    return NotFound(new { error = "User not found" });

                return Ok(new { hasRegistered = user.HasFingerprintRegistered });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }

    // DTOs for Controller
    public class MakeCredentialOptionsRequest
    {
        public string UserId { get; set; }
        public string DisplayName { get; set; }
    }

    public class MakeCredentialRequest
    {
        public string UserId { get; set; }
        public AuthenticatorAttestationRawResponse AttestationResponse { get; set; }
    }

    public class AssertionOptionsRequest
    {
        public string UserId { get; set; }
    }

    public class MakeAssertionRequest
    {
        public string UserId { get; set; }
        public AuthenticatorAssertionRawResponse AssertionResponse { get; set; }
    }
}
