const express = require('express');
const router = express.Router();
const whatsappController = require('../controllers/whatsappController');

// Webhook Verification (GET)
router.get('/', whatsappController.verifyWebhook);

// Receive Messages (POST)
router.post('/', whatsappController.receiveMessage);

module.exports = router;
