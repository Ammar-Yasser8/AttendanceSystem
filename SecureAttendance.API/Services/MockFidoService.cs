using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using SecureAttendance.API.Data;
using SecureAttendance.API.Models;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Services
{
    /// <summary>
    /// Mock FIDO2 service for backend testing without real biometric devices
    /// This simulates the FIDO2 flow for development and testing purposes
    /// </summary>
    public interface IMockFidoService
    {
        Task<MockFidoRegisterResponse> RegisterMockCredentialAsync(string userId, string deviceName);
        Task<string> AuthenticateMockCredentialAsync(string userId, string credentialId);
    }

    public class MockFidoService : IMockFidoService
    {
        private readonly IFidoRepository _fidoRepository;
        private readonly ApplicationDbContext _context;
        private readonly JwtTokenGenerator _tokenGenerator;

        public MockFidoService(
            IFidoRepository fidoRepository,
            ApplicationDbContext context,
            JwtTokenGenerator tokenGenerator)
        {
            _fidoRepository = fidoRepository;
            _context = context;
            _tokenGenerator = tokenGenerator;
        }

        public async Task<MockFidoRegisterResponse> RegisterMockCredentialAsync(string userId, string deviceName)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new UserNotFoundException($"User {userId} not found");

            // Generate mock credential data
            var credentialId = GenerateRandomBytes(32);
            var publicKey = GenerateRandomBytes(65); // Mock public key
            var aaguid = Guid.NewGuid();

            var template = new FingerprintTemplate
            {
                UserID = userId,
                CredentialID = credentialId,
                PublicKeyCOSE = publicKey,
                AAGUID = aaguid,
                SignCount = 0,
                CreatedAt = DateTime.UtcNow
            };

            var success = await _fidoRepository.SaveNewCredentialAsync(template);
            
            if (!success)
                throw new Exception("Failed to save mock credential");

            return new MockFidoRegisterResponse
            {
                UserId = userId,
                CredentialId = Convert.ToBase64String(credentialId),
                DeviceName = deviceName,
                Message = "Mock FIDO2 credential registered successfully. Use the CredentialId for login."
            };
        }

        public async Task<string> AuthenticateMockCredentialAsync(string userId, string credentialId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new UserNotFoundException($"User {userId} not found");

            var credentialIdBytes = Convert.FromBase64String(credentialId);
            var credential = await _fidoRepository.GetCredentialByIdAsync(credentialIdBytes);

            if (credential == null)
                throw new Exception("Credential not found. Please register first.");

            if (credential.UserID != userId)
                throw new Exception("Credential does not belong to this user");

            // Increment sign count (replay attack prevention)
            var newSignCount = credential.SignCount + 1;
            await _fidoRepository.UpdateSignCountAsync(credentialIdBytes, newSignCount);

            // Generate JWT token
            return _tokenGenerator.GenerateToken(user);
        }

        private byte[] GenerateRandomBytes(int length)
        {
            byte[] bytes = new byte[length];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(bytes);
            }
            return bytes;
        }
    }

    public class MockFidoRegisterResponse
    {
        public string UserId { get; set; }
        public string CredentialId { get; set; }
        public string DeviceName { get; set; }
        public string Message { get; set; }
    }
}
