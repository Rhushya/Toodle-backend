const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const {
	validateRequest,
	createScheduledPostSchema,
	updateScheduledPostSchema,
} = require("../utils/validation");
const {
	create,
	getAll,
	getById,
	update,
	remove,
} = require("../controllers/scheduled");

const router = express.Router();

/**
 * Scheduled posts routes
 */

// GET /api/scheduled - Get user's scheduled posts
router.get("/", authenticateToken, getAll);

// POST /api/scheduled - Create a scheduled post
router.post("/", authenticateToken, validateRequest(createScheduledPostSchema), create);

// GET /api/scheduled/:post_id - Get a single scheduled post
router.get("/:post_id", authenticateToken, getById);

// PUT /api/scheduled/:post_id - Update a scheduled post
router.put("/:post_id", authenticateToken, validateRequest(updateScheduledPostSchema), update);

// DELETE /api/scheduled/:post_id - Delete a scheduled post
router.delete("/:post_id", authenticateToken, remove);

module.exports = router;
