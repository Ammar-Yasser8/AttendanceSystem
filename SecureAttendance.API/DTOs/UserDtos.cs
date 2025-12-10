using System.ComponentModel.DataAnnotations;

namespace SecureAttendance.API.DTOs
{
    public class RegisterUserRequest
    {
        [Required]
        [StringLength(50)]
        public string UserID { get; set; }

        [Required]
        [StringLength(100)]
        public string FirstName { get; set; }

        [Required]
        [StringLength(100)]
        public string LastName { get; set; }

        [Required]
        [EmailAddress]
        [StringLength(255)]
        public string Email { get; set; }

        [Required]
        public string Role { get; set; } // Student, Doctor, Admin

        // Only for Doctor/Admin - Students use FIDO2
        public string Password { get; set; }
    }
}
