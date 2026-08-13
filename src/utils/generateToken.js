const jwt = require("jsonwebtoken");
require("dotenv").config();

const generateToken = (userId) => {
  if (!userId) {
    throw new Error("userId is required to generate token");
  }

  try {
    return jwt.sign(
      { id: userId }, // ✅ lowercase id
      process.env.SECRET_KEY,
      {
        expiresIn: "50m",
      }
    );
  } catch (err) {
    throw new Error(`Error generating token: ${err.message}`);
  }
};

module.exports = generateToken;