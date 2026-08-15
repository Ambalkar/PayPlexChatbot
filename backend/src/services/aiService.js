const { GoogleGenerativeAI } = require('@google/generative-ai');
const ragService = require('./ragService');

let genAI;
try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
} catch (error) {
    console.warn("Gemini API key missing. Mock AI service initialized.");
}

exports.generateResponse = async (userMessage, conversationHistory) => {
    // 1. Retrieve Knowledge
    const retrievedDocs = await ragService.searchKnowledge(userMessage);
    const knowledgeContext = retrievedDocs.length > 0 
        ? retrievedDocs.join('\n\n') 
        : "No specific company knowledge found for this query.";

    // 2. Construct System Prompt
    const systemPrompt = `You are a helpful customer support assistant for Payplex. 
First, try to answer the user's question using the provided Company Knowledge. If the required information is not available in the Company Knowledge, you are allowed to use your general knowledge to "surf the internet" internally and answer their question as best as you can.

Company Knowledge:
${knowledgeContext}
`;

    // 3. Prepare Messages for Gemini
    // Gemini handles history a bit differently, using 'user' and 'model' roles.
    const history = conversationHistory.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }));

    // 4. Call LLM
    if (!genAI || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
        // Mock response if no valid API key
        if (retrievedDocs.length > 0) {
            return `(Mock AI) Based on our knowledge base: ${retrievedDocs[0].substring(0, 100)}...`;
        }
        return "(Mock AI) I'm sorry, I don't have enough information about that in my knowledge base. Please contact human support at support@payplex.demo.";
    }

    try {
        const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: systemPrompt 
        });

        const chat = model.startChat({
            history: history,
            generationConfig: {
                temperature: 0.2, // Low temperature to reduce hallucination
                maxOutputTokens: 250,
            }
        });

        const result = await chat.sendMessage(userMessage);
        return result.response.text();
    } catch (error) {
        console.error("Gemini API Error:", error.message);
        throw new Error("Failed to generate AI response.");
    }
};
