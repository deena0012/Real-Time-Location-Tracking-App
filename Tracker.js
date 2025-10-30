const mongoose = require('mongoose');

const trackerSchema = new mongoose.Schema({
  deviceId: { type: String, unique: true },
  name: String,
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Tracker', trackerSchema);