const { query } = require("../utils/database");

/**
 * Comment model for managing post comments
 */

/**
 * Create a comment on a post
 * @param {number} userId - ID of the user creating the comment
 * @param {number} postId - ID of the post being commented on
 * @param {string} content - Comment content
 * @returns {Promise<Object>} Created comment
 */
const createComment = async (userId, postId, content) => {
	const result = await query(
		`INSERT INTO comments (user_id, post_id, content, created_at)
		 VALUES (?, ?, ?, NOW())`,
		[userId, postId, content]
	);

	// Fetch the created comment
	const commentResult = await query(
		`SELECT id, user_id, post_id, content, created_at FROM comments WHERE id = ?`,
		[result.insertId]
	);

	return commentResult.rows[0];
};

/**
 * Update a comment
 * @param {number} commentId - Comment ID
 * @param {number} userId - User ID (for ownership verification)
 * @param {string} content - New comment content
 * @returns {Promise<Object|null>} Updated comment or null
 */
const updateComment = async (commentId, userId, content) => {
	const result = await query(
		`UPDATE comments
		 SET content = ?, updated_at = NOW()
		 WHERE id = ? AND user_id = ? AND is_deleted = FALSE`,
		[content, commentId, userId]
	);

	if (result.rowCount === 0) {
		return null;
	}

	// Fetch the updated comment
	const commentResult = await query(
		`SELECT id, user_id, post_id, content, created_at, updated_at FROM comments WHERE id = ?`,
		[commentId]
	);

	return commentResult.rows[0] || null;
};

/**
 * Delete a comment (soft delete)
 * @param {number} commentId - Comment ID
 * @param {number} userId - User ID (for ownership verification)
 * @returns {Promise<boolean>} Success status
 */
const deleteComment = async (commentId, userId) => {
	const result = await query(
		`UPDATE comments
		 SET is_deleted = TRUE
		 WHERE id = ? AND user_id = ? AND is_deleted = FALSE`,
		[commentId, userId]
	);

	return result.rowCount > 0;
};

/**
 * Get comments for a post
 * @param {number} postId - Post ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of comments
 */
const getPostComments = async (postId, limit = 20, offset = 0) => {
	const result = await query(
		`SELECT c.id, c.user_id, c.post_id, c.content, c.created_at, c.updated_at,
		        u.username, u.full_name
		 FROM comments c
		 JOIN users u ON c.user_id = u.id
		 WHERE c.post_id = ? AND c.is_deleted = FALSE AND u.is_deleted = FALSE
		 ORDER BY c.created_at ASC
		 LIMIT ? OFFSET ?`,
		[postId, limit, offset]
	);

	return result.rows;
};

/**
 * Get a comment by ID
 * @param {number} commentId - Comment ID
 * @returns {Promise<Object|null>} Comment object or null
 */
const getCommentById = async (commentId) => {
	const result = await query(
		`SELECT c.id, c.user_id, c.post_id, c.content, c.created_at, c.updated_at,
		        u.username, u.full_name
		 FROM comments c
		 JOIN users u ON c.user_id = u.id
		 WHERE c.id = ? AND c.is_deleted = FALSE`,
		[commentId]
	);

	return result.rows[0] || null;
};

/**
 * Get comment count for a post
 * @param {number} postId - Post ID
 * @returns {Promise<number>} Number of comments
 */
const getCommentCount = async (postId) => {
	const result = await query(
		"SELECT COUNT(*) as count FROM comments WHERE post_id = ? AND is_deleted = FALSE",
		[postId]
	);

	return parseInt(result.rows[0].count);
};

module.exports = {
	createComment,
	updateComment,
	deleteComment,
	getPostComments,
	getCommentById,
	getCommentCount,
};
