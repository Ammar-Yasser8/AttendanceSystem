using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecureAttendance.API.Models
{
    public class User
    {
        [Key]
        [StringLength(50)]
        public string UserID { get; set; } // Student ID, Employee ID, etc.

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
        [StringLength(50)]
        public string Role { get; set; } // Student, Doctor, Admin

        [StringLength(255)]
        public string? HashedPassword { get; set; }

        [StringLength(100)]
        public string? Salt { get; set; }

        public bool IsActive { get; set; } = true;

        public bool HasFingerprintRegistered { get; set; } = false;
    }
}
