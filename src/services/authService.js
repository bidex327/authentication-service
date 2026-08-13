const User = require("../models/userSchema");
const generateToken = require("../utils/generateToken");
const AppError = require("../utils/AppError");
const generateResetToken = require("../utils/resetToken");
const generateEmailVerificationToken = require("../utils/emailVerificationToken")
const crypto = require("crypto");
const sendEmail = require("./emailService")

const signupUser = async (userData) => {
  const { fullName, email, phoneNumber, password } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new AppError("User already exists", 400);
  }

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    phoneNumber: phoneNumber.trim(),
    password,
  });

  const { verificationToken, hashedToken } =
    generateEmailVerificationToken();

  user.emailVerificationToken = hashedToken;

  user.emailVerificationExpires =
    Date.now() + 24 * 60 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  const verificationUrl =
    `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

  await sendEmail({
    to: user.email,
    subject: "Verify Your Email",
    text: `Please verify your email by visiting: ${verificationUrl}. This link expires in 24 hours.`,
    html: `
      <h2>Verify Your Email</h2>

      <p>Hello ${user.fullName},</p>

      <p>
        Thank you for creating an account.
      </p>

      <p>
        Please verify your email address by clicking the link below:
      </p>

      <p>
        <a href="${verificationUrl}">
          Verify Your Email
        </a>
      </p>

      <p>
        This verification link expires in 24 hours.
      </p>

      <p>
        If you did not create this account, you can safely ignore this email.
      </p>
    `,
  });

  return {
    message:
      "Account created successfully. Please check your email to verify your account.",
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
    },
  };
};


const loginUser = async (userData) => {
  const { email, password } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new AppError("Invalid credentials", 401);
  }

  if (!user.emailVerified) {
    throw new AppError(
      "Please verify your email before logging in",
      403
    );
  }

  return {
    message: "Login successful",
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
    },
    token: generateToken(user._id),
  };
};

const getUserProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return {
    message: "Profile retrieved successfully",
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      createdAt: user.createdAt,
    },
  };
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    throw new AppError("Current password is incorrect", 401);
  }

  user.password = newPassword;

  await user.save();

  return {
    message: "Password changed successfully",
  };
};

const forgotPassword = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  });

  if (!user) {
    throw new AppError(
      "If an account exists with this email, a password reset link has been sent.",
      200
    );
  }

  const { resetToken, hashedToken } = generateResetToken();

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: "Password Reset Request",
    text: `You requested a password reset. Use this link to reset your password: ${resetUrl}. This link expires in 15 minutes.`,
    html: `
      <h2>Password Reset Request</h2>

      <p>Hello ${user.fullName},</p>

      <p>
        We received a request to reset your password.
      </p>

      <p>
        Click the button below to reset your password.
      </p>

      <p>
        <a href="${resetUrl}">
          Reset Your Password
        </a>
      </p>

      <p>
        This link will expire in 15 minutes.
      </p>

      <p>
        If you did not request a password reset, you can safely ignore this email.
      </p>
    `,
  });

  return {
    message:
      "If an account exists with this email, a password reset link has been sent.",
  };
};



const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  user.password = newPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;

  await user.save();

  return {
    message: "Password reset successfully",
  };
};


const verifyEmail = async (token) => {
  const crypto = require("crypto");

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError("Invalid or expired verification token", 400);
  }

  user.emailVerified = true;
  user.emailVerificationToken = null;
  user.emailVerificationExpires = null;

  await user.save({ validateBeforeSave: false });

  return {
    message: "Email verified successfully",
  };
};


const resendVerificationEmail = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  });

  if (!user) {
    return {
      message:
        "If an account exists with this email, a verification email has been sent.",
    };
  }

  if (user.emailVerified) {
    return {
      message: "Email is already verified.",
    };
  }

  const { verificationToken, hashedToken } =
    generateEmailVerificationToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpires =
    Date.now() + 24 * 60 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  const verificationUrl =
    `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

  await sendEmail({
    to: user.email,
    subject: "Verify Your Email",
    text: `Please verify your email by visiting: ${verificationUrl}. This link expires in 24 hours.`,
    html: `
      <h2>Verify Your Email</h2>

      <p>Hello ${user.fullName},</p>

      <p>Please verify your email address by clicking the link below:</p>

      <p>
        <a href="${verificationUrl}">
          Verify Your Email
        </a>
      </p>

      <p>This verification link expires in 24 hours.</p>

      <p>
        If you did not request this email, you can safely ignore it.
      </p>
    `,
  });

  return {
    message:
      "If an account exists with this email, a verification email has been sent.",
  };
};


module.exports = {signupUser, loginUser, getUserProfile, changePassword, forgotPassword, resetPassword, verifyEmail, resendVerificationEmail};