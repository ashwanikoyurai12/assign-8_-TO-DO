import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './database/connect.js';

const PORT = process.env.PORT || 5000;

try {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`TaskNest API is running at http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Unable to start TaskNest:', error.message);
  process.exit(1);
}