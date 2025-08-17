const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    avatar: {
      type: String, // File path for uploaded avatar
      default: null,
    },
    bio: {
      type: String,
      maxlength: 500,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    socialLinks: {
      linkedin: String,
      github: String,
      website: String,
    },
    // Student-specific fields
    studentId: {
      type: String,
      sparse: true, // Only for students
      unique: true,
    },
    enrollmentDate: {
      type: Date,
    },
    currentSemester: {
      type: Number,
      min: 1,
      max: 10,
    },
    // Teacher-specific fields
    employeeId: {
      type: String,
      sparse: true, // Only for teachers
      unique: true,
    },
    department: {
      type: String,
      trim: true,
    },
    qualification: {
      type: String,
      trim: true,
    },
    experience: {
      type: Number, // Years of experience
      min: 0,
    },
    // Common fields
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    interests: [
      {
        type: String,
        trim: true,
      },
    ],
    documents: [
      {
        name: String,
        path: String,
        uploadDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
profileSchema.index({ user: 1 });
profileSchema.index({ studentId: 1 }, { sparse: true });
profileSchema.index({ employeeId: 1 }, { sparse: true });

// Virtual for age calculation
profileSchema.virtual("age").get(function () {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
});

module.exports = mongoose.model("Profile", profileSchema);
