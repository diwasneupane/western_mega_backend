// middleware/validation.js
const { body, param, query, validationResult } = require("express-validator");

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
      value: error.value,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errorMessages,
    });
  }
  next();
};

// User validation rules
const validateUserRegistration = [
  body("username")
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be between 3 and 30 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),

  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  body("firstName")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("First name is required and must be less than 50 characters"),

  body("lastName")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Last name is required and must be less than 50 characters"),

  body("role")
    .isIn(["admin", "teacher", "student"])
    .withMessage("Role must be either admin, teacher, or student"),

  handleValidationErrors,
];

const validateUserLogin = [
  body("identifier")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Email or username is required"),

  body("password").isLength({ min: 1 }).withMessage("Password is required"),

  handleValidationErrors,
];

// Course validation rules
const validateCourse = [
  body("title")
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage(
      "Course title is required and must be less than 200 characters"
    ),

  body("description")
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage(
      "Course description is required and must be less than 2000 characters"
    ),

  body("courseCode")
    .trim()
    .isLength({ min: 3, max: 10 })
    .withMessage("Course code must be between 3 and 10 characters")
    .matches(/^[A-Z0-9]+$/)
    .withMessage("Course code can only contain uppercase letters and numbers"),

  body("credits")
    .isInt({ min: 1, max: 10 })
    .withMessage("Credits must be between 1 and 10"),

  body("duration")
    .isInt({ min: 1 })
    .withMessage("Duration must be at least 1 week"),

  body("category")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Category is required"),

  body("level")
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Level must be beginner, intermediate, or advanced"),

  body("startDate").isISO8601().withMessage("Start date must be a valid date"),

  body("endDate")
    .isISO8601()
    .withMessage("End date must be a valid date")
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),

  handleValidationErrors,
];

// Profile validation rules
const validateProfile = [
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Bio must be less than 500 characters"),

  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),

  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Date of birth must be a valid date"),

  body("skills").optional().isArray().withMessage("Skills must be an array"),

  body("skills.*")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Each skill must be between 1 and 50 characters"),

  handleValidationErrors,
];

// Result validation rules
const validateResult = [
  body("student")
    .isMongoId()
    .withMessage("Student ID must be a valid MongoDB ObjectId"),

  body("course")
    .isMongoId()
    .withMessage("Course ID must be a valid MongoDB ObjectId"),

  body("assessments")
    .isArray({ min: 1 })
    .withMessage("At least one assessment is required"),

  body("assessments.*.title")
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage(
      "Assessment title is required and must be less than 100 characters"
    ),

  body("assessments.*.type")
    .isIn(["assignment", "quiz", "exam", "project"])
    .withMessage("Assessment type must be assignment, quiz, exam, or project"),

  body("assessments.*.obtainedMarks")
    .isNumeric({ min: 0 })
    .withMessage("Obtained marks must be a positive number"),

  body("assessments.*.maxMarks")
    .isNumeric({ min: 1 })
    .withMessage("Maximum marks must be at least 1"),

  body("semester")
    .isInt({ min: 1, max: 10 })
    .withMessage("Semester must be between 1 and 10"),

  body("academicYear")
    .matches(/^[0-9]{4}-[0-9]{4}$/)
    .withMessage("Academic year must be in format YYYY-YYYY (e.g., 2023-2024)"),

  handleValidationErrors,
];


const validateStudentId = [
  param("studentId").isMongoId().withMessage("Invalid student ID format"),
  handleValidationErrors,
];

const validateCourseId = [
  param("courseId").isMongoId().withMessage("Invalid course ID format"),
  handleValidationErrors,
];

const validateUserId = [
  param("userId").isMongoId().withMessage("Invalid user ID format"),
  handleValidationErrors,
];

// Password update validation
const validatePasswordUpdate = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),

  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "New password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),

  handleValidationErrors,
];

// File upload validation
const validateFileUpload = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("File name must be between 1 and 100 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description must be less than 500 characters"),

  handleValidationErrors,
];

// Search and pagination validation
const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  handleValidationErrors,
];

// Search validation
const validateSearch = [
  query("q")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Search query must be between 1 and 100 characters"),

  query("category")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Category must be between 1 and 50 characters"),

  query("level")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Level must be beginner, intermediate, or advanced"),

  handleValidationErrors,
];

// Assessment validation
const validateAssessment = [
  body("title")
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage(
      "Assessment title is required and must be less than 100 characters"
    ),

  body("type")
    .isIn(["assignment", "quiz", "exam", "project"])
    .withMessage("Assessment type must be assignment, quiz, exam, or project"),

  body("obtainedMarks")
    .isFloat({ min: 0 })
    .withMessage("Obtained marks must be a non-negative number"),

  body("maxMarks")
    .isFloat({ min: 0.1 })
    .withMessage("Maximum marks must be greater than 0"),

  body("feedback")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Feedback must be less than 500 characters"),

  handleValidationErrors,
];

// Enrollment validation
const validateEnrollment = [
  body("studentId")
    .isMongoId()
    .withMessage("Student ID must be a valid MongoDB ObjectId"),

  body("courseId")
    .isMongoId()
    .withMessage("Course ID must be a valid MongoDB ObjectId"),

  handleValidationErrors,
];

// GPA calculation validation
const validateGPAQuery = [
  query("semester")
    .isInt({ min: 1, max: 10 })
    .withMessage("Semester must be between 1 and 10"),

  query("academicYear")
    .matches(/^[0-9]{4}-[0-9]{4}$/)
    .withMessage("Academic year must be in format YYYY-YYYY (e.g., 2023-2024)"),

  handleValidationErrors,
];

// Date range validation
const validateDateRange = [
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid date"),

  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid date")
    .custom((endDate, { req }) => {
      if (
        req.query.startDate &&
        new Date(endDate) <= new Date(req.query.startDate)
      ) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),

  handleValidationErrors,
];

// Status validation
const validateStatus = [
  body("status")
    .optional()
    .isIn([
      "active",
      "inactive",
      "pending",
      "completed",
      "pass",
      "fail",
      "incomplete",
    ])
    .withMessage("Invalid status value"),

  handleValidationErrors,
];

module.exports = {
  // User validations
  validateUserRegistration,
  validateUserLogin,
  validatePasswordUpdate,

  // Course validations
  validateCourse,
  validateEnrollment,

  // Profile validations
  validateProfile,
  validateFileUpload,

  // Result validations
  validateResult,
  validateAssessment,
  validateGPAQuery,


  validateStudentId,
  validateCourseId,
  validateUserId,

  // Query validations
  validatePagination,
  validateSearch,
  validateDateRange,
  validateStatus,

  // Common
  handleValidationErrors,
};
