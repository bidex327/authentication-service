const joi = require("joi");


const LoginValidator = joi.object({
    email: joi.string().trim().lowercase().email().required(),
 password: joi.string().trim().min(6).max(100).required(),
})

module.exports = LoginValidator;