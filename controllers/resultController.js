const Result = require("../models/Result");
const Course = require("../models/Course");
const User = require("../models/User");
const { paginate, formatResponse } = require("../utils/helpers");

// Create result (Admin/Teacher)
const createResult = async (req, res, next) => {
  try {
    const resultData = req.body;

    // Verify student exists and is active
    const student = await User.findById(resultData.student);
    if (!student || student.role !== "student" || !student.isActive) {
      return res
        .status(400)
        .json(formatResponse(false, "Invalid or inactive student"));
    }

    // Verify course exists
    const course = await Course.findById(resultData.course);
    if (!course) {
      return res.status(400).json(formatResponse(false, "Course not found"));
    }

    // Check if student is enrolled in the course
    if (!course.isStudentEnrolled(resultData.student)) {
      return res
        .status(400)
        .json(formatResponse(false, "Student is not enrolled in this course"));
    }

    // Check if result already exists
    const existingResult = await Result.findOne({
      student: resultData.student,
      course: resultData.course,
    });

    if (existingResult) {
      return res
        .status(400)
        .json(
          formatResponse(
            false,
            "Result already exists for this student and course"
          )
        );
    }

    // If teacher, check if they teach this course
    if (
      req.user.role === "teacher" &&
      course.teacher.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json(
          formatResponse(false, "You can only create results for your courses")
        );
    }

    const result = new Result(resultData);
    await result.save();

    const populatedResult = await Result.findById(result._id)
      .populate("student", "firstName lastName email")
      .populate("course", "title courseCode");

    res
      .status(201)
      .json(
        formatResponse(true, "Result created successfully", {
          result: populatedResult,
        })
      );
  } catch (error) {
    next(error);
  }
};

// Get all results
const getResults = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      student,
      course,
      semester,
      academicYear,
      status,
    } = req.query;

    const { skip, limit: limitNum } = paginate(page, limit);

    // Build filter
    const filter = {};
    if (student) filter.student = student;
    if (course) filter.course = course;
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;
    if (status) filter.status = status;

    const results = await Result.find(filter)
      .populate("student", "firstName lastName email")
      .populate("course", "title courseCode credits")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Result.countDocuments(filter);

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(true, "Results retrieved successfully", results, meta)
    );
  } catch (error) {
    next(error);
  }
};

// Get single result
const getResult = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await Result.findById(id)
      .populate("student", "firstName lastName email")
      .populate("course", "title courseCode credits teacher");

    if (!result) {
      return res.status(404).json(formatResponse(false, "Result not found"));
    }

    // Check access permissions
    const canAccess =
      req.user.role === "admin" ||
      result.student._id.toString() === req.user._id.toString() ||
      (req.user.role === "teacher" &&
        result.course.teacher.toString() === req.user._id.toString());

    if (!canAccess) {
      return res.status(403).json(formatResponse(false, "Access denied"));
    }

    res.json(formatResponse(true, "Result retrieved successfully", { result }));
  } catch (error) {
    next(error);
  }
};

// Update result
const updateResult = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const result = await Result.findById(id).populate("course");
    if (!result) {
      return res.status(404).json(formatResponse(false, "Result not found"));
    }

    // Check if user can update this result
    if (
      req.user.role === "teacher" &&
      result.course.teacher.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json(
          formatResponse(false, "You can only update results for your courses")
        );
    }

    // Update result
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined) {
        result[key] = updateData[key];
      }
    });

    await result.save();

    const updatedResult = await Result.findById(id)
      .populate("student", "firstName lastName email")
      .populate("course", "title courseCode credits");

    res.json(
      formatResponse(true, "Result updated successfully", {
        result: updatedResult,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Delete result
const deleteResult = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await Result.findById(id).populate("course");
    if (!result) {
      return res.status(404).json(formatResponse(false, "Result not found"));
    }

    // Check if user can delete this result
    if (
      req.user.role === "teacher" &&
      result.course.teacher.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json(
          formatResponse(false, "You can only delete results for your courses")
        );
    }

    await Result.findByIdAndDelete(id);

    res.json(formatResponse(true, "Result deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// Get results by student
const getResultsByStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 10, semester, academicYear, status } = req.query;

    const { skip, limit: limitNum } = paginate(page, limit);

    // Build filter
    const filter = { student: studentId };
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;
    if (status) filter.status = status;

    const results = await Result.find(filter)
      .populate("course", "title courseCode credits")
      .sort({ semester: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Result.countDocuments(filter);

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(
        true,
        "Student results retrieved successfully",
        results,
        meta
      )
    );
  } catch (error) {
    next(error);
  }
};

// Get results by course
const getResultsByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    const { skip, limit: limitNum } = paginate(page, limit);

    // Build filter
    const filter = { course: courseId };
    if (status) filter.status = status;

    const results = await Result.find(filter)
      .populate("student", "firstName lastName email")
      .sort({ overallPercentage: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Result.countDocuments(filter);

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(
        true,
        "Course results retrieved successfully",
        results,
        meta
      )
    );
  } catch (error) {
    next(error);
  }
};

// Add assessment to result
const addAssessment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assessmentData = req.body;

    const result = await Result.findById(id).populate("course");
    if (!result) {
      return res.status(404).json(formatResponse(false, "Result not found"));
    }

    // Check if user can update this result
    if (
      req.user.role === "teacher" &&
      result.course.teacher.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json(
          formatResponse(false, "You can only add assessments to your courses")
        );
    }

    // Add assessment
    result.assessments.push({
      ...assessmentData,
      assessmentId: new Date().getTime(), // Simple ID generation
      submittedDate: new Date(),
    });

    await result.save();

    const updatedResult = await Result.findById(id)
      .populate("student", "firstName lastName email")
      .populate("course", "title courseCode credits");

    res.json(
      formatResponse(true, "Assessment added successfully", {
        result: updatedResult,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Calculate GPA for student
const calculateGPA = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { semester, academicYear } = req.query;

    if (!semester || !academicYear) {
      return res
        .status(400)
        .json(formatResponse(false, "Semester and academic year are required"));
    }

    const gpaResult = await Result.calculateGPA(
      studentId,
      parseInt(semester),
      academicYear
    );

    if (!gpaResult.length) {
      return res.json(
        formatResponse(true, "No results found for GPA calculation", { gpa: 0 })
      );
    }

    const gpa = Math.round(gpaResult[0].gpa * 100) / 100; // Round to 2 decimal places

    res.json(
      formatResponse(true, "GPA calculated successfully", {
        gpa,
        semester: parseInt(semester),
        academicYear,
      })
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createResult,
  getResults,
  getResult,
  updateResult,
  deleteResult,
  getResultsByStudent,
  getResultsByCourse,
  addAssessment,
  calculateGPA,
};
