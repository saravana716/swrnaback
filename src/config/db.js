const mongoose = require('mongoose');

let connectionPromise = null;

/**
 * Connect to MongoDB. Lazy: first call connects, later calls return the same promise.
 * Only call this from routes that need the DB – /api/augmont/token does not use it.
 */
const connectDB = async () => {
    if (connectionPromise === null) {
        connectionPromise = (async () => {
            try {
                const conn = await mongoose.connect(process.env.MONGO_URI);
                console.log(`MongoDB Connected: ${conn.connection.host}`);
                return conn;
            } catch (error) {
                connectionPromise = null;
                console.error(`MongoDB connection failed: ${error.message}`);
                console.error('Add your IP to Atlas whitelist: https://www.mongodb.com/docs/atlas/security-whitelist/');
                throw error;
            }
        })();
    }
    return connectionPromise;
};

module.exports = connectDB;
