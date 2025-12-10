using System.Threading.Tasks;

namespace SecureAttendance.API.Services
{
    public interface IAuthService
    {
        Task<string> TraditionalLoginAsync(string email, string password);
    }
}
