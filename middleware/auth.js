const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify JWT token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided or invalid format.",
      });
    }

    const token = authHeader.replace("Bearer ", "");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Option 1: With virtual populate (if you added virtual to User model)
    const user = await User.findById(decoded.userId)
      .populate("profile")
      .select("-password");

    // Alternative Option 2: Without populate if virtual doesn't work
    // const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res
        .status(401)
        .json({ message: "Invalid token. User not found." });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "Account is deactivated." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token." });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired." });
    }

    res.status(500).json({ message: "Server error during authentication." });
  }
};

// Alternative authenticate without populate
const authenticateAlternative = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided or invalid format.",
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Just get user without populate
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res
        .status(401)
        .json({ message: "Invalid token. User not found." });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "Account is deactivated." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token." });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired." });
    }

    res.status(500).json({ message: "Server error during authentication." });
  }
};

// Check user roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required." });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required roles: ${roles.join(
          ", "
        )}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

// Check if user owns the resource or has admin privileges
const authorizeOwnership = async (req, res, next) => {
  try {
    const userId = req.params.id || req.params.userId;

    // Admins can access any resource
    if (req.user.role === "admin") {
      return next();
    }

    // Users can access their own resources
    if (req.user._id.toString() === userId) {
      return next();
    }

    // Teachers can access their students' resources
    if (req.user.role === "teacher") {
      const targetUser = await User.findById(userId);
      if (targetUser && targetUser.role === "student") {
        return next();
      }
    }

    return res.status(403).json({
      message: "Access denied. You can only access your own resources.",
    });
  } catch (error) {
    console.error("Authorization error:", error);
    res.status(500).json({ message: "Server error during authorization." });
  }
};

module.exports = {
  authenticate,
  authenticateAlternative, // Use this if populate doesn't work
  authorize,
  authorizeOwnership,
};
