using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SecureAttendance.API.Models;
using SecureAttendance.API.Utilities;

namespace SecureAttendance.API.Data
{
    public class FidoRepository : IFidoRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<FidoRepository> _logger;

        public FidoRepository(ApplicationDbContext context, ILogger<FidoRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<FingerprintTemplate> GetCredentialByIdAsync(byte[] credentialId)
        {
            return await _context.FingerprintTemplates
                .FirstOrDefaultAsync(c => c.CredentialID == credentialId);
        }

        public async Task<List<FingerprintTemplate>> GetCredentialsByUserAsync(string userId)
        {
            return await _context.FingerprintTemplates
                .Where(c => c.UserID == userId)
                .ToListAsync();
        }

        public async Task<bool> SaveNewCredentialAsync(FingerprintTemplate template)
        {
            try
            {
                _context.FingerprintTemplates.Add(template);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving new credential for user {UserId}", template.UserID);
                return false;
            }
        }

        public async Task<bool> UpdateSignCountAsync(byte[] credentialId, int newSignCount)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var credential = await _context.FingerprintTemplates
                    .FirstOrDefaultAsync(c => c.CredentialID == credentialId);

                if (credential == null)
                {
                    return false;
                }

                credential.SignCount = newSignCount;
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return true;
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                _logger.LogError(ex, "Error updating sign count for credential");
                return false;
            }
        }
    }
}
