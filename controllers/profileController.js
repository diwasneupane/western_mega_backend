const Profile = require("../models/Profile");
const User = require("../models/User");
const { formatResponse, deleteFile } = require("../utils/helpers");

// Get profile
const getProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    const profile = await Profile.findOne({ user: id }).populate(
      "user",
      "firstName lastName username email role"
    );

    if (!profile) {
      return res.status(404).json(formatResponse(false, "Profile not found"));
    }

    res.json(
      formatResponse(true, "Profile retrieved successfully", { profile })
    );
  } catch (error) {
    next(error);
  }
};

// Update profile
const updateProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Find profile
    let profile = await Profile.findOne({ user: id });

    if (!profile) {
      // Create profile if it doesn't exist
      profile = new Profile({ user: id });
    }

    // Update fields
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined) {
        profile[key] = updateData[key];
      }
    });

    await profile.save();

    const updatedProfile = await Profile.findOne({ user: id }).populate(
      "user",
      "firstName lastName username email role"
    );

    res.json(
      formatResponse(true, "Profile updated successfully", {
        profile: updatedProfile,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Upload avatar
const uploadAvatar = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json(formatResponse(false, "No file uploaded"));
    }

    let profile = await Profile.findOne({ user: id });

    if (!profile) {
      profile = new Profile({ user: id });
    }

    // Delete old avatar if exists
    if (profile.avatar) {
      await deleteFile(profile.avatar);
    }

    // Save new avatar path
    profile.avatar = req.file.path;
    await profile.save();

    const updatedProfile = await Profile.findOne({ user: id }).populate(
      "user",
      "firstName lastName username email role"
    );

    res.json(
      formatResponse(true, "Avatar uploaded successfully", {
        profile: updatedProfile,
        avatarUrl: `/uploads/avatars/${req.file.filename}`,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Remove avatar
const removeAvatar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const profile = await Profile.findOne({ user: id });

    if (!profile || !profile.avatar) {
      return res.status(404).json(formatResponse(false, "No avatar found"));
    }

    // Delete avatar file
    await deleteFile(profile.avatar);

    // Remove avatar path from profile
    profile.avatar = null;
    await profile.save();

    res.json(formatResponse(true, "Avatar removed successfully"));
  } catch (error) {
    next(error);
  }
};

// Upload document
const uploadDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!req.file) {
      return res.status(400).json(formatResponse(false, "No file uploaded"));
    }

    let profile = await Profile.findOne({ user: id });

    if (!profile) {
      profile = new Profile({ user: id });
    }

    // Add document to profile
    const document = {
      name: name || req.file.originalname,
      path: req.file.path,
      description: description || "",
      uploadDate: new Date(),
    };

    profile.documents.push(document);
    await profile.save();

    res.json(
      formatResponse(true, "Document uploaded successfully", {
        document,
        documentUrl: `/uploads/documents/${req.file.filename}`,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Delete document
const deleteDocument = async (req, res, next) => {
  try {
    const { id, documentId } = req.params;

    const profile = await Profile.findOne({ user: id });

    if (!profile) {
      return res.status(404).json(formatResponse(false, "Profile not found"));
    }

    const documentIndex = profile.documents.findIndex(
      (doc) => doc._id.toString() === documentId
    );

    if (documentIndex === -1) {
      return res.status(404).json(formatResponse(false, "Document not found"));
    }

    const document = profile.documents[documentIndex];

    // Delete file from filesystem
    await deleteFile(document.path);

    // Remove document from profile
    profile.documents.splice(documentIndex, 1);
    await profile.save();

    res.json(formatResponse(true, "Document deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// Get all profiles (Admin/Teacher only)
const getAllProfiles = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const skip = (page - 1) * limit;

    // Build filter based on user role
    let userFilter = {};
    if (role) {
      userFilter.role = role;
    }

    const profiles = await Profile.find()
      .populate({
        path: "user",
        match: userFilter,
        select: "firstName lastName username email role isActive",
      })
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    // Filter out profiles where user is null (didn't match the role filter)
    const filteredProfiles = profiles.filter(
      (profile) => profile.user !== null
    );

    const total = await Profile.countDocuments();

    const meta = {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    };

    res.json(
      formatResponse(
        true,
        "Profiles retrieved successfully",
        filteredProfiles,
        meta
      )
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
  uploadDocument,
  deleteDocument,
  getAllProfiles,
};
