const { query } = require("../utils/database");

/**
 * Scheduled posts model for managing posts scheduled for future publishing
 */

/**
 * Create a scheduled post
 * @param {Object} postData - Scheduled post data
 * @returns {Promise<Object>} Created scheduled post
 */
const createScheduledPost = async ({
	user_id,
	content,
	media_url,
	comments_enabled = true,
	scheduled_at,
}) => {
	const result = await query(
		`INSERT INTO scheduled_posts (user_id, content, media_url, comments_enabled, scheduled_at, created_at)
		 VALUES (?, ?, ?, ?, ?, NOW())`,
		[user_id, content, media_url, comments_enabled ? 1 : 0, scheduled_at]
	);

	// Fetch the created scheduled post
	const postResult = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, scheduled_at, is_published, created_at FROM scheduled_posts WHERE id = ?`,
		[result.insertId]
	);

	return postResult.rows[0];
};

/**
 * Get scheduled posts for a user
 * @param {number} userId - User ID
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of scheduled posts
 */
const getScheduledPosts = async (userId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, scheduled_at, is_published, created_at, updated_at
		 FROM scheduled_posts
		 WHERE user_id = ? AND is_published = FALSE
		 ORDER BY scheduled_at ASC
		 LIMIT ? OFFSET ?`,
		[userId, limit, offset]
	);

	return result.rows;
};

/**
 * Get a scheduled post by ID
 * @param {number} postId - Scheduled post ID
 * @param {number} userId - User ID (for ownership verification)
 * @returns {Promise<Object|null>} Scheduled post or null
 */
const getScheduledPostById = async (postId, userId) => {
	const result = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, scheduled_at, is_published, created_at, updated_at
		 FROM scheduled_posts
		 WHERE id = ? AND user_id = ?`,
		[postId, userId]
	);

	return result.rows[0] || null;
};

/**
 * Update a scheduled post
 * @param {number} postId - Scheduled post ID
 * @param {number} userId - User ID (for ownership verification)
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object|null>} Updated scheduled post or null
 */
const updateScheduledPost = async (
	postId,
	userId,
	{ content, media_url, comments_enabled, scheduled_at }
) => {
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
	if (scheduled_at !== undefined) {
		updates.push(`scheduled_at = ?`);
		values.push(scheduled_at);
	}

	if (updates.length === 0) {
		return null;
	}

	values.push(postId, userId);

	const result = await query(
		`UPDATE scheduled_posts
		 SET ${updates.join(", ")}, updated_at = NOW()
		 WHERE id = ? AND user_id = ? AND is_published = FALSE`,
		values
	);

	if (result.rowCount === 0) {
		return null;
	}

	// Fetch the updated scheduled post
	const postResult = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, scheduled_at, is_published, created_at, updated_at FROM scheduled_posts WHERE id = ?`,
		[postId]
	);

	return postResult.rows[0] || null;
};

/**
 * Delete a scheduled post
 * @param {number} postId - Scheduled post ID
 * @param {number} userId - User ID (for ownership verification)
 * @returns {Promise<boolean>} Success status
 */
const deleteScheduledPost = async (postId, userId) => {
	const result = await query(
		"DELETE FROM scheduled_posts WHERE id = ? AND user_id = ? AND is_published = FALSE",
		[postId, userId]
	);

	return result.rowCount > 0;
};

/**
 * Get posts due for publishing
 * @returns {Promise<Array>} Array of scheduled posts ready to be published
 */
const getPostsDueForPublishing = async () => {
	const result = await query(
		`SELECT id, user_id, content, media_url, comments_enabled, scheduled_at
		 FROM scheduled_posts
		 WHERE scheduled_at <= NOW() AND is_published = FALSE
		 ORDER BY scheduled_at ASC
		 LIMIT 100`
	);

	return result.rows;
};

/**
 * Mark a scheduled post as published
 * @param {number} postId - Scheduled post ID
 * @returns {Promise<boolean>} Success status
 */
const markAsPublished = async (postId) => {
	const result = await query(
		"UPDATE scheduled_posts SET is_published = TRUE, updated_at = NOW() WHERE id = ?",
		[postId]
	);

	return result.rowCount > 0;
};

module.exports = {
	createScheduledPost,
	getScheduledPosts,
	getScheduledPostById,
	updateScheduledPost,
	deleteScheduledPost,
	getPostsDueForPublishing,
	markAsPublished,
};
