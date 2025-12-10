using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SecureAttendance.API.Data;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Controllers
{
    [Route("api/users")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UserController(ApplicationDbContext context)
        {
            _context = context;
        }

        
        [HttpPost("register")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RegisterUser([FromBody] RegisterUserRequest request)
        {
            // Check if user already exists
            if (await _context.Users.AnyAsync(u => u.UserID == request.UserID))
            {
                return BadRequest(new { error = "User ID already exists" });
            }

            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                return BadRequest(new { error = "Email already exists" });
            }

            // Validate role
            if (!new[] { "Student", "Doctor", "Admin" }.Contains(request.Role))
            {
                return BadRequest(new { error = "Invalid role. Must be Student, Doctor, or Admin" });
            }

            string hashedPassword = null;
            string salt = null;

            // Only Doctor and Admin need passwords (Students use FIDO2)
            if (request.Role != "Student")
            {
                if (string.IsNullOrEmpty(request.Password))
                {
                    return BadRequest(new { error = "Password is required for Doctor and Admin roles" });
                }

                hashedPassword = HashPassword(request.Password, out salt);
            }

            var user = new User
            {
                UserID = request.UserID,
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                Role = request.Role,
                HashedPassword = hashedPassword,
                Salt = salt,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "User registered successfully",
                userId = user.UserID,
                email = user.Email,
                role = user.Role,
                note = user.Role == "Student" ? "Student must register FIDO2 credential to login" : "User can login with email and password"
            });
        }

        /// <summary>
        /// Get all users (Admin only)
        /// </summary>
        ///
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Select(u => new
                {
                    u.UserID,
                    u.FirstName,
                    u.LastName,
                    u.Email,
                    u.Role,
                    u.IsActive,
                    HasPassword = !string.IsNullOrEmpty(u.HashedPassword)
                })
                .ToListAsync();

            return Ok(users);
        }

        /// <summary>
        /// Get user by ID
        /// </summary>
        [HttpGet("{userId}")]
        [Authorize]
        public async Task<IActionResult> GetUser(string userId)
        {
            var user = await _context.Users.FindAsync(userId);
            
            if (user == null)
                return NotFound(new { error = "User not found" });

            return Ok(new
            {
                user.UserID,
                user.FirstName,
                user.LastName,
                user.Email,
                user.Role,
                user.IsActive
            });
        }

        private string HashPassword(string password, out string salt)
        {
            byte[] saltBytes = new byte[32];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(saltBytes);
            }
            salt = Convert.ToBase64String(saltBytes);

            using var hmac = new HMACSHA256(saltBytes);
            byte[] hashBytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashBytes);
        }
    }
}
