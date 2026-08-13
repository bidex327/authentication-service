const joi = require("joi");

const SignupValidator = joi.object({
  fullName: joi.string().trim().min(3).max(100).required(),

  email: joi.string().trim().lowercase().email().required(),

  phoneNumber: joi.string().trim().min(1).max(15).optional(),

  password: joi.string().trim().min(6).max(100).required(),
});

module.exports = SignupValidator;