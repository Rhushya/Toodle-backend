/**
 * Seed script to populate database with sample data
 * Creates users, posts, follows, likes, and comments for testing
 */
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function seedSampleData() {
	let connection;
	
	try {
		connection = await mysql.createConnection({
			host: process.env.DB_HOST,
			port: process.env.DB_PORT || 3306,
			database: process.env.DB_NAME,
			user: process.env.DB_USER,
			password: process.env.DB_PASSWORD,
		});

		console.log("🌱 Seeding sample data...\n");

		// ========================================
		// CREATE USERS
		// ========================================
		console.log("👥 Creating users...");
		const users = [
			{ username: "admin", email: "admin@socialhub.com", password: "admin123", full_name: "Admin User" },
			{ username: "john", email: "john@example.com", password: "john123", full_name: "John Doe" },
			{ username: "jane", email: "jane@example.com", password: "jane123", full_name: "Jane Smith" },
			{ username: "demo", email: "demo@example.com", password: "demo123", full_name: "Demo User" },
			{ username: "alex", email: "alex@example.com", password: "alex123", full_name: "Alex Johnson" },
			{ username: "sarah", email: "sarah@example.com", password: "sarah123", full_name: "Sarah Williams" },
		];

		const userIds = {};
		for (const user of users) {
			const [existing] = await connection.execute("SELECT id FROM users WHERE username = ?", [user.username]);
			if (existing.length > 0) {
				userIds[user.username] = existing[0].id;
				console.log(`   User '${user.username}' already exists (id: ${existing[0].id})`);
			} else {
				const hashedPassword = await bcrypt.hash(user.password, 10);
				const [result] = await connection.execute(
					"INSERT INTO users (username, email, password_hash, full_name, created_at) VALUES (?, ?, ?, ?, NOW())",
					[user.username, user.email, hashedPassword, user.full_name]
				);
				userIds[user.username] = result.insertId;
				console.log(`   ✅ Created user '${user.username}' (id: ${result.insertId})`);
			}
		}

		// ========================================
		// CREATE FOLLOWS
		// ========================================
		console.log("\n🔗 Creating follow relationships...");
		const follows = [
			["john", "jane"],
			["john", "alex"],
			["jane", "john"],
			["jane", "sarah"],
			["alex", "john"],
			["alex", "jane"],
			["sarah", "jane"],
			["demo", "john"],
			["demo", "jane"],
			["demo", "alex"],
		];

		for (const [follower, following] of follows) {
			await connection.execute(
				"INSERT IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, NOW())",
				[userIds[follower], userIds[following]]
			);
		}
		console.log(`   ✅ Created ${follows.length} follow relationships`);

		// ========================================
		// CREATE POSTS
		// ========================================
		console.log("\n📝 Creating posts...");
		const posts = [
			{ user: "john", content: "Just started learning Node.js! 🚀 Any tips for beginners?", media_url: null },
			{ user: "john", content: "Beautiful sunset today! 🌅 #photography #nature", media_url: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869" },
			{ user: "jane", content: "Working on a new project. Can't wait to share it with everyone! 💻", media_url: null },
			{ user: "jane", content: "Coffee and code - the perfect combo ☕️ #developerlife", media_url: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735" },
			{ user: "alex", content: "Just finished reading 'Clean Code'. Highly recommend it! 📚", media_url: null },
			{ user: "alex", content: "Weekend hiking trip was amazing! 🏔️ #adventure #outdoors", media_url: "https://images.unsplash.com/photo-1551632811-561732d1e306" },
			{ user: "sarah", content: "New blog post is up! Check it out 📖", media_url: null },
			{ user: "sarah", content: "Learning React has been such a journey! 💪 #webdev", media_url: null },
			{ user: "demo", content: "Hello everyone! This is my first post 👋", media_url: null },
			{ user: "admin", content: "Welcome to SocialHub! Feel free to explore and connect with others. 🎉", media_url: null },
		];

		const postIds = [];
		for (const post of posts) {
			const [result] = await connection.execute(
				"INSERT INTO posts (user_id, content, media_url, comments_enabled, is_deleted, created_at) VALUES (?, ?, ?, TRUE, FALSE, NOW())",
				[userIds[post.user], post.content, post.media_url]
			);
			postIds.push(result.insertId);
		}
		console.log(`   ✅ Created ${posts.length} posts`);

		// ========================================
		// CREATE LIKES
		// ========================================
		console.log("\n❤️ Creating likes...");
		const likes = [
			["jane", 0], ["alex", 0], ["sarah", 0],  // Post 1
			["jane", 1], ["alex", 1], ["sarah", 1], ["demo", 1],  // Post 2
			["john", 2], ["alex", 2],  // Post 3
			["john", 3], ["alex", 3], ["sarah", 3],  // Post 4
			["john", 4], ["jane", 4],  // Post 5
			["john", 5], ["jane", 5], ["demo", 5],  // Post 6
			["john", 6], ["jane", 6],  // Post 7
			["alex", 7], ["jane", 7],  // Post 8
			["john", 8], ["jane", 8], ["alex", 8],  // Post 9
			["john", 9], ["jane", 9], ["alex", 9], ["sarah", 9], ["demo", 9],  // Post 10
		];

		for (const [username, postIndex] of likes) {
			if (postIds[postIndex]) {
				await connection.execute(
					"INSERT IGNORE INTO likes (user_id, post_id, created_at) VALUES (?, ?, NOW())",
					[userIds[username], postIds[postIndex]]
				);
			}
		}
		console.log(`   ✅ Created ${likes.length} likes`);

		// ========================================
		// CREATE COMMENTS
		// ========================================
		console.log("\n💬 Creating comments...");
		const comments = [
			{ user: "jane", postIndex: 0, content: "Great to see you learning! Happy to help if you have questions." },
			{ user: "alex", postIndex: 0, content: "Start with the basics and build projects. That's the best way!" },
			{ user: "sarah", postIndex: 1, content: "Wow, stunning photo! 😍" },
			{ user: "john", postIndex: 2, content: "Can't wait to see what you're building!" },
			{ user: "alex", postIndex: 2, content: "Excited for the reveal! 🎉" },
			{ user: "john", postIndex: 3, content: "Same here! Coffee is essential ☕" },
			{ user: "jane", postIndex: 4, content: "Such a great book! Changed how I write code." },
			{ user: "jane", postIndex: 5, content: "Where did you go? Looks beautiful!" },
			{ user: "demo", postIndex: 5, content: "Amazing views! 🏔️" },
			{ user: "john", postIndex: 6, content: "Just read it. Great stuff!" },
			{ user: "alex", postIndex: 7, content: "Keep going! React is awesome once it clicks." },
			{ user: "jane", postIndex: 8, content: "Welcome aboard! 🎊" },
			{ user: "john", postIndex: 8, content: "Hello! Feel free to ask if you need help." },
			{ user: "demo", postIndex: 9, content: "Thanks for the warm welcome! 🙌" },
		];

		for (const comment of comments) {
			if (postIds[comment.postIndex]) {
				await connection.execute(
					"INSERT INTO comments (user_id, post_id, content, is_deleted, created_at) VALUES (?, ?, ?, FALSE, NOW())",
					[userIds[comment.user], postIds[comment.postIndex], comment.content]
				);
			}
		}
		console.log(`   ✅ Created ${comments.length} comments`);

		// ========================================
		// CREATE SCHEDULED POSTS
		// ========================================
		console.log("\n📅 Creating scheduled posts...");
		const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
		const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
		
		const scheduledPosts = [
			{ user: "john", content: "This is a scheduled post for tomorrow! 🗓️", scheduled_at: tomorrow },
			{ user: "jane", content: "Weekly update coming next week! Stay tuned 📢", scheduled_at: nextWeek },
		];

		for (const post of scheduledPosts) {
			await connection.execute(
				"INSERT INTO scheduled_posts (user_id, content, comments_enabled, scheduled_at, is_published, created_at) VALUES (?, ?, TRUE, ?, FALSE, NOW())",
				[userIds[post.user], post.content, post.scheduled_at]
			);
		}
		console.log(`   ✅ Created ${scheduledPosts.length} scheduled posts`);

		// ========================================
		// SUMMARY
		// ========================================
		console.log("\n========================================");
		console.log("   📊 SAMPLE DATA SUMMARY");
		console.log("========================================");
		console.log(`   👥 Users: 6`);
		console.log(`   🔗 Follows: ${follows.length}`);
		console.log(`   📝 Posts: ${posts.length}`);
		console.log(`   ❤️ Likes: ${likes.length}`);
		console.log(`   💬 Comments: ${comments.length}`);
		console.log(`   📅 Scheduled: ${scheduledPosts.length}`);
		console.log("========================================");
		console.log("\n✅ Sample data seeded successfully!\n");

		console.log("========================================");
		console.log("   🔐 LOGIN CREDENTIALS");
		console.log("========================================");
		console.log("   admin  / admin123");
		console.log("   john   / john123");
		console.log("   jane   / jane123");
		console.log("   alex   / alex123");
		console.log("   sarah  / sarah123");
		console.log("   demo   / demo123");
		console.log("========================================\n");

	} catch (error) {
		console.error("❌ Error seeding data:", error.message);
	} finally {
		if (connection) {
			await connection.end();
		}
	}
}

seedSampleData();
