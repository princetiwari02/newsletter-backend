const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, default: '', trim: true },
  status: { type: String, enum: ['pending', 'active', 'unsubscribed'], default: 'pending' },
  tags: [{ type: String, lowercase: true }],
  confirmToken: { type: String, default: uuidv4 },
  confirmedAt: { type: Date, default: null },
  unsubscribedAt: { type: Date, default: null },
  source: { type: String, default: 'website' },
}, { timestamps: true });

module.exports = mongoose.model('Subscriber', subscriberSchema);
