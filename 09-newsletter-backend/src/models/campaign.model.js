const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  htmlContent: { type: String, required: true },
  textContent: { type: String, default: '' },
  sentTo: { type: Number, default: 0 },
  sentAt: { type: Date, default: null },
  status: { type: String, enum: ['draft', 'sent'], default: 'draft' },
  tags: [{ type: String, lowercase: true }],  // target tags (empty = all)
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
