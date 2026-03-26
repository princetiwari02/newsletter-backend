const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const {
  subscribe, confirmSubscription, unsubscribe,
  getSubscribers, createCampaign, sendCampaign, getCampaigns
} = require('../controllers/newsletter.controller');

// Public routes
router.post('/subscribe', subscribe);
router.get('/confirm/:token', confirmSubscription);
router.get('/unsubscribe/:email', unsubscribe);

// Admin routes (protected)
router.get('/subscribers', auth, getSubscribers);
router.get('/campaigns', auth, getCampaigns);
router.post('/campaigns', auth, createCampaign);
router.post('/campaigns/:id/send', auth, sendCampaign);

module.exports = router;
