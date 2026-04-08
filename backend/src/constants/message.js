const messages = {
  // Authentication
  AUTH: {
    NAME_REQUIRED: 'Name is required',
    EMAIL_REQUIRED: 'Email is required',
    VALID_EMAIL: 'Valid email required',
    PASSWORD_REQUIRED: 'Password is required',
    PASSWORD_MIN: 'Password must be at least 6 characters',
    EMAIL_EXISTS: 'Email already registered',
    INVALID_CREDENTIALS: 'Invalid credentials',
    NOT_AUTHORIZED: 'Not authorized, no token',
    TOKEN_INVALID: 'Not authorized, token invalid',
    GOOGLE_AUTH_FAILED: 'Google authentication failed',
    OTP_SENT: 'OTP sent to your email address',
    OTP_RECEIVED: 'If that email exists, an OTP has been sent.',
    INVALID_OTP: 'Invalid or expired OTP',
    OTP_VERIFIED: 'OTP verified',
    PASSWORD_RESET_SUCCESS: 'Password reset successful'
  },

  // Tasks
  TASK: {
    TITLE_REQUIRED: 'Task title is required',
    TITLE_MAX_LENGTH: 'Title cannot exceed 200 characters',
    DESC_MAX_LENGTH: 'Description cannot exceed 1000 characters',
    VALID_PRIORITY: 'Priority must be low, medium, or high',
    VALID_STATUS: 'Status must be pending or completed',
    VALID_DATE: 'Valid date required',
    CREATED: 'Task created successfully',
    UPDATED: 'Task updated successfully',
    DELETED: 'Task deleted successfully',
    NOT_FOUND: 'Task not found'
  },

  // General
  GENERAL: {
    SERVER_ERROR: 'Internal Server Error',
    SUCCESS: 'Success',
    USER_NOT_FOUND: 'User not found',
    NAME_MAX_LENGTH: 'Name cannot exceed 100 characters'
  }
};

module.exports = messages;
