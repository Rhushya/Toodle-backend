const {
  createPost,
  getPostById,
  getPostsByUserId,
  deletePost,
  getFeedPosts,
  updatePost,
  getPostWithStats,
} = require("../models/post.js");
const { getFollowingIds } = require("../models/follow");
const { hasUserLikedPost } = require("../models/like");
const logger = require("../utils/logger");

/**
 * Create a new post
 */
const create = async (req, res) => {
  try {
    const { content, media_url, comments_enabled } = req.validatedData;
    const userId = req.user.id;

    const post = await createPost({
      user_id: userId,
      content,
      media_url,
      comments_enabled,
    });

    logger.verbose(`User ${userId} created post ${post.id}`);

    res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    logger.critical("Create post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get a single post by ID with engagement stats
 */
const getById = async (req, res) => {
  try {
    const { post_id } = req.params;
    const postId = parseInt(post_id);

    const post = await getPostWithStats(postId);

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Check if current user has liked this post
    let has_liked = false;
    if (req.user) {
      has_liked = await hasUserLikedPost(req.user.id, postId);
    }

    res.json({
      post: {
        ...post,
        has_liked,
      },
    });
  } catch (error) {
    logger.critical("Get post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get posts by a specific user
 */
const getUserPosts = async (req, res) => {
  try {
    const { user_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const posts = await getPostsByUserId(parseInt(user_id), limit, offset);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get user posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get current user's posts
 */
const getMyPosts = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const posts = await getPostsByUserId(userId, limit, offset);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get my posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Delete a post
 */
const remove = async (req, res) => {
  try {
    const { post_id } = req.params;
    const userId = req.user.id;

    const success = await deletePost(parseInt(post_id), userId);

    if (!success) {
      return res.status(404).json({ error: "Post not found or unauthorized" });
    }

    logger.verbose(`User ${userId} deleted post ${post_id}`);

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    logger.critical("Delete post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get content feed (posts from followed users + own posts)
 */
const getFeed = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Get IDs of users the current user follows
    const followingIds = await getFollowingIds(userId);

    // Get feed posts
    const posts = await getFeedPosts(userId, followingIds, limit, offset);

    // Add has_liked flag to each post
    const postsWithLikeStatus = await Promise.all(
      posts.map(async (post) => {
        const has_liked = await hasUserLikedPost(userId, post.id);
        return {
          ...post,
          has_liked,
        };
      })
    );

    res.json({
      posts: postsWithLikeStatus,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get feed error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Update a post
 */
const update = async (req, res) => {
  try {
    const { post_id } = req.params;
    const userId = req.user.id;
    const postId = parseInt(post_id);
    const { content, media_url, comments_enabled } = req.validatedData;

    // Check if there's anything to update
    if (content === undefined && media_url === undefined && comments_enabled === undefined) {
      return res.status(400).json({ error: "No fields to update" });
    }

    const post = await updatePost(postId, userId, {
      content,
      media_url,
      comments_enabled,
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found or unauthorized" });
    }

    logger.verbose(`User ${userId} updated post ${postId}`);

    res.json({
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    logger.critical("Update post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  create,
  getById,
  getUserPosts,
  getMyPosts,
  remove,
  getFeed,
  update,
};
