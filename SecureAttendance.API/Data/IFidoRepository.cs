using System.Collections.Generic;
using System.Threading.Tasks;
using SecureAttendance.API.Models;

namespace SecureAttendance.API.Data
{
    public interface IFidoRepository
    {
        Task<FingerprintTemplate> GetCredentialByIdAsync(byte[] credentialId);
        Task<List<FingerprintTemplate>> GetCredentialsByUserAsync(string userId);
        Task<bool> SaveNewCredentialAsync(FingerprintTemplate template);
        Task<bool> UpdateSignCountAsync(byte[] credentialId, int newSignCount);
    }
}
