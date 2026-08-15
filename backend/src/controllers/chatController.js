const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const aiService = require('../services/aiService');

exports.sendMessage = async (req, res) => {
    try {
        const { message, userId, channel = 'web' } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message content is required." });
        }

        // Find or create user
        let user = null;
        if (userId && userId !== 'guest') {
            user = await User.findById(userId);
        } else {
            // Find a generic guest user or create one
            user = await User.findOne({ name: 'Guest' });
            if (!user) {
                user = await User.create({ name: 'Guest' });
            }
        }

        const resolvedUserId = user ? user._id : null;

        // Find active conversation or create new
        let conversation = null;
        if (resolvedUserId) {
             conversation = await Conversation.findOne({ userId: resolvedUserId, status: 'active', channel });
        }
        
        if (!conversation && resolvedUserId) {
            conversation = await Conversation.create({ userId: resolvedUserId, channel });
        } else if (!conversation) {
             // Mock conversation for testing without DB setup
             conversation = { _id: 'mock-conv-id' };
        }

        // Save user message
        if (conversation._id !== 'mock-conv-id') {
            await Message.create({
                conversationId: conversation._id,
                role: 'user',
                content: message
            });
        }

        // Get recent conversation history (last 5 messages)
        let history = [];
        if (conversation._id !== 'mock-conv-id') {
             history = await Message.find({ conversationId: conversation._id })
                .sort({ createdAt: -1 })
                .limit(5);
             history = history.reverse(); // Chronological order
        }

        // Generate AI Response
        const aiResponseContent = await aiService.generateResponse(message, history);

        // Save AI response
        if (conversation._id !== 'mock-conv-id') {
            await Message.create({
                conversationId: conversation._id,
                role: 'assistant',
                content: aiResponseContent
            });
        }

        return res.status(200).json({ response: aiResponseContent, conversationId: conversation._id });

    } catch (error) {
        console.error("Chat Error:", error);
        return res.status(500).json({ error: "An error occurred while processing your message." });
    }
};

exports.getConversations = async (req, res) => {
    try {
        const { userId } = req.params;
        const conversations = await Conversation.find({ userId }).sort({ createdAt: -1 });
        res.status(200).json(conversations);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch conversations." });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch messages." });
    }
};
