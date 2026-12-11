const app = require('./src/app');
const connectDB = require('./src/db/db');
const mongoose = require('mongoose');
const port = process.env.PORT || 5001;

let connectionPromise;

async function ensureDatabaseConnection() {
    if (mongoose.connection.readyState === 1) return;
    if (!connectionPromise) connectionPromise = connectDB();
    try {
        await connectionPromise;
    } catch (error) {
        connectionPromise = null;
        throw error;
    }
}

async function handler(req, res) {
    if (req.url?.split('?')[0] === '/api/health') {
        return app(req, res);
    }

    try {
        await ensureDatabaseConnection();
        return app(req, res);
    } catch (error) {
        console.error('Database connection unavailable', error);
        return res.status(503).json({ message: 'Database unavailable. Please check the backend database connection.' });
    }
}

if (require.main === module) {
    connectDB()
        .catch((error) => console.error('Starting API without a database connection', error))
        .finally(() => app.listen(port, () => console.log(`Listening on port ${port}`)));
}

module.exports = handler;
