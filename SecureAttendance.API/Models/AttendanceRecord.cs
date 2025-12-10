using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecureAttendance.API.Models
{
    public class AttendanceRecord
    {
        [Key]
        public int AttendanceID { get; set; }

        public Guid SessionID { get; set; }

        [ForeignKey("SessionID")]
        public Session Session { get; set; }

        [Required]
        [StringLength(50)]
        public string StudentID { get; set; }

        [ForeignKey("StudentID")]
        public User Student { get; set; }

        public DateTime CheckInTime { get; set; }

        [Required]
        [StringLength(50)]
        public string ValidationMethod { get; set; } = "FIDO2_QR";
    }
}
