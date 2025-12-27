const { query } = require("../utils/database");

/**
 * Follow model for managing user relationships
 */

/**
 * Follow a user
 * @param {number} followerId - ID of the user who is following
 * @param {number} followingId - ID of the user being followed
 * @returns {Promise<Object>} Follow relationship
 */
const followUser = async (followerId, followingId) => {
	// Use INSERT IGNORE to handle duplicate follows gracefully
	const result = await query(
		`INSERT IGNORE INTO follows (follower_id, following_id, created_at)
		 VALUES (?, ?, NOW())`,
		[followerId, followingId]
	);

	if (result.rowCount === 0) {
		// Already following, return existing record
		const existing = await query(
			`SELECT id, follower_id, following_id, created_at FROM follows WHERE follower_id = ? AND following_id = ?`,
			[followerId, followingId]
		);
		return existing.rows[0] || null;
	}

	// Fetch the created follow record
	const followResult = await query(
		`SELECT id, follower_id, following_id, created_at FROM follows WHERE id = ?`,
		[result.insertId]
	);

	return followResult.rows[0] || null;
};

/**
 * Unfollow a user
 * @param {number} followerId - ID of the user who is unfollowing
 * @param {number} followingId - ID of the user being unfollowed
 * @returns {Promise<boolean>} Success status
 */
const unfollowUser = async (followerId, followingId) => {
	const result = await query(
		"DELETE FROM follows WHERE follower_id = ? AND following_id = ?",
		[followerId, followingId]
	);

	return result.rowCount > 0;
};

/**
 * Get users that a user is following
 * @param {number} userId - User ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of users being followed
 */
const getFollowing = async (userId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT u.id, u.username, u.full_name, u.created_at, f.created_at as followed_at
		 FROM follows f
		 JOIN users u ON f.following_id = u.id
		 WHERE f.follower_id = ? AND u.is_deleted = FALSE
		 ORDER BY f.created_at DESC
		 LIMIT ? OFFSET ?`,
		[userId, limit, offset]
	);

	return result.rows;
};

/**
 * Get followers of a user
 * @param {number} userId - User ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of followers
 */
const getFollowers = async (userId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT u.id, u.username, u.full_name, u.created_at, f.created_at as followed_at
		 FROM follows f
		 JOIN users u ON f.follower_id = u.id
		 WHERE f.following_id = ? AND u.is_deleted = FALSE
		 ORDER BY f.created_at DESC
		 LIMIT ? OFFSET ?`,
		[userId, limit, offset]
	);

	return result.rows;
};

/**
 * Get follow counts for a user
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Object with followers and following counts
 */
const getFollowCounts = async (userId) => {
	const followersResult = await query(
		"SELECT COUNT(*) as count FROM follows WHERE following_id = ?",
		[userId]
	);

	const followingResult = await query(
		"SELECT COUNT(*) as count FROM follows WHERE follower_id = ?",
		[userId]
	);

	return {
		followers: parseInt(followersResult.rows[0].count),
		following: parseInt(followingResult.rows[0].count),
	};
};

/**
 * Check if a user is following another user
 * @param {number} followerId - ID of the potential follower
 * @param {number} followingId - ID of the user potentially being followed
 * @returns {Promise<boolean>} Whether the follow relationship exists
 */
const isFollowing = async (followerId, followingId) => {
	const result = await query(
		"SELECT id FROM follows WHERE follower_id = ? AND following_id = ?",
		[followerId, followingId]
	);

	return result.rows.length > 0;
};

/**
 * Get IDs of users that a user is following
 * @param {number} userId - User ID
 * @returns {Promise<Array>} Array of user IDs
 */
const getFollowingIds = async (userId) => {
	const result = await query(
		"SELECT following_id FROM follows WHERE follower_id = ?",
		[userId]
	);

	return result.rows.map((row) => row.following_id);
};

module.exports = {
	followUser,
	unfollowUser,
	getFollowing,
	getFollowers,
	getFollowCounts,
	isFollowing,
	getFollowingIds,
};
