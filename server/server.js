const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/attempts', require('./routes/attempts'));
app.use('/api/admin', require('./routes/admin'));

const PORT = process.env.PORT || 5000;

// Connect to DB first, then start server
mongoose.connect(process.env.MONGO_URI, {
  autoSelectFamily: false,          // fixes Render + Atlas IPv6 timeout issue
  serverSelectionTimeoutMS: 15000,  // give Atlas 15s to respond
})
.then(() => {
  console.log('MongoDB Connected Successfully');
  app.listen(PORT, () => {
    console.log(`MockMaster Backend running on port ${PORT}`);
  });
})
.catch((err) => {
  console.log('MongoDB Connection Error:', err.message);
  process.exit(1);
});