const express = require("express");
const router = express.Router();
const {
  createResult,
  getResults,
  getResult,
  updateResult,
  deleteResult,
  getResultsByStudent,
  getResultsByCourse,
  addAssessment,
  calculateGPA,
} = require("../controllers/resultController");
const { authenticate, authorize } = require("../middleware/auth");
const {
  validateResult,
  validateObjectId,
} = require("../middleware/validation");

/**
 * @swagger
 * /api/results:
 *   get:
 *     summary: Get all results (Admin/Teacher)
 *     tags: [Results]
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
 *         name: student
 *         schema:
 *           type: string
 *         description: Filter by student ID
 *       - in: query
 *         name: course
 *         schema:
 *           type: string
 *         description: Filter by course ID
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *         description: Filter by semester
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Filter by academic year (YYYY-YYYY)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pass, fail, incomplete]
 *         description: Filter by result status
 *     responses:
 *       200:
 *         description: Results retrieved successfully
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
 *                     $ref: '#/components/schemas/Result'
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
 *       403:
 *         description: Access denied
 */
router.get("/", authenticate, authorize("admin", "teacher"), getResults);

/**
 * @swagger
 * /api/results:
 *   post:
 *     summary: Create a new result (Admin/Teacher)
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student
 *               - course
 *               - assessments
 *               - semester
 *               - academicYear
 *             properties:
 *               student:
 *                 type: string
 *                 description: Student ID
 *               course:
 *                 type: string
 *                 description: Course ID
 *               assessments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - title
 *                     - type
 *                     - obtainedMarks
 *                     - maxMarks
 *                   properties:
 *                     title:
 *                       type: string
 *                       maxLength: 100
 *                     type:
 *                       type: string
 *                       enum: [assignment, quiz, exam, project]
 *                     obtainedMarks:
 *                       type: number
 *                       minimum: 0
 *                     maxMarks:
 *                       type: number
 *                       minimum: 1
 *                     feedback:
 *                       type: string
 *               semester:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *               academicYear:
 *                 type: string
 *                 pattern: '^[0-9]{4}-[0-9]{4}$'
 *                 example: '2023-2024'
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Result created successfully
 *       400:
 *         description: Validation error or student not enrolled in course
 *       403:
 *         description: Access denied
 */
router.post(
  "/",
  authenticate,
  authorize("admin", "teacher"),
  validateResult,
  createResult
);

/**
 * @swagger
 * /api/results/student/{studentId}:
 *   get:
 *     summary: Get results by student
 *     tags: [Results]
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
 *         name: semester
 *         schema:
 *           type: integer
 *         description: Filter by semester
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Filter by academic year
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pass, fail, incomplete]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: Student results retrieved successfully
 */
router.get(
  "/student/:studentId",
  authenticate,
  validateObjectId,
  getResultsByStudent
);

/**
 * @swagger
 * /api/results/course/{courseId}:
 *   get:
 *     summary: Get results by course (Admin/Course Teacher)
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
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
 *           enum: [pass, fail, incomplete]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: Course results retrieved successfully
 */
router.get(
  "/course/:courseId",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  getResultsByCourse
);

/**
 * @swagger
 * /api/results/student/{studentId}/gpa:
 *   get:
 *     summary: Calculate GPA for student
 *     tags: [Results]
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
 *         name: semester
 *         required: true
 *         schema:
 *           type: integer
 *         description: Semester number
 *       - in: query
 *         name: academicYear
 *         required: true
 *         schema:
 *           type: string
 *         description: Academic year (YYYY-YYYY)
 *     responses:
 *       200:
 *         description: GPA calculated successfully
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
 *                   type: object
 *                   properties:
 *                     gpa:
 *                       type: number
 *                       format: float
 *                     semester:
 *                       type: integer
 *                     academicYear:
 *                       type: string
 *       400:
 *         description: Semester and academic year are required
 */
router.get(
  "/student/:studentId/gpa",
  authenticate,
  validateObjectId,
  calculateGPA
);

/**
 * @swagger
 * /api/results/{id}:
 *   get:
 *     summary: Get single result
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Result ID
 *     responses:
 *       200:
 *         description: Result retrieved successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Result not found
 */
router.get("/:id", authenticate, validateObjectId, getResult);

/**
 * @swagger
 * /api/results/{id}:
 *   put:
 *     summary: Update result (Admin/Course Teacher)
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Result ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               assessments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     title:
 *                       type: string
 *                     type:
 *                       type: string
 *                       enum: [assignment, quiz, exam, project]
 *                     obtainedMarks:
 *                       type: number
 *                     maxMarks:
 *                       type: number
 *                     feedback:
 *                       type: string
 *               remarks:
 *                 type: string
 *     responses:
 *       200:
 *         description: Result updated successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Result not found
 */
router.put(
  "/:id",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  updateResult
);

/**
 * @swagger
 * /api/results/{id}:
 *   delete:
 *     summary: Delete result (Admin/Course Teacher)
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Result ID
 *     responses:
 *       200:
 *         description: Result deleted successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Result not found
 */
router.delete(
  "/:id",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  deleteResult
);

/**
 * @swagger
 * /api/results/{id}/assessments:
 *   post:
 *     summary: Add assessment to result (Admin/Course Teacher)
 *     tags: [Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Result ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - type
 *               - obtainedMarks
 *               - maxMarks
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 100
 *               type:
 *                 type: string
 *                 enum: [assignment, quiz, exam, project]
 *               obtainedMarks:
 *                 type: number
 *                 minimum: 0
 *               maxMarks:
 *                 type: number
 *                 minimum: 1
 *               feedback:
 *                 type: string
 *     responses:
 *       200:
 *         description: Assessment added successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Result not found
 */
router.post(
  "/:id/assessments",
  authenticate,
  authorize("admin", "teacher"),
  validateObjectId,
  addAssessment
);

module.exports = router;
