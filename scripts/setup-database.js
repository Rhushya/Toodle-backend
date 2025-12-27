const mysql = require("mysql2/promise");
require("dotenv").config();

/**
 * Database setup script for MySQL
 * This script creates the database tables
 */

const setupDatabase = async () => {
	// First connect without database to create it if needed
	const connectionConfig = {
		host: process.env.DB_HOST,
		port: process.env.DB_PORT || 3306,
		user: process.env.DB_USER,
		password: process.env.DB_PASSWORD,
		multipleStatements: true,
	};

	let connection;
	
	try {
		console.log("Setting up database...");

		// Connect without database first
		connection = await mysql.createConnection(connectionConfig);
		
		// Create database if it doesn't exist
		await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
		console.log(`Database '${process.env.DB_NAME}' created or already exists`);
		
		// Close and reconnect with database selected
		await connection.end();
		
		connection = await mysql.createConnection({
			...connectionConfig,
			database: process.env.DB_NAME,
		});

		// Read and execute schema file
		const fs = require("fs");
		const path = require("path");

		const schemaSQL = fs.readFileSync(
			path.join(__dirname, "../sql/schema.sql"),
			"utf8"
		);
		
		await connection.query(schemaSQL);
		console.log("Database schema created successfully");

		console.log("Database setup completed successfully!");
	} catch (error) {
		console.error("Database setup failed!", error);
		process.exit(1);
	} finally {
		if (connection) {
			await connection.end();
		}
	}
};

// Run setup if called directly
if (require.main === module) {
	setupDatabase();
}

module.exports = { setupDatabase };
