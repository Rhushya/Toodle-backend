const {
	createComment,
	updateComment,
	deleteComment,
	getPostComments,
	getCommentById,
	getCommentCount,
} = require("../models/comment");
const { getPostById } = require("../models/post");
const logger = require("../utils/logger");

/**
 * Create a comment on a post
 */
const create = async (req, res) => {
	try {
		const { post_id } = req.params;
		const { content } = req.validatedData;
		const userId = req.user.id;
		const postId = parseInt(post_id);

		// Check if post exists
		const post = await getPostById(postId);
		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		}

		// Check if comments are enabled on this post
		if (!post.comments_enabled) {
			return res.status(403).json({ error: "Comments are disabled on this post" });
		}

		const comment = await createComment(userId, postId, content);

		logger.verbose(`User ${userId} commented on post ${postId}`);

		res.status(201).json({
			message: "Comment created successfully",
			comment: {
				...comment,
				username: req.user.username,
				full_name: req.user.full_name,
			},
		});
	} catch (error) {
		logger.critical("Create comment error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Update a comment
 */
const update = async (req, res) => {
	try {
		const { comment_id } = req.params;
		const { content } = req.validatedData;
		const userId = req.user.id;
		const commentId = parseInt(comment_id);

		const comment = await updateComment(commentId, userId, content);

		if (!comment) {
			return res.status(404).json({ error: "Comment not found or unauthorized" });
		}

		logger.verbose(`User ${userId} updated comment ${commentId}`);

		res.json({
			message: "Comment updated successfully",
			comment,
		});
	} catch (error) {
		logger.critical("Update comment error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Delete a comment
 */
const remove = async (req, res) => {
	try {
		const { comment_id } = req.params;
		const userId = req.user.id;
		const commentId = parseInt(comment_id);

		const success = await deleteComment(commentId, userId);

		if (!success) {
			return res.status(404).json({ error: "Comment not found or unauthorized" });
		}

		logger.verbose(`User ${userId} deleted comment ${commentId}`);

		res.json({ message: "Comment deleted successfully" });
	} catch (error) {
		logger.critical("Delete comment error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get comments for a post
 */
const getComments = async (req, res) => {
	try {
		const { post_id } = req.params;
		const postId = parseInt(post_id);
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		// Check if post exists
		const post = await getPostById(postId);
		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		}

		const comments = await getPostComments(postId, limit, offset);
		const totalComments = await getCommentCount(postId);

		res.json({
			comments,
			total_count: totalComments,
			pagination: {
				page,
				limit,
				hasMore: comments.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get comments error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get a single comment by ID
 */
const getById = async (req, res) => {
	try {
		const { comment_id } = req.params;
		const commentId = parseInt(comment_id);

		const comment = await getCommentById(commentId);

		if (!comment) {
			return res.status(404).json({ error: "Comment not found" });
		}

		res.json({ comment });
	} catch (error) {
		logger.critical("Get comment error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

module.exports = {
	create,
	update,
	remove,
	getComments,
	getById,
};
