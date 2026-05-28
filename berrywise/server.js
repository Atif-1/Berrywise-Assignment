const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./models/index');
const analysisRoutes = require('./routes/analysis');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/analysis', analysisRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'Server running',
    database: 'Checking...'
  });
});

// Sync database and start server
const PORT = process.env.PORT || 5000;

db.sequelize.sync({ alter: false }).then(() => {
  console.log('Database sync successfully');
  
  app.listen(PORT, () => {
    console.log(`✅ Server running on ${PORT}`);
  });
}).catch(err => {
  console.error('Database sync failed:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await db.sequelize.close();
  console.log('Database connection closed');
  process.exit(0);
});
