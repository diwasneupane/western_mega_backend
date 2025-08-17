const Course = require("../models/Course");
const User = require("../models/User");
const { paginate, formatResponse } = require("../utils/helpers");

// Create course (Admin/Teacher)
const createCourse = async (req, res, next) => {
  try {
    const courseData = req.body;

    // Set teacher as current user if not specified and user is teacher
    if (req.user.role === "teacher") {
      courseData.teacher = req.user._id;
    }

    // Verify teacher exists and is active
    const teacher = await User.findById(courseData.teacher);
    if (!teacher || teacher.role !== "teacher" || !teacher.isActive) {
      return res
        .status(400)
        .json(formatResponse(false, "Invalid or inactive teacher"));
    }

    const course = new Course(courseData);
    await course.save();

    const populatedCourse = await Course.findById(course._id).populate(
      "teacher",
      "firstName lastName email"
    );

    res
      .status(201)
      .json(
        formatResponse(true, "Course created successfully", {
          course: populatedCourse,
        })
      );
  } catch (error) {
    next(error);
  }
};

// Get all courses
const getCourses = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      level,
      teacher,
      search,
      status,
      isActive,
    } = req.query;

    const { skip, limit: limitNum } = paginate(page, limit);

    // Build filter
    const filter = {};

    if (category) filter.category = category;
    if (level) filter.level = level;
    if (teacher) filter.teacher = teacher;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { courseCode: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by status (upcoming, ongoing, completed)
    if (status) {
      const now = new Date();
      if (status === "upcoming") {
        filter.startDate = { $gt: now };
      } else if (status === "ongoing") {
        filter.startDate = { $lte: now };
        filter.endDate = { $gte: now };
      } else if (status === "completed") {
        filter.endDate = { $lt: now };
      }
    }

    const courses = await Course.find(filter)
      .populate("teacher", "firstName lastName email")
      .populate("enrolledStudents.student", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Course.countDocuments(filter);

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(true, "Courses retrieved successfully", courses, meta)
    );
  } catch (error) {
    next(error);
  }
};

// Get single course
const getCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id)
      .populate("teacher", "firstName lastName email")
      .populate("enrolledStudents.student", "firstName lastName email")
      .populate("prerequisites", "title courseCode");

    if (!course) {
      return res.status(404).json(formatResponse(false, "Course not found"));
    }

    res.json(formatResponse(true, "Course retrieved successfully", { course }));
  } catch (error) {
    next(error);
  }
};

// Update course
const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json(formatResponse(false, "Course not found"));
    }

    // Check if user can update this course
    if (
      req.user.role === "teacher" &&
      course.teacher.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json(formatResponse(false, "You can only update your own courses"));
    }

    // Verify teacher if being updated
    if (updateData.teacher) {
      const teacher = await User.findById(updateData.teacher);
      if (!teacher || teacher.role !== "teacher" || !teacher.isActive) {
        return res
          .status(400)
          .json(formatResponse(false, "Invalid or inactive teacher"));
      }
    }

    // Update course
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined) {
        course[key] = updateData[key];
      }
    });

    await course.save();

    const updatedCourse = await Course.findById(id)
      .populate("teacher", "firstName lastName email")
      .populate("enrolledStudents.student", "firstName lastName email");

    res.json(
      formatResponse(true, "Course updated successfully", {
        course: updatedCourse,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Delete course
const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json(formatResponse(false, "Course not found"));
    }

    // Check if user can delete this course
    if (
      req.user.role === "teacher" &&
      course.teacher.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json(formatResponse(false, "You can only delete your own courses"));
    }

    await Course.findByIdAndDelete(id);

    res.json(formatResponse(true, "Course deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// Enroll student in course
const enrollStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { studentId } = req.body;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json(formatResponse(false, "Course not found"));
    }

    // Verify student exists and is active
    const student = await User.findById(studentId);
    if (!student || student.role !== "student" || !student.isActive) {
      return res
        .status(400)
        .json(formatResponse(false, "Invalid or inactive student"));
    }

    // Check if already enrolled
    if (course.isStudentEnrolled(studentId)) {
      return res
        .status(400)
        .json(
          formatResponse(false, "Student is already enrolled in this course")
        );
    }

    // Check course capacity
    if (course.enrolledCount >= course.maxStudents) {
      return res.status(400).json(formatResponse(false, "Course is full"));
    }

    // Enroll student
    course.enrolledStudents.push({
      student: studentId,
      enrolledDate: new Date(),
      status: "active",
    });

    await course.save();

    const updatedCourse = await Course.findById(id)
      .populate("teacher", "firstName lastName email")
      .populate("enrolledStudents.student", "firstName lastName email");

    res.json(
      formatResponse(true, "Student enrolled successfully", {
        course: updatedCourse,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Remove student from course
const removeStudent = async (req, res, next) => {
  try {
    const { id, studentId } = req.params;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json(formatResponse(false, "Course not found"));
    }

    const enrollmentIndex = course.enrolledStudents.findIndex(
      (enrollment) => enrollment.student.toString() === studentId
    );

    if (enrollmentIndex === -1) {
      return res
        .status(404)
        .json(formatResponse(false, "Student not found in this course"));
    }

    // Remove student
    course.enrolledStudents.splice(enrollmentIndex, 1);
    await course.save();

    res.json(formatResponse(true, "Student removed from course successfully"));
  } catch (error) {
    next(error);
  }
};

// Get courses by teacher
const getCoursesByTeacher = async (req, res, next) => {
  try {
    const { teacherId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const { skip, limit: limitNum } = paginate(page, limit);

    const courses = await Course.find({ teacher: teacherId })
      .populate("teacher", "firstName lastName email")
      .populate("enrolledStudents.student", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Course.countDocuments({ teacher: teacherId });

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(
        true,
        "Teacher courses retrieved successfully",
        courses,
        meta
      )
    );
  } catch (error) {
    next(error);
  }
};

// Get enrolled courses for student
const getEnrolledCourses = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    const { skip, limit: limitNum } = paginate(page, limit);

    let filter = {
      "enrolledStudents.student": studentId,
    };

    // Filter by enrollment status
    if (status) {
      filter["enrolledStudents.status"] = status;
    }

    const courses = await Course.find(filter)
      .populate("teacher", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Course.countDocuments(filter);

    const meta = {
      page: parseInt(page),
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    res.json(
      formatResponse(
        true,
        "Enrolled courses retrieved successfully",
        courses,
        meta
      )
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  removeStudent,
  getCoursesByTeacher,
  getEnrolledCourses,
};
