using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecureAttendance.API.Models
{
    public class CourseEnrollment
    {
        [Key]
        public int EnrollmentID { get; set; }

        [Required]
        [StringLength(50)]
        public string StudentID { get; set; }

        [ForeignKey("StudentID")]
        public User Student { get; set; }

        [Required]
        [StringLength(50)]
        public string CourseID { get; set; }

        [ForeignKey("CourseID")]
        public Course Course { get; set; }

        public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
    }
}
