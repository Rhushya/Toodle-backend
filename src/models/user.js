const { query } = require("../utils/database");
const bcrypt = require("bcryptjs");

/**
 * User model for database operations
 */

/**
 * Create a new user
 * @param {Object} userData - User data
 * @returns {Promise<Object>} Created user
 */
const createUser = async ({ username, email, password, full_name }) => {
	const hashedPassword = await bcrypt.hash(password, 10);

	const result = await query(
		`INSERT INTO users (username, email, password_hash, full_name, created_at)
		 VALUES (?, ?, ?, ?, NOW())`,
		[username, email, hashedPassword, full_name]
	);

	// Fetch the created user
	const userResult = await query(
		`SELECT id, username, email, full_name, created_at FROM users WHERE id = ?`,
		[result.insertId]
	);

	return userResult.rows[0];
};

/**
 * Find user by username
 * @param {string} username - Username to search for
 * @returns {Promise<Object|null>} User object or null
 */
const getUserByUsername = async (username) => {
	const result = await query("SELECT * FROM users WHERE username = ?", [
		username,
	]);

	return result.rows[0] || null;
};

/**
 * Find user by ID
 * @param {number} id - User ID
 * @returns {Promise<Object|null>} User object or null
 */
const getUserById = async (id) => {
	const result = await query(
		"SELECT id, username, email, full_name, created_at FROM users WHERE id = ?",
		[id]
	);

	return result.rows[0] || null;
};

/**
 * Verify user password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} Password match result
 */
const verifyPassword = async (plainPassword, hashedPassword) => {
	return await bcrypt.compare(plainPassword, hashedPassword);
};

/**
 * Search for users by name or username
 * @param {string} searchQuery - Search term
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of matching users
 */
const searchUsers = async (searchQuery, limit = 20, offset = 0) => {
	const searchPattern = `%${searchQuery}%`;
	const startsWithPattern = `${searchQuery}%`;

	const result = await query(
		`SELECT id, username, email, full_name, created_at
		 FROM users
		 WHERE is_deleted = FALSE
		   AND (username LIKE ? OR full_name LIKE ?)
		 ORDER BY 
		   CASE 
		     WHEN username LIKE ? THEN 1
		     WHEN full_name LIKE ? THEN 2
		     ELSE 3
		   END,
		   username
		 LIMIT ? OFFSET ?`,
		[searchPattern, searchPattern, startsWithPattern, startsWithPattern, limit, offset]
	);

	return result.rows;
};

/**
 * Get user profile with follower/following counts
 * @param {number} userId - User ID
 * @returns {Promise<Object|null>} User profile with counts
 */
const getUserProfile = async (userId) => {
	const result = await query(
		`SELECT u.id, u.username, u.email, u.full_name, u.created_at,
		        (SELECT COUNT(*) FROM follows WHERE following_id = u.id) as followers_count,
		        (SELECT COUNT(*) FROM follows WHERE follower_id = u.id) as following_count
		 FROM users u
		 WHERE u.id = ? AND u.is_deleted = FALSE`,
		[userId]
	);

	return result.rows[0] || null;
};

module.exports = {
	createUser,
	getUserByUsername,
	getUserById,
	verifyPassword,
	searchUsers,
	getUserProfile,
};
