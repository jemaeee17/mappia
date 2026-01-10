const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// Signup controller
const signup = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const approvalStatus =
      role === "restaurant" || role === "rider"
        ? "pending"
        : "approved";

    const newUser = await User.create({
      name,
      email,
      password,
      role,
      approvalStatus,
    });

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message:
        approvalStatus === "pending"
          ? "Account created. Waiting for admin approval."
          : "User created successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        approvalStatus: newUser.approvalStatus,
      },
      token,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// Login controller
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    console.log("LOGIN DEBUG", {
      email,
      passwordFromClient: password,
      passwordLength: password?.length,
      storedPassword: user.password,
      compareResult: await bcrypt.compare(password, user.password),
    });

    // ✅ FIXED approval check
    if (
      user.role !== "admin" &&
      (user.role === "restaurant" || user.role === "rider") &&
      user.approvalStatus !== "approved"
    ) {
      return res.status(403).json({
        message: "Your account is pending admin approval.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus,
      },
      token,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports = { signup, login };
