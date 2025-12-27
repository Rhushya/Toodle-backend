const express = require("express");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const {
	follow,
	unfollow,
	getMyFollowing,
	getMyFollowers,
	getStats,
	search,
	getUserProfile,
} = require("../controllers/users");

const router = express.Router();

/**
 * User-related routes
 */

// GET /api/users/search - Search for users by name or username
router.get("/search", optionalAuth, search);

// GET /api/users/following - Get users that current user follows
router.get("/following", authenticateToken, getMyFollowing);

// GET /api/users/followers - Get current user's followers
router.get("/followers", authenticateToken, getMyFollowers);

// POST /api/users/follow/:user_id - Follow a user
router.post("/follow/:user_id", authenticateToken, follow);

// DELETE /api/users/unfollow/:user_id - Unfollow a user
router.delete("/unfollow/:user_id", authenticateToken, unfollow);

// GET /api/users/:user_id/stats - Get follow stats for a user
router.get("/:user_id/stats", optionalAuth, getStats);

// GET /api/users/:user_id - Get user profile
router.get("/:user_id", optionalAuth, getUserProfile);

module.exports = router;
