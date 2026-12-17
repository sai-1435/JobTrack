import mongoose from 'mongoose';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

/**
 * Returns the current Mongoose connection status label and target database name.
 */
export const getDbStatus = () => ({
  status: READY_STATES[mongoose.connection.readyState] || 'unknown',
  dbName: mongoose.connection.name || process.env.MONGO_DB_NAME || 'vrukart_db',
});

/**
 * Connects to MongoDB Atlas using environment variables.
 * Never hardcodes credentials and preserves server startup if DB is unavailable.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();
  const dbName = process.env.MONGO_DB_NAME?.trim() || 'vrukart_db';

  if (!mongoUri) {
    console.error('MongoDB connection skipped: MONGO_URI is not defined in .env');
    return { connected: false, error: 'MONGO_URI is not defined' };
  }

  if (mongoUri.includes('<db_password>') || mongoUri.includes('<password>')) {
    console.error(
      'MongoDB connection skipped: replace <db_password> in backend/.env with your MongoDB Atlas password.'
    );
    return { connected: false, error: 'MONGO_URI still contains <db_password> placeholder' };
  }

  if (!listenersRegistered) {
    listenersRegistered = true;
    mongoose.connection.on('connected', () => {
      console.log(`MongoDB connected to database: ${mongoose.connection.name}`);
    });
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB runtime error: ${err.message}`);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName,
      serverSelectionTimeoutMS: 5000,
    });

    return {
      connected: true,
      host: conn.connection.host,
      dbName: conn.connection.name,
    };
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    return { connected: false, error: error.message };
  }
};

export default connectDB;
