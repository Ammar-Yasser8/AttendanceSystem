using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SecureAttendance.API.Data;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly JwtTokenGenerator _tokenGenerator;
        private readonly ApplicationDbContext _context;

        public AuthService(JwtTokenGenerator tokenGenerator, ApplicationDbContext context)
        {
            _tokenGenerator = tokenGenerator;
            _context = context;
        }

        public async Task<string> TraditionalLoginAsync(string email, string password)
        {
            // Find user by email
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            
            if (user == null)
                throw new UserNotFoundException("Invalid email or password");

            // Verify password
            if (string.IsNullOrEmpty(user.HashedPassword) || string.IsNullOrEmpty(user.Salt))
                throw new UserNotFoundException("Invalid email or password");

            if (!VerifyPassword(password, user.HashedPassword, user.Salt))
                throw new UserNotFoundException("Invalid email or password");

            // Generate and return real JWT token
            return _tokenGenerator.GenerateToken(user);
        }

        private bool VerifyPassword(string password, string storedHash, string storedSalt)
        {
            try
            {
                var saltBytes = Convert.FromBase64String(storedSalt);
                using var hmac = new HMACSHA256(saltBytes);
                var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
                var computedHashString = Convert.ToBase64String(computedHash);
                
                return computedHashString == storedHash;
            }
            catch
            {
                return false;
            }
        }
    }
}
