// const express = require('express');
// const http = require('http');
// const cors = require('cors');
// const mongoose = require('mongoose');
// const { Server } = require('socket.io');
// require('dotenv').config();

// // Models
// const User = require('./models/User');
// const ClaimHistory = require('./models/ClaimHistory');

// const app = express();
// const server = http.createServer(app);
// const io = new Server(server, {
//   cors: {
//     origin: '*',
//   },
// });

// app.use(cors());
// app.use(express.json());

// // Mongo connection
// const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/leaderboard';
// mongoose
//   .connect(MONGO_URI)
//   .then(async () => {
//     console.log('MongoDB connected');
//     await seedUsersIfNeeded();
//   })
//   .catch((err) => console.error('MongoDB connection error', err));

// // Seed initial 10 users if none exist
// async function seedUsersIfNeeded() {
//   const count = await User.countDocuments();
//   if (count > 0) return;
//   const names = [
//     'Rahul',
//     'Kamal',
//     'Sanak',
//     'Pooja',
//     'Amit',
//     'Priya',
//     'Neha',
//     'Rohan',
//     'Sneha',
//     'Vishwa',
//   ];
//   await User.insertMany(names.map((name) => ({ name })));
//   console.log('Seeded users');
// }

// // Helpers
// function getRandomPoints() {
//   return Math.floor(Math.random() * 10) + 1; // 1..10
// }

// async function getLeaderboard() {
//   const users = await User.find().sort({ totalPoints: -1, createdAt: 1 }).lean();
//   return users.map((u, idx) => ({
//     _id: u._id,
//     name: u.name,
//     totalPoints: u.totalPoints,
//     rank: idx + 1,
//   }));
// }

// // Routes
// app.get('/', (_req, res) => {
//   res.json({ status: 'ok' });
// });

// // Users
// app.get('/api/users', async (_req, res) => {
//   const users = await User.find().sort({ createdAt: 1 });
//   res.json(users);
// });

// app.post('/api/users', async (req, res) => {
//   try {
//     const { name } = req.body;
//     if (!name || !name.trim()) {
//       return res.status(400).json({ error: 'Name is required' });
//     }
//     const user = await User.create({ name: name.trim() });
//     io.emit('usersUpdated');
//     res.status(201).json(user);
//   } catch (e) {
//     res.status(500).json({ error: 'Failed to create user' });
//   }
// });

// // Claim points
// app.post('/api/claim', async (req, res) => {
//   try {
//     const { userId } = req.body;
//     if (!userId) return res.status(400).json({ error: 'userId is required' });
//     const points = getRandomPoints();

//     const user = await User.findById(userId);
//     if (!user) return res.status(404).json({ error: 'User not found' });

//     user.totalPoints += points;
//     await user.save();

//     const history = await ClaimHistory.create({ userId, points });

//     const leaderboard = await getLeaderboard();
//     io.emit('leaderboardUpdated', leaderboard);

//     res.json({ points, user, history });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ error: 'Failed to claim points' });
//   }
// });

// // Leaderboard
// app.get('/api/leaderboard', async (_req, res) => {
//   const leaderboard = await getLeaderboard();
//   res.json(leaderboard);
// });

// // History
// app.get('/api/history', async (req, res) => {
//   const { userId } = req.query;
//   const filter = userId ? { userId } : {};
//   const history = await ClaimHistory.find(filter).sort({ createdAt: -1 }).limit(100);
//   res.json(history);
// });

// io.on('connection', (socket) => {
//   console.log('socket client connected');
//   socket.on('disconnect', () => console.log('socket client disconnected'));
// });

// const PORT = process.env.PORT || 4000;
// server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));


const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
require('dotenv').config();

// Models
const User = require('./models/User');
const ClaimHistory = require('./models/ClaimHistory');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use(cors());
app.use(express.json());

// Mongo connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/leaderboard';
mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await seedUsersIfNeeded();
  })
  .catch((err) => console.error('MongoDB connection error', err));

// Seed initial 10 users if none exist
async function seedUsersIfNeeded() {
  const count = await User.countDocuments();
  if (count > 0) return;
  const names = ['Rahul', 'Kamal', 'Sanak', 'Pooja', 'Amit', 'Priya', 'Neha', 'Rohan', 'Sneha', 'Vishwa'];
  await User.insertMany(names.map((name) => ({ name })));
  console.log('Seeded users');
}

// Helpers
function getRandomPoints() {
  return Math.floor(Math.random() * 10) + 1; // 1..10
}

async function getLeaderboard() {
  const users = await User.find().sort({ totalPoints: -1, createdAt: 1 }).lean();
  return users.map((u, idx) => ({
    _id: u._id,
    name: u.name,
    totalPoints: u.totalPoints,
    rank: idx + 1,
  }));
}

// Routes
app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

// Users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: 1 });
    res.json(users);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const user = await User.create({ name: name.trim() });
    io.emit('usersUpdated');
    res.status(201).json(user);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Claim points
app.post('/api/claim', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });
    const points = getRandomPoints();

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.totalPoints += points;
    await user.save();

    const history = await ClaimHistory.create({ userId, points });

    const leaderboard = await getLeaderboard();
    io.emit('leaderboardUpdated', leaderboard);

    res.json({ points, user, history });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to claim points' });
  }
});

// Leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const leaderboard = await getLeaderboard();
    res.json(leaderboard);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// History
app.get('/api/history', async (req, res) => {
  try {
    const { userId } = req.query;
    const filter = userId ? { userId } : {};
    const history = await ClaimHistory.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json(history);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

io.on('connection', (socket) => {
  console.log('socket client connected');
  socket.on('disconnect', () => console.log('socket client disconnected'));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
