const Joi = require("joi");

const resendVerificationValidator = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Please provide a valid email",
      "any.required": "Email is required",
    }),
});

module.exports = resendVerificationValidator;