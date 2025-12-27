const { query } = require("../utils/database");

/**
 * Like model for managing post likes
 */

/**
 * Like a post
 * @param {number} userId - ID of the user liking the post
 * @param {number} postId - ID of the post being liked
 * @returns {Promise<Object|null>} Like object or null if already liked
 */
const likePost = async (userId, postId) => {
	// Use INSERT IGNORE to handle duplicate likes gracefully
	const result = await query(
		`INSERT IGNORE INTO likes (user_id, post_id, created_at)
		 VALUES (?, ?, NOW())`,
		[userId, postId]
	);

	if (result.rowCount === 0) {
		// Already liked, return null to indicate no new like was created
		return null;
	}

	// Fetch the created like record
	const likeResult = await query(
		`SELECT id, user_id, post_id, created_at FROM likes WHERE id = ?`,
		[result.insertId]
	);

	return likeResult.rows[0] || null;
};

/**
 * Unlike a post
 * @param {number} userId - ID of the user unliking the post
 * @param {number} postId - ID of the post being unliked
 * @returns {Promise<boolean>} Success status
 */
const unlikePost = async (userId, postId) => {
	const result = await query(
		"DELETE FROM likes WHERE user_id = ? AND post_id = ?",
		[userId, postId]
	);

	return result.rowCount > 0;
};

/**
 * Get users who liked a post
 * @param {number} postId - Post ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of users who liked the post
 */
const getPostLikes = async (postId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT u.id, u.username, u.full_name, l.created_at as liked_at
		 FROM likes l
		 JOIN users u ON l.user_id = u.id
		 WHERE l.post_id = ? AND u.is_deleted = FALSE
		 ORDER BY l.created_at DESC
		 LIMIT ? OFFSET ?`,
		[postId, limit, offset]
	);

	return result.rows;
};

/**
 * Get like count for a post
 * @param {number} postId - Post ID
 * @returns {Promise<number>} Number of likes
 */
const getLikeCount = async (postId) => {
	const result = await query(
		"SELECT COUNT(*) as count FROM likes WHERE post_id = ?",
		[postId]
	);

	return parseInt(result.rows[0].count);
};

/**
 * Check if a user has liked a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<boolean>} Whether the user has liked the post
 */
const hasUserLikedPost = async (userId, postId) => {
	const result = await query(
		"SELECT id FROM likes WHERE user_id = ? AND post_id = ?",
		[userId, postId]
	);

	return result.rows.length > 0;
};

/**
 * Get posts liked by a user
 * @param {number} userId - User ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of liked posts
 */
const getUserLikedPosts = async (userId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT p.*, u.username, u.full_name, l.created_at as liked_at
		 FROM likes l
		 JOIN posts p ON l.post_id = p.id
		 JOIN users u ON p.user_id = u.id
		 WHERE l.user_id = ? AND p.is_deleted = FALSE
		 ORDER BY l.created_at DESC
		 LIMIT ? OFFSET ?`,
		[userId, limit, offset]
	);

	return result.rows;
};

module.exports = {
	likePost,
	unlikePost,
	getPostLikes,
	getLikeCount,
	hasUserLikedPost,
	getUserLikedPosts,
};
