const express = require("express");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const { like, unlike, getLikes, getMyLikedPosts } = require("../controllers/likes");

const router = express.Router();

/**
 * Likes routes
 */

// GET /api/likes/my - Get posts liked by current user
router.get("/my", authenticateToken, getMyLikedPosts);

// POST /api/likes/:post_id - Like a post
router.post("/:post_id", authenticateToken, like);

// DELETE /api/likes/:post_id - Unlike a post
router.delete("/:post_id", authenticateToken, unlike);

// GET /api/likes/:post_id - Get users who liked a post
router.get("/:post_id", optionalAuth, getLikes);

module.exports = router;
