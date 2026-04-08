const messages = require('./messages');

const constants = {
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  OTP_EXPIRE_TIME: 10 * 60 * 1000, // 10 minutes
  REMINDER_CHECK_INTERVAL: '* * * * *', // Every minute
  PAGINATION_LIMIT: 10,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCK_TIME: 15 * 60 * 1000, // 15 minutes
};

module.exports = {
  ...constants,
  messages
};
