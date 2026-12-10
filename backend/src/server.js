const env = require('./config/env');
const { connectDatabase } = require('./config/database');
const createApp = require('./app');

async function startServer() {
  try {
    await connectDatabase(env.mongodbUri);
    console.log('Connected to MongoDB');

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`SpotLock API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start SpotLock server:', error);
    process.exit(1);
  }
}

startServer();
