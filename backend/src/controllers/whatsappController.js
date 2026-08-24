const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const aiService = require('../services/aiService');
const axios = require('axios');

exports.verifyWebhook = (req, res) => {
    const verify_token = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

    let mode = req.query["hub.mode"];
    let token = req.query["hub.verify_token"];
    let challenge = req.query["hub.challenge"];

    if (mode && token) {
        if (mode === "subscribe" && token === verify_token) {
            console.log("WEBHOOK_VERIFIED");
            res.status(200).send(challenge);
        } else {
            res.sendStatus(403);
        }
    } else {
        res.status(400).send("Invalid verification request.");
    }
};

exports.receiveMessage = async (req, res) => {
    try {
        const body = req.body;

        if (body.object) {
            // Always return 200 OK early to prevent WhatsApp retries
            // Meta requires 200 OK for ALL webhooks, including status updates.
            res.sendStatus(200);

            if (
                body.entry &&
                body.entry[0].changes &&
                body.entry[0].changes[0] &&
                body.entry[0].changes[0].value.messages &&
                body.entry[0].changes[0].value.messages[0]
            ) {
                const phoneNumberId = body.entry[0].changes[0].value.metadata.phone_number_id;
                const from = body.entry[0].changes[0].value.messages[0].from; // sender phone
                const msgBody = body.entry[0].changes[0].value.messages[0].text.body;
                
                console.log(`[WA] Message from ${from}: "${msgBody}"`);
                const userName = body.entry[0].changes[0].value.contacts?.[0]?.profile?.name || "WhatsApp User";

                // Find or create user
                let user = await User.findOne({ phone: from });
                if (!user) {
                    user = await User.create({ phone: from, name: userName });
                }

                // Find or create conversation
                let conversation = await Conversation.findOne({ userId: user._id, status: 'active', channel: 'whatsapp' });
                if (!conversation) {
                    conversation = await Conversation.create({ userId: user._id, channel: 'whatsapp' });
                }

                // Save incoming message
                await Message.create({ conversationId: conversation._id, role: 'user', content: msgBody });

                // Get conversation history
                let history = await Message.find({ conversationId: conversation._id }).sort({ createdAt: -1 }).limit(5);
                history = history.reverse();

                // Generate AI Response
                console.log(`[WA] Generating AI response...`);
                let aiResponseContent;
                try {
                    aiResponseContent = await aiService.generateResponse(msgBody, history);
                    console.log(`[WA] AI response generated: "${aiResponseContent.substring(0, 80)}..."`);
                } catch (aiError) {
                    console.error("[WA] AI generation failed:", aiError.message);
                    aiResponseContent = "I'm sorry, I'm having trouble generating a response right now. Please contact support@payplex.com for help.";
                }

                // Save AI response
                await Message.create({ conversationId: conversation._id, role: 'assistant', content: aiResponseContent });

                // Send message back via WhatsApp API
                console.log(`[WA] Sending reply to ${from}...`);
                await sendWhatsAppMessage(phoneNumberId, from, aiResponseContent);
                console.log(`[WA] Reply sent successfully!`);
            }
        } else {
            res.sendStatus(404);
        }
    } catch (error) {
        console.error("WhatsApp Webhook Error:", error);
        if (!res.headersSent) res.sendStatus(500);
    }
};

const sendWhatsAppMessage = async (phoneNumberId, to, text) => {
    try {
        const token = process.env.WHATSAPP_TOKEN;
        if (!token || token === 'mock_whatsapp_access_token') {
             console.log(`[MOCK WHATSAPP SEND] To: ${to}, Message: ${text}`);
             return;
        }

        await axios({
            method: "POST",
            url: `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
            data: {
                messaging_product: "whatsapp",
                to: to,
                text: { body: text },
            },
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
        });
    } catch (error) {
        console.error("Failed to send WhatsApp message:", error.response?.data || error.message);
    }
};
