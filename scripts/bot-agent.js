/**
 * Bot Agent - Posts random content every 10 seconds
 * Simulates live activity on the platform
 */

const bcrypt = require('bcryptjs');

// Bot configuration
const BOT_USERNAME = 'bot';
const BOT_PASSWORD = 'bot123';
const BOT_FULLNAME = '🤖 SocialBot';
const BOT_EMAIL = 'bot@socialhub.com';
const POST_INTERVAL = 10000; // 10 seconds

// Random content for bot posts
const BOT_POSTS = [
    "Hello everyone! 👋 I'm the SocialHub bot bringing you live updates!",
    "🚀 Just checking in! How's everyone doing today?",
    "💡 Pro tip: Follow more users to see a better feed!",
    "🔥 This platform is on fire! So many great posts today!",
    "☕ Coffee break! Who else needs caffeine right now?",
    "🎉 Another great day on SocialHub! Keep those posts coming!",
    "🌟 Reminder: Be kind to each other in the comments!",
    "📱 Did you know you can add multiple accounts? Try it out!",
    "🎯 Goal for today: Follow 5 new people and make new connections!",
    "💬 What's everyone up to? Drop a comment below!",
    "🌈 Spreading positivity one post at a time!",
    "⏰ Time flies when you're having fun on SocialHub!",
    "🎨 Creativity is intelligence having fun - Einstein",
    "📸 Share your favorite moments with media posts!",
    "🔔 Don't forget to check your notifications!",
    "🌍 Connecting people around the world, one post at a time!",
    "💪 Keep pushing forward! You've got this!",
    "🎵 What music are you listening to right now?",
    "📚 Currently reading? Share your book recommendations!",
    "🍕 Pizza or Tacos? The eternal debate continues...",
    "🏃 Who else is hitting the gym today?",
    "🎮 Any gamers here? What are you playing?",
    "🌅 Beautiful day outside! Don't forget to touch grass!",
    "🤔 Random thought: Why do we park in driveways and drive on parkways?",
    "✨ Magic happens when you believe in yourself!",
];

const BOT_COMMENTS = [
    "Great post! 👍",
    "I totally agree with this!",
    "Thanks for sharing! 🙏",
    "This is awesome!",
    "Keep up the great content!",
    "Love this! ❤️",
    "So true!",
    "Interesting perspective!",
    "Well said! 👏",
    "This made my day!",
];

// Database setup
require('dotenv').config();
const mysql = require('mysql2/promise');

let db;

async function connectDB() {
    db = await mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'social_media_db',
        waitForConnections: true,
        connectionLimit: 5
    });
    console.log('🤖 Bot connected to database');
}

async function ensureBotUser() {
    // Check if bot user exists
    const [users] = await db.query('SELECT id FROM users WHERE username = ?', [BOT_USERNAME]);
    
    if (users.length === 0) {
        // Create bot user
        const hashedPassword = await bcrypt.hash(BOT_PASSWORD, 10);
        const [result] = await db.query(
            'INSERT INTO users (username, email, password_hash, full_name) VALUES (?, ?, ?, ?)',
            [BOT_USERNAME, BOT_EMAIL, hashedPassword, BOT_FULLNAME]
        );
        console.log(`🤖 Created bot user: ${BOT_USERNAME} / ${BOT_PASSWORD}`);
        return result.insertId;
    }
    
    return users[0].id;
}

function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

async function createBotPost(botId) {
    const content = getRandomItem(BOT_POSTS);
    await db.query(
        'INSERT INTO posts (user_id, content, comments_enabled) VALUES (?, ?, TRUE)',
        [botId, content]
    );
    console.log(`📝 Bot posted: "${content.substring(0, 50)}..."`);
}

async function likeSomePosts(botId) {
    // Get random posts that bot hasn't liked yet
    const [posts] = await db.query(`
        SELECT p.id FROM posts p
        WHERE p.user_id != ?
        AND p.id NOT IN (SELECT post_id FROM likes WHERE user_id = ?)
        ORDER BY RAND()
        LIMIT 3
    `, [botId, botId]);
    
    for (const post of posts) {
        try {
            await db.query('INSERT IGNORE INTO likes (user_id, post_id) VALUES (?, ?)', [botId, post.id]);
            console.log(`❤️ Bot liked post #${post.id}`);
        } catch (e) {}
    }
}

async function commentOnPosts(botId) {
    // Get random posts to comment on
    const [posts] = await db.query(`
        SELECT p.id FROM posts p
        WHERE p.user_id != ?
        AND p.comments_enabled = TRUE
        ORDER BY RAND()
        LIMIT 1
    `, [botId]);
    
    for (const post of posts) {
        const comment = getRandomItem(BOT_COMMENTS);
        await db.query(
            'INSERT INTO comments (user_id, post_id, content) VALUES (?, ?, ?)',
            [botId, post.id, comment]
        );
        console.log(`💬 Bot commented on post #${post.id}: "${comment}"`);
    }
}

async function followSomeUsers(botId) {
    // Get random users bot isn't following
    const [users] = await db.query(`
        SELECT u.id FROM users u
        WHERE u.id != ?
        AND u.id NOT IN (SELECT following_id FROM follows WHERE follower_id = ?)
        ORDER BY RAND()
        LIMIT 2
    `, [botId, botId]);
    
    for (const user of users) {
        try {
            await db.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [botId, user.id]);
            console.log(`👥 Bot followed user #${user.id}`);
        } catch (e) {}
    }
}

async function botAction(botId) {
    const action = Math.random();
    
    try {
        if (action < 0.4) {
            // 40% chance to post
            await createBotPost(botId);
        } else if (action < 0.65) {
            // 25% chance to like
            await likeSomePosts(botId);
        } else if (action < 0.85) {
            // 20% chance to comment
            await commentOnPosts(botId);
        } else {
            // 15% chance to follow
            await followSomeUsers(botId);
        }
    } catch (error) {
        console.error('Bot action error:', error.message);
    }
}

async function startBot() {
    console.log('🤖 Starting SocialHub Bot Agent...');
    console.log(`⏰ Bot will act every ${POST_INTERVAL/1000} seconds\n`);
    
    await connectDB();
    const botId = await ensureBotUser();
    
    console.log(`\n🔐 Bot Login Credentials: ${BOT_USERNAME} / ${BOT_PASSWORD}\n`);
    console.log('──────────────────────────────────────────');
    
    // Initial action
    await botAction(botId);
    
    // Schedule periodic actions
    setInterval(() => botAction(botId), POST_INTERVAL);
}

// Run the bot
startBot().catch(err => {
    console.error('Bot failed to start:', err);
    process.exit(1);
});
