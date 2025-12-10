using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecureAttendance.API.Models
{
    public class FingerprintTemplate
    {
        [Key]
        public int TemplateID { get; set; }

        [Required]
        [StringLength(50)]
        public string UserID { get; set; }

        [ForeignKey("UserID")]
        public User User { get; set; }

        [Required]
        public byte[] CredentialID { get; set; }

        [Required]
        public byte[] PublicKeyCOSE { get; set; }

        public Guid AAGUID { get; set; }

        public int SignCount { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
