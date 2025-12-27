const {
	createScheduledPost,
	getScheduledPosts,
	getScheduledPostById,
	updateScheduledPost,
	deleteScheduledPost,
} = require("../models/scheduled");
const logger = require("../utils/logger");

/**
 * Create a scheduled post
 */
const create = async (req, res) => {
	try {
		const { content, media_url, comments_enabled, scheduled_at } = req.validatedData;
		const userId = req.user.id;

		const post = await createScheduledPost({
			user_id: userId,
			content,
			media_url,
			comments_enabled,
			scheduled_at,
		});

		logger.verbose(`User ${userId} scheduled post ${post.id} for ${scheduled_at}`);

		res.status(201).json({
			message: "Post scheduled successfully",
			scheduled_post: post,
		});
	} catch (error) {
		logger.critical("Create scheduled post error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get user's scheduled posts
 */
const getAll = async (req, res) => {
	try {
		const userId = req.user.id;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		const posts = await getScheduledPosts(userId, limit, offset);

		res.json({
			scheduled_posts: posts,
			pagination: {
				page,
				limit,
				hasMore: posts.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get scheduled posts error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get a single scheduled post
 */
const getById = async (req, res) => {
	try {
		const { post_id } = req.params;
		const userId = req.user.id;
		const postId = parseInt(post_id);

		const post = await getScheduledPostById(postId, userId);

		if (!post) {
			return res.status(404).json({ error: "Scheduled post not found" });
		}

		res.json({ scheduled_post: post });
	} catch (error) {
		logger.critical("Get scheduled post error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Update a scheduled post
 */
const update = async (req, res) => {
	try {
		const { post_id } = req.params;
		const userId = req.user.id;
		const postId = parseInt(post_id);
		const { content, media_url, comments_enabled, scheduled_at } = req.validatedData;

		// Check if there's anything to update
		if (
			content === undefined &&
			media_url === undefined &&
			comments_enabled === undefined &&
			scheduled_at === undefined
		) {
			return res.status(400).json({ error: "No fields to update" });
		}

		const post = await updateScheduledPost(postId, userId, {
			content,
			media_url,
			comments_enabled,
			scheduled_at,
		});

		if (!post) {
			return res
				.status(404)
				.json({ error: "Scheduled post not found or already published" });
		}

		logger.verbose(`User ${userId} updated scheduled post ${postId}`);

		res.json({
			message: "Scheduled post updated successfully",
			scheduled_post: post,
		});
	} catch (error) {
		logger.critical("Update scheduled post error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Delete a scheduled post
 */
const remove = async (req, res) => {
	try {
		const { post_id } = req.params;
		const userId = req.user.id;
		const postId = parseInt(post_id);

		const success = await deleteScheduledPost(postId, userId);

		if (!success) {
			return res
				.status(404)
				.json({ error: "Scheduled post not found or already published" });
		}

		logger.verbose(`User ${userId} deleted scheduled post ${postId}`);

		res.json({ message: "Scheduled post deleted successfully" });
	} catch (error) {
		logger.critical("Delete scheduled post error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

module.exports = {
	create,
	getAll,
	getById,
	update,
	remove,
};
