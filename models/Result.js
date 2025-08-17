const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    assessments: [
      {
        assessmentId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        type: {
          type: String,
          enum: ["assignment", "quiz", "exam", "project"],
          required: true,
        },
        obtainedMarks: {
          type: Number,
          required: true,
          min: 0,
        },
        maxMarks: {
          type: Number,
          required: true,
          min: 1,
        },
        percentage: {
          type: Number,
          min: 0,
          max: 100,
        },
        grade: {
          type: String,
          enum: ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"],
        },
        submittedDate: {
          type: Date,
          default: Date.now,
        },
        feedback: {
          type: String,
          trim: true,
        },
      },
    ],
    overallGrade: {
      type: String,
      enum: ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"],
    },
    totalMarks: {
      type: Number,
      min: 0,
    },
    maxTotalMarks: {
      type: Number,
      min: 0,
    },
    overallPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    semester: {
      type: Number,
      min: 1,
      max: 10,
    },
    academicYear: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pass", "fail", "incomplete"],
      default: "incomplete",
    },
    completionDate: {
      type: Date,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
resultSchema.index({ student: 1, course: 1 }, { unique: true });
resultSchema.index({ student: 1, academicYear: 1, semester: 1 });
resultSchema.index({ course: 1 });

// Pre-save middleware to calculate percentages and grades
resultSchema.pre("save", function (next) {
  // Calculate percentage for each assessment
  this.assessments.forEach((assessment) => {
    if (assessment.obtainedMarks !== undefined && assessment.maxMarks) {
      assessment.percentage = Math.round(
        (assessment.obtainedMarks / assessment.maxMarks) * 100
      );
      assessment.grade = this.calculateGrade(assessment.percentage);
    }
  });

  // Calculate overall results
  if (this.assessments.length > 0) {
    this.totalMarks = this.assessments.reduce(
      (sum, assessment) => sum + assessment.obtainedMarks,
      0
    );
    this.maxTotalMarks = this.assessments.reduce(
      (sum, assessment) => sum + assessment.maxMarks,
      0
    );

    if (this.maxTotalMarks > 0) {
      this.overallPercentage = Math.round(
        (this.totalMarks / this.maxTotalMarks) * 100
      );
      this.overallGrade = this.calculateGrade(this.overallPercentage);
      this.status = this.overallPercentage >= 40 ? "pass" : "fail";
    }
  }

  next();
});

// Method to calculate grade based on percentage
resultSchema.methods.calculateGrade = function (percentage) {
  if (percentage >= 95) return "A+";
  if (percentage >= 90) return "A";
  if (percentage >= 85) return "A-";
  if (percentage >= 80) return "B+";
  if (percentage >= 75) return "B";
  if (percentage >= 70) return "B-";
  if (percentage >= 65) return "C+";
  if (percentage >= 60) return "C";
  if (percentage >= 55) return "C-";
  if (percentage >= 40) return "D";
  return "F";
};

// Method to add assessment result
resultSchema.methods.addAssessment = function (assessmentData) {
  this.assessments.push(assessmentData);
  return this.save();
};

// Static method to get student's GPA for a semester
resultSchema.statics.calculateGPA = function (
  studentId,
  semester,
  academicYear
) {
  const gradePoints = {
    "A+": 4.0,
    A: 4.0,
    "A-": 3.7,
    "B+": 3.3,
    B: 3.0,
    "B-": 2.7,
    "C+": 2.3,
    C: 2.0,
    "C-": 1.7,
    D: 1.0,
    F: 0.0,
  };

  return this.aggregate([
    {
      $match: {
        student: studentId,
        semester: semester,
        academicYear: academicYear,
        status: { $ne: "incomplete" },
      },
    },
    {
      $lookup: {
        from: "courses",
        localField: "course",
        foreignField: "_id",
        as: "courseInfo",
      },
    },
    {
      $unwind: "$courseInfo",
    },
    {
      $group: {
        _id: null,
        totalCredits: { $sum: "$courseInfo.credits" },
        totalGradePoints: {
          $sum: {
            $multiply: [
              "$courseInfo.credits",
              {
                $switch: {
                  branches: Object.entries(gradePoints).map(
                    ([grade, points]) => ({
                      case: { $eq: ["$overallGrade", grade] },
                      then: points,
                    })
                  ),
                  default: 0,
                },
              },
            ],
          },
        },
      },
    },
    {
      $project: {
        gpa: {
          $cond: {
            if: { $gt: ["$totalCredits", 0] },
            then: { $divide: ["$totalGradePoints", "$totalCredits"] },
            else: 0,
          },
        },
      },
    },
  ]);
};

module.exports = mongoose.model("Result", resultSchema);
