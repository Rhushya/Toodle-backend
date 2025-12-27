const mysql = require("mysql2/promise");
const logger = require("./logger");

let pool;

/**
 * Initialize MySQL connection pool
 * @returns {Pool} MySQL connection pool
 */
const initializePool = () => {
	if (!pool) {
		pool = mysql.createPool({
			host: process.env.DB_HOST,
			port: process.env.DB_PORT || 3306,
			database: process.env.DB_NAME,
			user: process.env.DB_USER,
			password: process.env.DB_PASSWORD,
			waitForConnections: true,
			connectionLimit: 20,
			queueLimit: 0,
			enableKeepAlive: true,
			keepAliveInitialDelay: 0,
		});

		pool.on("error", (err) => {
			logger.critical("Unexpected error on idle client", err);
		});
	}
	return pool;
};

/**
 * Connect to the database and test connection
 */
const connectDB = async () => {
	try {
		const dbPool = initializePool();
		const connection = await dbPool.getConnection();
		logger.verbose("Connected to MySQL database");
		connection.release();
	} catch (error) {
		logger.critical("Failed to connect to database:", error);
		throw error;
	}
};

/**
 * Execute a database query
 * Provides compatibility layer for PostgreSQL-style results
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters
 * @returns {Promise<Object>} Query result with rows and rowCount
 */
const query = async (text, params = []) => {
	const dbPool = initializePool();
	const start = Date.now();

	try {
		// Use query() instead of execute() for better compatibility
		// execute() has issues with LIMIT/OFFSET in prepared statements
		const [rows, fields] = await dbPool.query(text, params);
		const duration = Date.now() - start;
		
		// Normalize result to be compatible with PostgreSQL-style access
		const result = {
			rows: Array.isArray(rows) ? rows : [],
			rowCount: rows.affectedRows !== undefined ? rows.affectedRows : (Array.isArray(rows) ? rows.length : 0),
			insertId: rows.insertId,
			fields: fields
		};
		
		logger.verbose("Executed query", {
			text: text.substring(0, 100),
			duration,
			rows: result.rowCount,
		});
		
		return result;
	} catch (error) {
		logger.critical("Database query error:", error);
		throw error;
	}
};

/**
 * Get a database client for transactions
 * @returns {Promise<Object>} Database connection
 */
const getClient = async () => {
	const dbPool = initializePool();
	return await dbPool.getConnection();
};

/**
 * Get the raw pool for direct access
 * @returns {Pool} MySQL connection pool
 */
const getPool = () => {
	return initializePool();
};

module.exports = {
	connectDB,
	query,
	getClient,
	getPool,
};
