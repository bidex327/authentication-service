const asyncHandler = require("../utils/asyncHandler");
const authService = require("../services/authService");
const {sendMail} = require("../services/emailService")

const signupUser = asyncHandler(async (req, res) => {
  const result = await authService.signupUser(req.body);

  return res.status(201).json(result);
});

const loginUser = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);

  return res.status(200).json(result);
});

const getUserProfile = asyncHandler(async (req, res) => {
  const result = await authService.getUserProfile(req.user._id);

  return res.status(200).json(result);
});


const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const result = await authService.changePassword(
    req.user._id,
    currentPassword,
    newPassword
  );

  return res.status(200).json(result);
});


const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const result = await authService.forgotPassword(email);

  return res.status(200).json(result);
});


const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  const result = await authService.resetPassword(token, newPassword);

  return res.status(200).json(result);
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const result = await authService.verifyEmail(token);

  return res.status(200).json(result);
});

const resendVerificationEmail = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const result = await authService.resendVerificationEmail(email);

  return res.status(200).json(result);
});


module.exports = {
  signupUser,
  loginUser,
  getUserProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail

};