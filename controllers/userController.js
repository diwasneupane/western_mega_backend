const User = require("../models/User");
const Profile = require("../models/Profile");
const { paginate, formatResponse } = require("../utils/helpers");

// Get all users (Admin only)
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, search, isActive } = req.query;
    const { skip, limit: limitNum } = paginate(page, limit);

    // Build filter
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === "true";
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("profile", "avatar bio studentId employeeId department")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments(filter);

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(formatResponse(true, "Users retrieved successfully", users, meta));
  } catch (error) {
    next(error);
  }
};

// Get single user
const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("-password")
      .populate("profile", "-user");

    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    res.json(formatResponse(true, "User retrieved successfully", { user }));
  } catch (error) {
    next(error);
  }
};

// Update user
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { username, email, firstName, lastName, role, isActive } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    // Check if email/username already exists (excluding current user)
    if (email && email !== user.email) {
      const existingUser = await User.findOne({
        email,
        _id: { $ne: id },
      });
      if (existingUser) {
        return res
          .status(400)
          .json(formatResponse(false, "Email already exists"));
      }
    }

    if (username && username !== user.username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: id },
      });
      if (existingUser) {
        return res
          .status(400)
          .json(formatResponse(false, "Username already exists"));
      }
    }

    // Update user fields
    if (username) user.username = username;
    if (email) user.email = email;
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    // Update profile based on role change
    if (role && role !== user.role) {
      const profile = await Profile.findOne({ user: id });
      if (profile) {
        if (role === "student" && !profile.studentId) {
          profile.studentId = `STU${Date.now()}`;
          profile.enrollmentDate = new Date();
        } else if (role === "teacher" && !profile.employeeId) {
          profile.employeeId = `EMP${Date.now()}`;
        }
        await profile.save();
      }
    }

    const updatedUser = await User.findById(id)
      .select("-password")
      .populate("profile", "-user");

    res.json(
      formatResponse(true, "User updated successfully", { user: updatedUser })
    );
  } catch (error) {
    next(error);
  }
};

// Delete user
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    // Prevent self-deletion
    if (req.user._id.toString() === id) {
      return res
        .status(400)
        .json(formatResponse(false, "You cannot delete your own account"));
    }

    // Delete associated profile
    await Profile.findOneAndDelete({ user: id });

    // Delete user
    await User.findByIdAndDelete(id);

    res.json(formatResponse(true, "User deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// Get users by role
const getUsersByRole = async (req, res, next) => {
  try {
    const { role } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const { skip, limit: limitNum } = paginate(page, limit);

    if (!["admin", "teacher", "student"].includes(role)) {
      return res.status(400).json(formatResponse(false, "Invalid role"));
    }

    const users = await User.find({ role, isActive: true })
      .select("-password")
      .populate("profile", "avatar bio studentId employeeId department")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments({ role, isActive: true });

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(true, `${role}s retrieved successfully`, users, meta)
    );
  } catch (error) {
    next(error);
  }
};

// Toggle user status
const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    // Prevent self-deactivation
    if (req.user._id.toString() === id) {
      return res
        .status(400)
        .json(formatResponse(false, "You cannot deactivate your own account"));
    }

    user.isActive = !user.isActive;
    await user.save();

    const statusText = user.isActive ? "activated" : "deactivated";

    res.json(
      formatResponse(true, `User ${statusText} successfully`, {
        user: user.toJSON(),
        status: user.isActive,
      })
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getUsersByRole,
  toggleUserStatus,
};
