const { v4: uuidv4 } = require('uuid');
const Subscriber = require('../models/subscriber.model');
const Campaign = require('../models/campaign.model');
const { sendConfirmationEmail, sendUnsubscribeEmail, sendMail } = require('../utils/mailer');

// POST /api/newsletter/subscribe
exports.subscribe = async (req, res) => {
  try {
    const { email, name, tags, source } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    let subscriber = await Subscriber.findOne({ email });

    if (subscriber) {
      if (subscriber.status === 'active')
        return res.status(409).json({ message: 'Already subscribed' });
      if (subscriber.status === 'unsubscribed') {
        subscriber.status = 'pending';
        subscriber.confirmToken = uuidv4();
        subscriber.unsubscribedAt = null;
        await subscriber.save();
      }
    } else {
      subscriber = await Subscriber.create({ email, name, tags, source });
    }

    await sendConfirmationEmail(subscriber);
    res.status(201).json({ message: 'Confirmation email sent. Please check your inbox.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/newsletter/confirm/:token
exports.confirmSubscription = async (req, res) => {
  try {
    const subscriber = await Subscriber.findOne({ confirmToken: req.params.token });
    if (!subscriber) return res.status(404).json({ message: 'Invalid confirmation token' });

    subscriber.status = 'active';
    subscriber.confirmedAt = new Date();
    subscriber.confirmToken = null;
    await subscriber.save();

    res.json({ message: '🎉 Subscription confirmed! Welcome aboard.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/newsletter/unsubscribe/:email
exports.unsubscribe = async (req, res) => {
  try {
    const subscriber = await Subscriber.findOne({ email: req.params.email });
    if (!subscriber) return res.status(404).json({ message: 'Subscriber not found' });

    subscriber.status = 'unsubscribed';
    subscriber.unsubscribedAt = new Date();
    await subscriber.save();
    await sendUnsubscribeEmail(subscriber.email);

    res.json({ message: 'You have been unsubscribed successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/newsletter/subscribers (admin)
exports.getSubscribers = async (req, res) => {
  try {
    const { status, tag, page = 1, limit = 50 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (tag) query.tags = tag.toLowerCase();

    const subscribers = await Subscriber.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-confirmToken');

    const total = await Subscriber.countDocuments(query);
    res.json({ total, subscribers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/newsletter/campaigns (admin)
exports.createCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(campaign);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// POST /api/newsletter/campaigns/:id/send (admin)
exports.sendCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if (campaign.status === 'sent')
      return res.status(400).json({ message: 'Campaign already sent' });

    const query = { status: 'active' };
    if (campaign.tags.length > 0) query.tags = { $in: campaign.tags };
    const subscribers = await Subscriber.find(query).select('email name');

    let sent = 0;
    for (const sub of subscribers) {
      try {
        await sendMail({
          to: sub.email,
          subject: campaign.subject,
          html: campaign.htmlContent.replace('{{name}}', sub.name || 'Subscriber'),
          text: campaign.textContent,
        });
        sent++;
      } catch (e) {
        console.error(`Failed to send to ${sub.email}:`, e.message);
      }
    }

    campaign.status = 'sent';
    campaign.sentAt = new Date();
    campaign.sentTo = sent;
    await campaign.save();

    res.json({ message: `Campaign sent to ${sent} subscribers`, campaign });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/newsletter/campaigns (admin)
exports.getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 }).populate('createdBy', 'name email');
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
