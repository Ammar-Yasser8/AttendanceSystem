using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SecureAttendance.API.Models
{
    public class Course
    {
        [Key]
        [StringLength(50)]
        public string CourseID { get; set; }

        [Required]
        [StringLength(255)]
        public string CourseName { get; set; }

        public string? Description { get; set; }

        [Required]
        [StringLength(50)]
        public string InstructorID { get; set; }

        [ForeignKey("InstructorID")]
        public User Instructor { get; set; }
    }
}
