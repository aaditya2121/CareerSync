require('dotenv').config();
const connectDB = require('../config/db');
const { runIngestionSync } = require('../controllers/ingestionController');

const main = async () => {
  await connectDB();
  const result = await runIngestionSync();
  console.log('Ingestion complete:', result);
  process.exit(0);
};

main().catch((error) => {
  console.error('Ingestion failed:', error.message);
  process.exit(1);
});
