const { query } = require("../utils/database");

/**
 * Post model for database operations
 */

/**
 * Create a new post
 * @param {Object} postData - Post data
 * @returns {Promise<Object>} Created post
 */
const createPost = async ({
	user_id,
	content,
	media_url,
	comments_enabled = true,
}) => {
	const result = await query(
		`INSERT INTO posts (user_id, content, media_url, comments_enabled, created_at, is_deleted)
		 VALUES (?, ?, ?, ?, NOW(), FALSE)`,
		[user_id, content, media_url, comments_enabled ? 1 : 0]
	);

	// Fetch the created post
	const postResult = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, created_at FROM posts WHERE id = ?`,
		[result.insertId]
	);

	return postResult.rows[0];
};

/**
 * Get post by ID
 * @param {number} postId - Post ID
 * @returns {Promise<Object|null>} Post object or null
 */
const getPostById = async (postId) => {
	const result = await query(
		`SELECT p.*, u.username, u.full_name
		 FROM posts p
		 JOIN users u ON p.user_id = u.id
		 WHERE p.id = ? AND p.is_deleted = FALSE`,
		[postId]
	);

	return result.rows[0] || null;
};

/**
 * Get posts by user ID
 * @param {number} userId - User ID
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of posts
 */
const getPostsByUserId = async (userId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT p.*, u.username, u.full_name
		 FROM posts p
		 JOIN users u ON p.user_id = u.id
		 WHERE p.user_id = ? AND p.is_deleted = FALSE
		 ORDER BY p.created_at DESC
		 LIMIT ? OFFSET ?`,
		[userId, limit, offset]
	);

	return result.rows;
};

/**
 * Delete a post
 * @param {number} postId - Post ID
 * @param {number} userId - User ID (for ownership verification)
 * @returns {Promise<boolean>} Success status
 */
const deletePost = async (postId, userId) => {
	const result = await query(
		"UPDATE posts SET is_deleted = TRUE WHERE id = ? AND user_id = ? AND is_deleted = FALSE",
		[postId, userId]
	);

	return result.rowCount > 0;
};

/**
 * Get feed posts (posts from followed users + own posts)
 * @param {number} userId - Current user ID
 * @param {Array} followingIds - Array of user IDs that the current user follows
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of posts for the feed
 */
const getFeedPosts = async (userId, followingIds, limit = 20, offset = 0) => {
	// Include user's own posts and posts from followed users
	const userIds = [userId, ...followingIds];

	if (userIds.length === 0) {
		return [];
	}

	// Create placeholders for the IN clause
	const placeholders = userIds.map(() => '?').join(',');

	const result = await query(
		`SELECT p.*, u.username, u.full_name,
		        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
		        (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND is_deleted = FALSE) as comment_count
		 FROM posts p
		 JOIN users u ON p.user_id = u.id
		 WHERE p.user_id IN (${placeholders}) AND p.is_deleted = FALSE AND u.is_deleted = FALSE
		 ORDER BY p.created_at DESC
		 LIMIT ? OFFSET ?`,
		[...userIds, limit, offset]
	);

	return result.rows;
};

/**
 * Update a post
 * @param {number} postId - Post ID
 * @param {number} userId - User ID (for ownership verification)
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object|null>} Updated post or null
 */
const updatePost = async (postId, userId, { content, media_url, comments_enabled }) => {
	const updates = [];
	const values = [];

	if (content !== undefined) {
		updates.push(`content = ?`);
		values.push(content);
	}
	if (media_url !== undefined) {
		updates.push(`media_url = ?`);
		values.push(media_url);
	}
	if (comments_enabled !== undefined) {
		updates.push(`comments_enabled = ?`);
		values.push(comments_enabled ? 1 : 0);
	}

	if (updates.length === 0) {
		return null;
	}

	values.push(postId, userId);

	const result = await query(
		`UPDATE posts
		 SET ${updates.join(", ")}, updated_at = NOW()
		 WHERE id = ? AND user_id = ? AND is_deleted = FALSE`,
		values
	);

	if (result.rowCount === 0) {
		return null;
	}

	// Fetch and return the updated post
	const postResult = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, created_at, updated_at FROM posts WHERE id = ?`,
		[postId]
	);

	return postResult.rows[0] || null;
};

/**
 * Get post with engagement stats
 * @param {number} postId - Post ID
 * @returns {Promise<Object|null>} Post with like and comment counts
 */
const getPostWithStats = async (postId) => {
	const result = await query(
		`SELECT p.*, u.username, u.full_name,
		        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
		        (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND is_deleted = FALSE) as comment_count
		 FROM posts p
		 JOIN users u ON p.user_id = u.id
		 WHERE p.id = ? AND p.is_deleted = FALSE`,
		[postId]
	);

	return result.rows[0] || null;
};

module.exports = {
	createPost,
	getPostById,
	getPostsByUserId,
	deletePost,
	getFeedPosts,
	updatePost,
	getPostWithStats,
};
