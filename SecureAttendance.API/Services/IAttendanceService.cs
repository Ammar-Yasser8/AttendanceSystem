using System.Collections.Generic;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Services
{
    public interface IAttendanceService
    {
        Task<bool> SubmitAttendanceAsync(string studentId, string qrTokenPayload, string qrTokenSignature);
        Task<List<AttendanceRecord>> GetAllAttendanceAsync();
    }
}
