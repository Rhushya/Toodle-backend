/**
 * Seed script to create default users
 */
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function seedUsers() {
	let connection;
	
	try {
		connection = await mysql.createConnection({
			host: process.env.DB_HOST,
			port: process.env.DB_PORT || 3306,
			database: process.env.DB_NAME,
			user: process.env.DB_USER,
			password: process.env.DB_PASSWORD,
		});

		console.log("Creating default users...\n");

		// Default users to create
		const defaultUsers = [
			{
				username: "admin",
				email: "admin@socialhub.com",
				password: "admin123",
				full_name: "Admin User"
			},
			{
				username: "john",
				email: "john@example.com",
				password: "john123",
				full_name: "John Doe"
			},
			{
				username: "jane",
				email: "jane@example.com",
				password: "jane123",
				full_name: "Jane Smith"
			},
			{
				username: "demo",
				email: "demo@example.com",
				password: "demo123",
				full_name: "Demo User"
			}
		];

		for (const user of defaultUsers) {
			// Check if user exists
			const [existing] = await connection.execute(
				"SELECT id FROM users WHERE username = ?",
				[user.username]
			);

			if (existing.length > 0) {
				console.log(`User '${user.username}' already exists, skipping...`);
				continue;
			}

			// Create user
			const hashedPassword = await bcrypt.hash(user.password, 10);
			await connection.execute(
				`INSERT INTO users (username, email, password_hash, full_name, created_at)
				 VALUES (?, ?, ?, ?, NOW())`,
				[user.username, user.email, hashedPassword, user.full_name]
			);

			console.log(`✅ Created user: ${user.username}`);
		}

		console.log("\n========================================");
		console.log("Default Login Credentials:");
		console.log("========================================");
		console.log("Username: admin     | Password: admin123");
		console.log("Username: john      | Password: john123");
		console.log("Username: jane      | Password: jane123");
		console.log("Username: demo      | Password: demo123");
		console.log("========================================\n");

	} catch (error) {
		console.error("Error seeding users:", error.message);
	} finally {
		if (connection) {
			await connection.end();
		}
	}
}

seedUsers();
