using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public static class DbSeeder
    {
        public static void SeedData(ApplicationDbContext context)
        {
            // Check if data already exists (wrapped in try-catch in case tables don't exist yet)
            try
            {
                if (context.Users.Any())
                {
                    Console.WriteLine("Database already seeded. Skipping...");
                    return; // Database has been seeded
                }
            }
            catch (Exception)
            {
                // Tables might not exist yet, continue with seeding
                Console.WriteLine("Tables not found or empty. Proceeding with seeding...");
            }

            // Create Users
            var users = new List<User>
            {
                // Admin
                new User
                {
                    UserID = "ADM001",
                    FirstName = "Ahmed",
                    LastName = "Hassan",
                    Email = "admin@university.edu",
                    Role = "Admin",
                    HashedPassword = HashPassword("Admin@123", out string adminSalt),
                    Salt = adminSalt,
                    IsActive = true
                },
                // Doctors
                new User
                {
                    UserID = "DOC001",
                    FirstName = "Dr. Sara",
                    LastName = "Mohamed",
                    Email = "sara.mohamed@university.edu",
                    Role = "Doctor",
                    HashedPassword = HashPassword("Doctor@123", out string doc1Salt),
                    Salt = doc1Salt,
                    IsActive = true
                },
                new User
                {
                    UserID = "DOC002",
                    FirstName = "Dr. Khaled",
                    LastName = "Ali",
                    Email = "khaled.ali@university.edu",
                    Role = "Doctor",
                    HashedPassword = HashPassword("Doctor@123", out string doc2Salt),
                    Salt = doc2Salt,
                    IsActive = true
                },
                // Students
                new User
                {
                    UserID = "STU001",
                    FirstName = "Omar",
                    LastName = "Ibrahim",
                    Email = "omar.ibrahim@student.edu",
                    Role = "Student",
                    IsActive = true
                },
                new User
                {
                    UserID = "STU002",
                    FirstName = "Fatima",
                    LastName = "Ahmed",
                    Email = "fatima.ahmed@student.edu",
                    Role = "Student",
                    IsActive = true
                },
                new User
                {
                    UserID = "STU003",
                    FirstName = "Hassan",
                    LastName = "Mahmoud",
                    Email = "hassan.mahmoud@student.edu",
                    Role = "Student",
                    IsActive = true
                },
                new User
                {
                    UserID = "STU004",
                    FirstName = "Layla",
                    LastName = "Youssef",
                    Email = "layla.youssef@student.edu",
                    Role = "Student",
                    IsActive = true
                },
                new User
                {
                    UserID = "STU005",
                    FirstName = "Youssef",
                    LastName = "Karim",
                    Email = "youssef.karim@student.edu",
                    Role = "Student",
                    IsActive = true
                }
            };

            context.Users.AddRange(users);
            context.SaveChanges();

            // Create Courses
            var courses = new List<Course>
            {
                new Course
                {
                    CourseID = "CS101",
                    CourseName = "Introduction to Programming",
                    Description = "Fundamentals of programming using C#",
                    InstructorID = "DOC001"
                },
                new Course
                {
                    CourseID = "CS202",
                    CourseName = "Data Structures and Algorithms",
                    Description = "Advanced data structures and algorithm design",
                    InstructorID = "DOC001"
                },
                new Course
                {
                    CourseID = "CS303",
                    CourseName = "Database Management Systems",
                    Description = "Relational databases and SQL",
                    InstructorID = "DOC002"
                },
                new Course
                {
                    CourseID = "CS404",
                    CourseName = "Web Development",
                    Description = "Modern web development with ASP.NET Core",
                    InstructorID = "DOC002"
                }
            };

            context.Courses.AddRange(courses);
            context.SaveChanges();

            // Create Sample Session (for testing)
            var session = new Session
            {
                SessionID = Guid.NewGuid(),
                CourseID = "CS101",
                SessionDate = DateTime.UtcNow.Date,
                StartTime = new TimeSpan(10, 0, 0), // 10:00 AM
                EndTime = new TimeSpan(12, 0, 0),   // 12:00 PM
                IsActive = false // Not active by default
            };

            context.Sessions.Add(session);
            context.SaveChanges();

            Console.WriteLine("Database seeded successfully!");
            Console.WriteLine($"Created {users.Count} users");
            Console.WriteLine($"Created {courses.Count} courses");
            Console.WriteLine($"Created 1 sample session");
            Console.WriteLine("\n=== Test Credentials ===");
            Console.WriteLine("Admin: admin@university.edu / Admin@123");
            Console.WriteLine("Doctor: sara.mohamed@university.edu / Doctor@123");
            Console.WriteLine("Doctor: khaled.ali@university.edu / Doctor@123");
            Console.WriteLine("Students: STU001-STU005 (no password - FIDO2 only)");
        }

        private static string HashPassword(string password, out string salt)
        {
            // Generate random salt
            byte[] saltBytes = new byte[32];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(saltBytes);
            }
            salt = Convert.ToBase64String(saltBytes);

            // Hash password with salt
            using var hmac = new HMACSHA256(saltBytes);
            byte[] hashBytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashBytes);
        }
    }
}
