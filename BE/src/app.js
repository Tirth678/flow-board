const express = require('express')
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');
const app = express();
const authRoutes = require('../src/routes/auth.route');
const orgRoutes = require('../src/routes/org.route');
const boardRoutes = require('../src/routes/board.route');
const cardRoutes = require('../src/routes/card.route');

const allowedOrigins = [
  'http://127.0.0.1:3000',
  'http://localhost:3000',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
  'http://127.0.0.1:3001',
  'http://localhost:3001',
  'https://flow-board-xi-peach.vercel.app',
  ...(process.env.CLIENT_URL || '').split(','),
]
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev')); // will show which method on which API all details in dev mode

app.get('/api/health', (req, res) => {
  res.status(200).json({message: 'Flow Board API is running'});
});

// Fail quickly and clearly rather than letting Mongoose buffer requests while offline.
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database unavailable. Please check the backend database connection.' });
  }
  next();
});

app.use('/api/auth', authRoutes)
app.use('/api/org', orgRoutes)
app.use('/api/board', boardRoutes)
app.use('/api/card', cardRoutes)
module.exports = app;
