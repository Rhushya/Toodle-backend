const { getPostsDueForPublishing, markAsPublished } = require("../models/scheduled");
const { createPost } = require("../models/post");
const logger = require("./logger");

/**
 * Scheduler utility for publishing scheduled posts
 */

let schedulerInterval = null;

/**
 * Process and publish scheduled posts that are due
 */
const processScheduledPosts = async () => {
	try {
		const duePosts = await getPostsDueForPublishing();

		if (duePosts.length === 0) {
			return;
		}

		logger.verbose(`Processing ${duePosts.length} scheduled posts`);

		for (const scheduledPost of duePosts) {
			try {
				// Create the actual post
				const post = await createPost({
					user_id: scheduledPost.user_id,
					content: scheduledPost.content,
					media_url: scheduledPost.media_url,
					comments_enabled: scheduledPost.comments_enabled,
				});

				// Mark the scheduled post as published
				await markAsPublished(scheduledPost.id);

				logger.verbose(
					`Published scheduled post ${scheduledPost.id} as post ${post.id}`
				);
			} catch (error) {
				logger.critical(
					`Failed to publish scheduled post ${scheduledPost.id}:`,
					error
				);
			}
		}
	} catch (error) {
		logger.critical("Scheduler error:", error);
	}
};

/**
 * Start the scheduler
 * @param {number} intervalMs - Interval in milliseconds between checks (default: 60000 = 1 minute)
 */
const startScheduler = (intervalMs = 60000) => {
	if (schedulerInterval) {
		logger.verbose("Scheduler already running");
		return;
	}

	logger.verbose(`Starting scheduler with ${intervalMs}ms interval`);

	// Run immediately on start
	processScheduledPosts();

	// Then run at regular intervals
	schedulerInterval = setInterval(processScheduledPosts, intervalMs);
};

/**
 * Stop the scheduler
 */
const stopScheduler = () => {
	if (schedulerInterval) {
		clearInterval(schedulerInterval);
		schedulerInterval = null;
		logger.verbose("Scheduler stopped");
	}
};

module.exports = {
	processScheduledPosts,
	startScheduler,
	stopScheduler,
};
