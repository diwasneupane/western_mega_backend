const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    courseCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    duration: {
      type: Number, // Duration in weeks
      required: true,
      min: 1,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
      default: "beginner",
    },
    prerequisites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    syllabus: [
      {
        week: {
          type: Number,
          required: true,
        },
        topic: {
          type: String,
          required: true,
          trim: true,
        },
        description: {
          type: String,
          trim: true,
        },
      },
    ],
    enrolledStudents: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        enrolledDate: {
          type: Date,
          default: Date.now,
        },
        status: {
          type: String,
          enum: ["active", "completed", "dropped"],
          default: "active",
        },
      },
    ],
    maxStudents: {
      type: Number,
      default: 50,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    materials: [
      {
        title: String,
        type: {
          type: String,
          enum: ["pdf", "video", "link", "document"],
        },
        url: String,
        uploadDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    assessments: [
      {
        title: String,
        type: {
          type: String,
          enum: ["assignment", "quiz", "exam", "project"],
        },
        maxMarks: Number,
        dueDate: Date,
        description: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
courseSchema.index({ courseCode: 1 });
courseSchema.index({ teacher: 1 });
courseSchema.index({ category: 1, level: 1 });
courseSchema.index({ startDate: 1, endDate: 1 });

// Virtual for enrolled students count
courseSchema.virtual("enrolledCount").get(function () {
  return this.enrolledStudents ? this.enrolledStudents.length : 0;
});

// Virtual for course status
courseSchema.virtual("status").get(function () {
  const now = new Date();
  if (now < this.startDate) return "upcoming";
  if (now > this.endDate) return "completed";
  return "ongoing";
});

// Method to check if student is enrolled
courseSchema.methods.isStudentEnrolled = function (studentId) {
  return this.enrolledStudents.some(
    (enrollment) => enrollment.student.toString() === studentId.toString()
  );
};

// Method to enroll student
courseSchema.methods.enrollStudent = function (studentId) {
  if (this.isStudentEnrolled(studentId)) {
    throw new Error("Student is already enrolled in this course");
  }

  if (this.enrolledCount >= this.maxStudents) {
    throw new Error("Course is full");
  }

  this.enrolledStudents.push({
    student: studentId,
    enrolledDate: new Date(),
    status: "active",
  });

  return this.save();
};

module.exports = mongoose.model("Course", courseSchema);
