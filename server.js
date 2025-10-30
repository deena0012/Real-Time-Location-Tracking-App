require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/realtime-tracker';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ DB connection error:', err));

const Location = require('./models/Location');
const Tracker = require('./models/Tracker');

app.post('/api/locations', async (req, res) => {
  const { deviceId, latitude, longitude } = req.body;
  const location = new Location({ deviceId, latitude, longitude, timestamp: new Date() });
  await location.save();
  io.to(`device:${deviceId}`).emit('location:update', { latitude, longitude, timestamp: new Date() });
  res.status(201).json({ message: 'Location saved and broadcasted.' });
});

io.on('connection', (socket) => {
  console.log('🟢 Client connected:', socket.id);

  socket.on('joinDevice', (deviceId) => {
    socket.join(`device:${deviceId}`);
    console.log(`📡 Joined device room: ${deviceId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔴 Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));