require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { seedBaselineData } = require('./scripts/bootstrapDevData');

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const companyRoutes = require('./routes/companyRoutes');
const activityRoutes = require('./routes/activityRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const ingestionRoutes = require('./routes/ingestionRoutes');
const aiRoutes = require('./routes/aiRoutes');
const { createDeadlineReminderNotifications } = require('./utils/notificationService');

const app = express();

app.use(cors());
app.use(express.json({ limit: '8mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ingestion', ingestionRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'CareerSync API is running' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  if ((process.env.NODE_ENV || 'development') === 'development') {
    const seedResult = await seedBaselineData();
    if (seedResult.seeded) {
      console.log('Seeded local demo data for development.');
      console.log(`Admin login: ${seedResult.credentials.admin.email} / ${seedResult.credentials.admin.password}`);
      console.log(`Student login: ${seedResult.credentials.student.email} / ${seedResult.credentials.student.password}`);
    }
  }

  app.listen(PORT, () => {
    console.log(`CareerSync server running on port ${PORT}`);
  });

  setInterval(() => {
    createDeadlineReminderNotifications().catch((error) => {
      console.error('Deadline reminder scheduler failed:', error.message);
    });
  }, 60 * 60 * 1000);
};

startServer().catch((error) => {
  console.error('Server bootstrap failed:', error.message);
  process.exit(1);
});
