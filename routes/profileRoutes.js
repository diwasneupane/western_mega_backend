const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
  uploadDocument,
  deleteDocument,
  getAllProfiles,
} = require("../controllers/profileController");
const {
  authenticate,
  authorize,
  authorizeOwnership,
} = require("../middleware/auth");
const { uploadSingle, uploadFields } = require("../middleware/upload");
const {
  validateProfile,
  validateObjectId,
} = require("../middleware/validation");

/**
 * @swagger
 * /api/profiles:
 *   get:
 *     summary: Get all profiles (Admin/Teacher only)
 *     tags: [Profiles]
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
 *         name: role
 *         schema:
 *           type: string
 *           enum: [admin, teacher, student]
 *         description: Filter by user role
 *     responses:
 *       200:
 *         description: Profiles retrieved successfully
 *       403:
 *         description: Access denied
 */
router.get("/", authenticate, authorize("admin", "teacher"), getAllProfiles);

/**
 * @swagger
 * /api/profiles/{id}:
 *   get:
 *     summary: Get user profile
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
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
 *                     profile:
 *                       $ref: '#/components/schemas/Profile'
 *       404:
 *         description: Profile not found
 */
router.get(
  "/:id",
  authenticate,
  validateObjectId,
  authorizeOwnership,
  getProfile
);

/**
 * @swagger
 * /api/profiles/{id}:
 *   put:
 *     summary: Update user profile
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bio:
 *                 type: string
 *                 maxLength: 500
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               phone:
 *                 type: string
 *               address:
 *                 type: object
 *                 properties:
 *                   street:
 *                     type: string
 *                   city:
 *                     type: string
 *                   state:
 *                     type: string
 *                   country:
 *                     type: string
 *                   zipCode:
 *                     type: string
 *               socialLinks:
 *                 type: object
 *                 properties:
 *                   linkedin:
 *                     type: string
 *                   github:
 *                     type: string
 *                   website:
 *                     type: string
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *               interests:
 *                 type: array
 *                 items:
 *                   type: string
 *               department:
 *                 type: string
 *               qualification:
 *                 type: string
 *               experience:
 *                 type: number
 *               currentSemester:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 10
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Access denied
 */
router.put(
  "/:id",
  authenticate,
  validateObjectId,
  authorizeOwnership,
  validateProfile,
  updateProfile
);

/**
 * @swagger
 * /api/profiles/{id}/avatar:
 *   post:
 *     summary: Upload profile avatar
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Image file (JPEG, PNG)
 *     responses:
 *       200:
 *         description: Avatar uploaded successfully
 *       400:
 *         description: No file uploaded or invalid file type
 *       403:
 *         description: Access denied
 */
router.post(
  "/:id/avatar",
  authenticate,
  validateObjectId,
  authorizeOwnership,
  uploadSingle("avatar"),
  uploadAvatar
);

/**
 * @swagger
 * /api/profiles/{id}/avatar:
 *   delete:
 *     summary: Remove profile avatar
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: Avatar removed successfully
 *       404:
 *         description: No avatar found
 *       403:
 *         description: Access denied
 */
router.delete(
  "/:id/avatar",
  authenticate,
  validateObjectId,
  authorizeOwnership,
  removeAvatar
);

/**
 * @swagger
 * /api/profiles/{id}/documents:
 *   post:
 *     summary: Upload profile document
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: Document file (PDF, DOC, DOCX, TXT)
 *               name:
 *                 type: string
 *                 description: Document name
 *               description:
 *                 type: string
 *                 description: Document description
 *     responses:
 *       200:
 *         description: Document uploaded successfully
 *       400:
 *         description: No file uploaded or invalid file type
 *       403:
 *         description: Access denied
 */
router.post(
  "/:id/documents",
  authenticate,
  validateObjectId,
  authorizeOwnership,
  uploadSingle("document"),
  uploadDocument
);

/**
 * @swagger
 * /api/profiles/{id}/documents/{documentId}:
 *   delete:
 *     summary: Delete profile document
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *     responses:
 *       200:
 *         description: Document deleted successfully
 *       404:
 *         description: Document not found
 *       403:
 *         description: Access denied
 */
router.delete(
  "/:id/documents/:documentId",
  authenticate,
  authorizeOwnership,
  deleteDocument
);

module.exports = router;
