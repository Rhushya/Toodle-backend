const {
	likePost,
	unlikePost,
	getPostLikes,
	getLikeCount,
	hasUserLikedPost,
	getUserLikedPosts,
} = require("../models/like");
const { getPostById } = require("../models/post");
const logger = require("../utils/logger");

/**
 * Like a post
 */
const like = async (req, res) => {
	try {
		const { post_id } = req.params;
		const userId = req.user.id;
		const postId = parseInt(post_id);

		// Check if post exists
		const post = await getPostById(postId);
		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		}

		// Check if already liked
		const alreadyLiked = await hasUserLikedPost(userId, postId);
		if (alreadyLiked) {
			return res.status(400).json({ error: "Already liked this post" });
		}

		const result = await likePost(userId, postId);

		logger.verbose(`User ${userId} liked post ${postId}`);

		res.status(201).json({
			message: "Post liked successfully",
			like: result,
		});
	} catch (error) {
		logger.critical("Like error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Unlike a post
 */
const unlike = async (req, res) => {
	try {
		const { post_id } = req.params;
		const userId = req.user.id;
		const postId = parseInt(post_id);

		const success = await unlikePost(userId, postId);

		if (!success) {
			return res.status(404).json({ error: "Like not found" });
		}

		logger.verbose(`User ${userId} unliked post ${postId}`);

		res.json({ message: "Post unliked successfully" });
	} catch (error) {
		logger.critical("Unlike error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get likes for a post
 */
const getLikes = async (req, res) => {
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

		const likes = await getPostLikes(postId, limit, offset);
		const totalLikes = await getLikeCount(postId);

		res.json({
			likes,
			total_count: totalLikes,
			pagination: {
				page,
				limit,
				hasMore: likes.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get likes error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

/**
 * Get posts liked by current user
 */
const getMyLikedPosts = async (req, res) => {
	try {
		const userId = req.user.id;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 20;
		const offset = (page - 1) * limit;

		const posts = await getUserLikedPosts(userId, limit, offset);

		res.json({
			posts,
			pagination: {
				page,
				limit,
				hasMore: posts.length === limit,
			},
		});
	} catch (error) {
		logger.critical("Get liked posts error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
};

module.exports = {
	like,
	unlike,
	getLikes,
	getMyLikedPosts,
};
