const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

exports.getAllConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find().populate('userId', 'name email phone role').sort({ createdAt: -1 });
        res.status(200).json(conversations);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch conversations" });
    }
};

exports.getConversationDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const conversation = await Conversation.findById(id).populate('userId', 'name email phone');
        if (!conversation) return res.status(404).json({ error: "Not found" });
        
        const messages = await Message.find({ conversationId: id }).sort({ createdAt: 1 });
        res.status(200).json({ conversation, messages });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch details" });
    }
};
