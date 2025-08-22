const User = require("../models/User");
const Profile = require("../models/Profile");
const { generateToken, formatResponse } = require("../utils/helpers");

// Register user
const register = async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmailOrUsername(email);
    if (existingUser) {
      return res
        .status(400)
        .json(
          formatResponse(
            false,
            "User with this email or username already exists"
          )
        );
    }

    // Create user
    const user = new User({
      username,
      email,
      password,
      firstName,
      lastName,
      role,
    });

    await user.save();

    // Create basic profile
    const profile = new Profile({
      user: user._id,
    });

    // Add role-specific fields
    if (role === "student") {
      profile.studentId = `STU${Date.now()}`;
      profile.enrollmentDate = new Date();
    } else if (role === "teacher") {
      profile.employeeId = `EMP${Date.now()}`;
    }

    await profile.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json(
      formatResponse(true, "User registered successfully", {
        user: user.toJSON(),
        token,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    // Find user by email or username
    const user = await User.findByEmailOrUsername(identifier);
    if (!user) {
      return res.status(400).json(formatResponse(false, "Invalid credentials"));
    }

    // Check if user is active
    if (!user.isActive) {
      return res
        .status(400)
        .json(formatResponse(false, "Account is deactivated"));
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json(formatResponse(false, "Invalid credentials"));
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json(
      formatResponse(true, "Login successful", {
        user: user.toJSON(),
        token,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Get current user - FIXED VERSION
const getMe = async (req, res, next) => {
  try {
    // Method 1: Using virtual populate (if you added the virtual to User model)
    const user = await User.findById(req.user._id)
      .populate("profile")
      .select("-password");

    // Alternative Method 2: Manual query if virtual populate doesn't work
    // const user = await User.findById(req.user._id).select("-password");
    // const profile = await Profile.findOne({ user: req.user._id });
    //
    // if (user && profile) {
    //   user.profile = profile;
    // }

    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    res.json(
      formatResponse(true, "User profile retrieved successfully", { user })
    );
  } catch (error) {
    console.error("getMe error:", error);
    next(error);
  }
};

// Alternative getMe implementation using manual queries
const getMeAlternative = async (req, res, next) => {
  try {
    // Get user without populate
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    // Get profile separately
    const profile = await Profile.findOne({ user: req.user._id });

    // Combine the data
    const userData = user.toObject();
    if (profile) {
      userData.profile = profile.toObject();
    }

    res.json(
      formatResponse(true, "User profile retrieved successfully", {
        user: userData,
      })
    );
  } catch (error) {
    console.error("getMe error:", error);
    next(error);
  }
};

// Update password
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res
        .status(400)
        .json(formatResponse(false, "Current password is incorrect"));
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json(formatResponse(true, "Password updated successfully"));
  } catch (error) {
    next(error);
  }
};

// Logout (client-side token removal)
const logout = async (req, res) => {
  res.json(
    formatResponse(
      true,
      "Logged out successfully. Please remove token from client."
    )
  );
};

module.exports = {
  register,
  login,
  getMe,
  getMeAlternative, // Use this if populate still doesn't work
  updatePassword,
  logout,
};
