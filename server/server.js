require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { seedDatabase } = require('./src/utils/seed');
const { checkOverdueBookings } = require('./src/services/notificationService');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await seedDatabase();

  // Lightweight overdue check every 10 minutes
  setInterval(() => {
    checkOverdueBookings().catch((e) => console.error('Overdue check error:', e.message));
  }, 10 * 60 * 1000);

  app.listen(PORT, () => {
    console.log(`\n🚀 Server listening on http://localhost:${PORT}\n`);
  });
})();
