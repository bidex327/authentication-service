const User = require("../models/userSchema");
const generateToken = require("../utils/generateToken");

const signupUser = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !phoneNumber?.trim() || !password?.trim()) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exist = await User.findOne({ email : email.trim().toLowerCase(),});
    if (exist) {
      return res.status(400).json({ message: "User already exists" });
    }

    

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phoneNumber: phoneNumber.trim(),
      password,
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error(`An error occurred: ${err.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), }).select("+password");
    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error(`An error occurred: ${err.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { signupUser, loginUser };





