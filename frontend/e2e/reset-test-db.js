import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const mongoose = require(path.resolve(__dirname, '../../backend/node_modules/mongoose'));

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/ashish_portfolio_e2e_test';

const reset = async () => {
  await mongoose.connect(TEST_DB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  console.log('Reset isolated E2E test database: ashish_portfolio_e2e_test');
};

reset().catch((err) => {
  console.error('Failed to reset E2E test database:', err);
  process.exit(1);
});
