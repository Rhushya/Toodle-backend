const express = require("express");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const { validateRequest, createCommentSchema, updateCommentSchema } = require("../utils/validation");
const {
	create,
	update,
	remove,
	getComments,
	getById,
} = require("../controllers/comments");

const router = express.Router();

/**
 * Comments routes
 */

// POST /api/comments/:post_id - Create a comment on a post
router.post("/:post_id", authenticateToken, validateRequest(createCommentSchema), create);

// PUT /api/comments/:comment_id - Update a comment
router.put("/:comment_id", authenticateToken, validateRequest(updateCommentSchema), update);

// DELETE /api/comments/:comment_id - Delete a comment
router.delete("/:comment_id", authenticateToken, remove);

// GET /api/comments/post/:post_id - Get comments for a post
router.get("/post/:post_id", optionalAuth, getComments);

// GET /api/comments/:comment_id - Get a single comment
router.get("/:comment_id", optionalAuth, getById);

module.exports = router;
