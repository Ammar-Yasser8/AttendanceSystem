using System;

namespace SecureAttendance.API.Utilities
{
    public class InvalidSignCountException : Exception
    {
        public InvalidSignCountException(string message) : base(message) { }
    }

    public class ExpiredQrTokenException : Exception
    {
        public ExpiredQrTokenException(string message) : base(message) { }
    }

    public class InvalidQrSignatureException : Exception
    {
        public InvalidQrSignatureException(string message) : base(message) { }
    }
    
    public class UserNotFoundException : Exception
    {
        public UserNotFoundException(string message) : base(message) { }
    }
}
