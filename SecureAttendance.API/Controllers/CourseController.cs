using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SecureAttendance.API.Data;
using SecureAttendance.API.DTOs;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Controllers
{
    [Route("api/courses")]
    [ApiController]
    public class CourseController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CourseController(ApplicationDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetAllCourses()
        {
            var courses = await _context.Courses
                .Include(c => c.Instructor)
                .Select(c => new
                {
                    c.CourseID,
                    c.CourseName,
                    c.Description,
                    c.InstructorID,
                    InstructorName = c.Instructor.FirstName + " " + c.Instructor.LastName
                })
                .ToListAsync();

            return Ok(courses);
        }

       
        [HttpGet("{courseId}")]
        public async Task<IActionResult> GetCourse(string courseId)
        {
            var course = await _context.Courses
                .Include(c => c.Instructor)
                .Where(c => c.CourseID == courseId)
                .Select(c => new
                {
                    c.CourseID,
                    c.CourseName,
                    c.Description,
                    c.InstructorID,
                    InstructorName = c.Instructor.FirstName + " " + c.Instructor.LastName,
                    InstructorEmail = c.Instructor.Email
                })
                .FirstOrDefaultAsync();

            if (course == null)
                return NotFound(new { error = "Course not found" });

            return Ok(course);
        }

        
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCourse([FromBody] CreateCourseRequest request)
        {
            if (await _context.Courses.AnyAsync(c => c.CourseID == request.CourseID))
                return BadRequest(new { error = "Course ID already exists" });

            var instructor = await _context.Users.FindAsync(request.InstructorID);
            if (instructor == null)
                return BadRequest(new { error = "Instructor not found" });

            if (instructor.Role != "Doctor" && instructor.Role != "Admin")
                return BadRequest(new { error = "Instructor must be a Doctor or Admin" });

            var course = new Course
            {
                CourseID = request.CourseID,
                CourseName = request.CourseName,
                Description = request.Description,
                InstructorID = request.InstructorID
            };

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCourse), new { courseId = course.CourseID }, course);
        }


        [HttpPut("{courseId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCourse(string courseId, [FromBody] UpdateCourseRequest request)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null)
                return NotFound(new { error = "Course not found" });

            if (!string.IsNullOrEmpty(request.CourseName))
                course.CourseName = request.CourseName;

            if (request.Description != null)
                course.Description = request.Description;

            if (!string.IsNullOrEmpty(request.InstructorID))
            {
                var instructor = await _context.Users.FindAsync(request.InstructorID);
                if (instructor == null)
                    return BadRequest(new { error = "Instructor not found" });

                if (instructor.Role != "Doctor" && instructor.Role != "Admin")
                    return BadRequest(new { error = "Instructor must be a Doctor or Admin" });

                course.InstructorID = request.InstructorID;
            }

            await _context.SaveChangesAsync();
            
            // Reload course with instructor data
            var updatedCourse = await _context.Courses
                .Include(c => c.Instructor)
                .Where(c => c.CourseID == courseId)
                .Select(c => new
                {
                    c.CourseID,
                    c.CourseName,
                    c.Description,
                    c.InstructorID,
                    InstructorName = c.Instructor.FirstName + " " + c.Instructor.LastName
                })
                .FirstOrDefaultAsync();
            
            return Ok(updatedCourse);
        }
        
        [HttpDelete("{courseId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCourse(string courseId)
        {
            // Case-insensitive search for the course
            var course = await _context.Courses
                .FirstOrDefaultAsync(c => c.CourseID.ToLower() == courseId.ToLower());
            if (course == null)
            {
                return NotFound(new { error = "Course not found" });
            }

            _context.Courses.Remove(course);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Course deleted successfully" });
        }

        
        [HttpGet("instructor/{instructorId}")]
        public async Task<IActionResult> GetCoursesByInstructor(string instructorId)
        {
            var courses = await _context.Courses
                .Include(c => c.Instructor)
                .Where(c => c.InstructorID.ToLower() == instructorId.ToLower())
                .Select(c => new
                {
                    c.CourseID,
                    c.CourseName,
                    c.Description,
                    c.InstructorID,
                    InstructorName = c.Instructor.FirstName + " " + c.Instructor.LastName
                })
                .ToListAsync();

            return Ok(courses);
        }
    }
}
