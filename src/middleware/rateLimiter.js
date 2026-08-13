const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 2 minutes

  max: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again after 2 minutes.",
  },
});



const emailRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  emailRateLimiter, authLimiter
};

