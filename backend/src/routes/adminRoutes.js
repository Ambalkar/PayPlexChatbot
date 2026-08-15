const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Simple JWT Auth middleware could be added here in production
// router.use(require('../middleware/auth'));

router.get('/conversations', adminController.getAllConversations);
router.get('/conversations/:id', adminController.getConversationDetails);

module.exports = router;
