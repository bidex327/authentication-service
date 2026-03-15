const jwt = require("jsonwebtoken");
require("dotenv").config();

const generateToken = (userId) => {
  if (!userId) {
    throw new Error("userId is required to generate token");
  }

  try {
    const token = jwt.sign({ Id: userId }, process.env.SECRET_KEY, {
      expiresIn: "30m",
    });
    return token;
  } catch (err) {
    // Throw the error so the caller can handle it
    throw new Error(`Error generating token: ${err.message}`);
  }
};

module.exports = generateToken;