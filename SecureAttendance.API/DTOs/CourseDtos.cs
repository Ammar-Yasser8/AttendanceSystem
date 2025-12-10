using System.ComponentModel.DataAnnotations;

namespace SecureAttendance.API.DTOs
{
    // Course DTOs
    public class CreateCourseRequest
    {
        [Required]
        [StringLength(50)]
        public string CourseID { get; set; }

        [Required]
        [StringLength(255)]
        public string CourseName { get; set; }

        public string Description { get; set; }

        [Required]
        public string InstructorID { get; set; }
    }

    public class UpdateCourseRequest
    {
        [StringLength(255)]
        public string CourseName { get; set; }

        public string Description { get; set; }

        public string ? InstructorID { get; set; }
    }
}
