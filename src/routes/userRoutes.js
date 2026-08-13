const express = require("express");
const router = express.Router();

const {
  signupUser,
  loginUser,
  getUserProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,

} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const Validate = require("../middleware/validate");

const signupValidator = require("../validators/signupValidator");
const loginValidator = require("../validators/loginValidator");
const forgotPasswordValidator = require("../validators/forgotPasswordValidator");
const resendVerificationValidator = require("../validators/resendVerificationValidator");


const {
  authLimiter,
  emailRateLimiter,
} = require("../middleware/rateLimiter");


router.post( "/signup",authLimiter,Validate(signupValidator),signupUser);

router.post("/login",authLimiter,Validate(loginValidator), loginUser);

router.get(  "/profile",  protect,  getUserProfile);

router.put(  "/change-password",  protect,  changePassword);

router.post(  "/forgot-password",  emailRateLimiter, Validate(forgotPasswordValidator) ,  forgotPassword);

router.post(  "/reset-password/:token", resetPassword);

router.get(  "/verify-email/:token",  verifyEmail
);

router.post(  "/resend-verification", emailRateLimiter, Validate(resendVerificationValidator), resendVerificationEmail);


module.exports = router;