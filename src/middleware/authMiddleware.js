const jwt = require("jsonwebtoken");
const User = require("../models/userSchema");
const AppError = require("../utils/AppError");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Not authorized, no token", 401);
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      throw new AppError("User no longer exists", 401);
    }

    req.user = user;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Not authorized, invalid token", 401));
    }

    if (error.name === "TokenExpiredError") {
      return next(new AppError("Not authorized, token expired", 401));
    }

    next(error);
  }
};

module.exports = {
  protect,
};