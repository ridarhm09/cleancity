const mysql = require('mysql2');

function createDisabledDb() {
	return {
		query: (sql, params, callback) => {
			let cb = callback;
			if (typeof params === 'function') {
				cb = params;
			}

			if (typeof cb !== 'function') {
				return;
			}

			process.nextTick(() => {
				cb(new Error('Database is not configured. Set DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME.'));
			});
		}
	};
}

const hasValidConfig =
	process.env.DB_HOST &&
	process.env.DB_HOST !== 'RDS-ENDPOINT' &&
	process.env.DB_USER &&
	process.env.DB_PASSWORD &&
	process.env.DB_NAME;

if (!hasValidConfig) {
	console.warn('MySQL is not configured. Set DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME before using database routes.');
	module.exports = createDisabledDb();
} else {
	const db = mysql.createConnection({
		host: process.env.DB_HOST,
		user: process.env.DB_USER,
		password: process.env.DB_PASSWORD,
		database: process.env.DB_NAME
	});

	db.on('error', (error) => {
		console.error('MySQL connection error:', error.message);
	});

	module.exports = db;
}