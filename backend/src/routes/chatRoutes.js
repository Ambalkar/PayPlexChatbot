const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.post('/message', chatController.sendMessage);
router.get('/conversations/:userId', chatController.getConversations);
router.get('/messages/:conversationId', chatController.getMessages);

module.exports = router;
