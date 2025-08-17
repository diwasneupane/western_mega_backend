const express = require("express");
const router = express.Router();
const {
  createCourse,
  getCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  removeStudent,
  getCoursesByTeacher,
  getEnrolledCourses,
} = require("../controllers/courseController");
const { authenticate, authorize } = require("../middleware/auth");
const {
  validateCourse,
  validateObjectId,
} = require("../middleware/validation");

/**
 * @swagger
 * /api/courses:
 *   get:
 *     summary: Get all courses
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *         description: Filter by level
 *       - in: query
 *         name: teacher
 *         schema:
 *           type: string
 *         description: Filter by teacher ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by title, description, or course code
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [upcoming, ongoing, completed]
 *         description: Filter by course status
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *     responses:
 *       200:
 *         description: Courses retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Course'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     pages:
 *                       type: integer
 */
router.get("/", authenticate, getCourses);

/**
 * @swagger
 * /api/courses:
 *   post:
 *     summary: Create a new course (Admin/Teacher)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - courseCode
 *               - credits
 *               - duration
 *               - category
 *               - level
 *               - startDate
 *               - endDate
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 200
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *               courseCode:
 *                 type: string
 *                 pattern: '^[A-Z0-9]+$'
 *                 minLength: 3
 *                 maxLength: 10
 *               credits:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *               duration:
 *                 type: integer
 *                 minimum: 1
 *                 description: Duration in weeks
 *               teacher:
 *                 type: string
 *                 description: Teacher ID (optional for teachers, required for admins)
 *               category:
 *                 type: string
 *               level:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               maxStudents:
 *                 type: integer
 *                 default: 50
 *               syllabus:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     week:
 *                       type: integer
 *                     topic:
 *                       type: string
 *                     description:
 *                       type: string
 *     responses:
 *       201:
 *         description: Course created successfully
 *       400:
 *         description: Validation error or invalid teacher
 *       403:
 *         description: Access denied
 */
router.post(
  "/",
  authenticate,
  authorize("admin", "teacher"),
  validateCourse,
  createCourse
);

/**
 * @swagger
 * /api/courses/teacher/{teacherId}:
 *   get:
 *     summary: Get courses by teacher
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: string
 *         description: Teacher ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Teacher courses retrieved successfully
 */
router.get(
  "/teacher/:teacherId",
  authenticate,
  validateObjectId,
  getCoursesByTeacher
);

/**
 * @swagger
 * /api/courses/student/{studentId}/enrolled:
 *   get:
 *     summary: Get enrolled courses for student
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, completed, dropped]
 *         description: Filter by enrollment status
 *     responses:
 *       200:
 *         description: Enrolled courses retrieved successfully
 */
router.get(
  "/student/:studentId/enrolled",
  authenticate,
  validateObjectId,
  getEnrolledCourses
);

/**
 * @swagger
 * /api/courses/{id}:
 *   get:
 *     summary: Get single course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *     responses:
 *       200:
 *         description: Course retrieved successfully
 *       404:
 *         description: Course not found
 */
router.get("/:id", authenticate, validateObjectId, getCourse);

/**
 * @swagger
 * /api/courses/{id}:
 *   put:
 *     summary: Update course (Admin/Course Teacher)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Course'
 *     responses:
 *       200:
 *         description: Course updated successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Access denied
 *       404:
 *         description: Course not found
 */
router.put(
  "/:id",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  validateCourse,
  updateCourse
);

/**
 * @swagger
 * /api/courses/{id}:
 *   delete:
 *     summary: Delete course (Admin/Course Teacher)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *     responses:
 *       200:
 *         description: Course deleted successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Course not found
 */
router.delete(
  "/:id",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  deleteCourse
);

/**
 * @swagger
 * /api/courses/{id}/enroll:
 *   post:
 *     summary: Enroll student in course (Admin/Teacher)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *             properties:
 *               studentId:
 *                 type: string
 *                 description: Student ID to enroll
 *     responses:
 *       200:
 *         description: Student enrolled successfully
 *       400:
 *         description: Student already enrolled or course is full
 *       404:
 *         description: Course not found
 */
router.post(
  "/:id/enroll",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  enrollStudent
);

/**
 * @swagger
 * /api/courses/{id}/students/{studentId}:
 *   delete:
 *     summary: Remove student from course (Admin/Teacher)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student removed from course successfully
 *       404:
 *         description: Course or student not found
 */
router.delete(
  "/:id/students/:studentId",
  authenticate,
  authorize("admin", "teacher"),
  removeStudent
);

module.exports = router;
