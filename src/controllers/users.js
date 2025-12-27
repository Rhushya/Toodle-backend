const {
	followUser,
	unfollowUser,
	getFollowing,
	getFollowers,
	getFollowCounts,
	isFollowing,
} = require("../models/follow");
const { getUserById, searchUsers } = require("../models/user");
const logger = require("../utils/logger");

/**
 * Follow a user
 */
const follow = async (req, res) => {
	try {
		const { user_id } = req.params;
		const followerId = req.user.id;
		const followingId = parseInt(user_id);

		// Check if trying to follow self
		if (followerId === followingId) {
			return res.status(400).json({ error: "Cannot follow yourself" });
		}

		// Check if user to follow exists
		const userToFollow = await getUserById(followingId);
		if (!userToFollow) {
			return res.status(404).json({ error: "User not found" });
		}

		// Check if already following
		const alreadyFollowing = await isFollowing(followerId, followingId);
		if (alreadyFollowing) {
			return res.status(400).json({ error: "Already following this user" });
		}

		const result = await followUser(followerId, followingId);

		logger.verbose(`User ${followerId} followed user ${followingId}`);

		res.status(201).json({
			message: "Successfully followed user",
			follow: result,
		});
	} catch (error) {
		logger.critical("Follow error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Unfollow a user
 */
const unfollow = async (req, res) => {
	try {
		const { user_id } = req.params;
		const followerId = req.user.id;
		const followingId = parseInt(user_id);

		const success = await unfollowUser(followerId, followingId);

		if (!success) {
			return res.status(404).json({ error: "Not following this user" });
		}

		logger.verbose(`User ${followerId} unfollowed user ${followingId}`);

		res.json({ message: "Successfully unfollowed user" });
	} catch (error) {
		logger.critical("Unfollow error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get users that current user is following
 */
const getMyFollowing = async (req, res) => {
	try {
		const userId = req.user.id;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		const following = await getFollowing(userId, limit, offset);

		res.json({
			following,
			pagination: {
				page,
				limit,
				hasMore: following.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get following error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get current user's followers
 */
const getMyFollowers = async (req, res) => {
	try {
		const userId = req.user.id;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		const followers = await getFollowers(userId, limit, offset);

		res.json({
			followers,
			pagination: {
				page,
				limit,
				hasMore: followers.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get followers error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get follow stats for a user
 */
const getStats = async (req, res) => {
	try {
		const { user_id } = req.params;
		const userId = parseInt(user_id);

		// Check if user exists
		const user = await getUserById(userId);
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		const counts = await getFollowCounts(userId);

		// If authenticated, check if current user is following this user
		let isFollowingUser = false;
		if (req.user) {
			isFollowingUser = await isFollowing(req.user.id, userId);
		}

		res.json({
			user_id: userId,
			username: user.username,
			full_name: user.full_name,
			...counts,
			is_following: isFollowingUser,
		});
	} catch (error) {
		logger.critical("Get stats error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Search for users by name or username
 */
const search = async (req, res) => {
	try {
		const { q } = req.query;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		if (!q || q.trim().length === 0) {
			return res.status(400).json({ error: "Search query is required" });
		}

		const users = await searchUsers(q.trim(), limit, offset);

		res.json({
			users,
			pagination: {
				page,
				limit,
				hasMore: users.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Search users error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get user profile by ID
 */
const getUserProfile = async (req, res) => {
	try {
		const { user_id } = req.params;
		const userId = parseInt(user_id);

		const user = await getUserById(userId);
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		const counts = await getFollowCounts(userId);

		// If authenticated, check if current user is following this user
		let isFollowingUser = false;
		if (req.user && req.user.id !== userId) {
			isFollowingUser = await isFollowing(req.user.id, userId);
		}

		res.json({
			user: {
				id: user.id,
				username: user.username,
				full_name: user.full_name,
				created_at: user.created_at,
				...counts,
				is_following: isFollowingUser,
			},
		});
	} catch (error) {
		logger.critical("Get user profile error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

module.exports = {
	follow,
	unfollow,
	getMyFollowing,
	getMyFollowers,
	getStats,
	search,
	getUserProfile,
};
