import 'dotenv/config';
import app from './app.js';
import { connectDB } from './database/connection.js';
import { registerEventListeners } from './events/eventBus.js';
import './listeners/reminderListener.js';

function validateEnv() {
  const required = ['PORT', 'MONGO_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

async function startServer() {
  validateEnv();
  const port = Number(process.env.PORT);

  registerEventListeners();
  await connectDB(process.env.MONGO_URI);

  app.listen(port, () => {
    console.log(`MediSlot backend listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MediSlot server:', err);
  process.exit(1);
});
