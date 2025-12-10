using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecureAttendance.API.Models
{
    public class Session
    {
        [Key]
        public Guid SessionID { get; set; }

        [Required]
        [StringLength(50)]
        public string CourseID { get; set; }

        [ForeignKey("CourseID")]
        public Course Course { get; set; }

        public DateTime SessionDate { get; set; }

        public TimeSpan StartTime { get; set; }

        public TimeSpan EndTime { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
