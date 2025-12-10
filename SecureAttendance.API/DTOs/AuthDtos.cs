using System.ComponentModel.DataAnnotations;

namespace SecureAttendance.API.DTOs
{
    // Existing DTOs
    public class RegisterStartRequest
    {
        [Required]
        public string UserId { get; set; }
    }

    public class LoginRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }
    }

    public class FidoLoginStartRequest
    {
        [Required]
        public string UserId { get; set; }
    }
    
    public class AttendanceSubmitRequest
    {
        [Required]
        public string QrTokenPayload { get; set; }
        
        [Required]
        public string QrTokenSignature { get; set; }
    }

    // Mock FIDO2 DTOs for Testing
    public class MockFidoRegisterRequest
    {
        [Required]
        public string UserId { get; set; }
        
        [Required]
        public string DeviceName { get; set; } // e.g., "iPhone 12", "Samsung Galaxy"
    }

    public class MockFidoLoginRequest
    {
        [Required]
        public string UserId { get; set; }
        
        [Required]
        public string CredentialId { get; set; } // From registration response
    }
}
