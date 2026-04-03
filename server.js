require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const leadRoutes = require('./routes/leads');
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/leads', leadRoutes);
app.use('/api/auth', authRoutes);

/* SERVE REACT FRONTEND */
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

const PORT = process.env.PORT || 5000;

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/crm_db';

// Validation for Render/Deployment
if (MONGO_URI && !MONGO_URI.startsWith('mongodb://') && !MONGO_URI.startsWith('mongodb+srv://')) {
    console.error('❌ FATAL ERROR: Invalid MONGO_URI.');
    console.error(`🔍 Found URI of length: ${MONGO_URI.length}`);
    console.error('⚠️ Your connection string MUST start with "mongodb://" or "mongodb+srv://"');
    console.error(`⚠️ The URI you provided starts with: "${MONGO_URI.substring(0, 10)}..."`);
    process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(
      '❌ MongoDB connection error. Please ensure your MONGO_URI is correct and MongoDB is running.',
      err.message
    );
  });