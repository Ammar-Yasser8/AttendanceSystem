using System.Threading.Tasks;

namespace SecureAttendance.API.Services
{
    public interface IAttendanceService
    {
        Task<bool> SubmitAttendanceAsync(string studentId, string qrTokenPayload, string qrTokenSignature);
    }
}
