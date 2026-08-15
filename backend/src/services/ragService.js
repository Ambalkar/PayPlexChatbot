const { GoogleGenerativeAI } = require('@google/generative-ai');
const faiss = require('faiss-node');
const Knowledge = require('../models/Knowledge');

let genAI;
try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
} catch (error) {
    console.warn("Gemini API Key not provided or invalid.");
}

// Memory mapping for FAISS index
let faissIndex = null;
let idToKnowledgeMap = {};
let currentId = 0;

exports.initFaiss = async () => {
    try {
        console.log("Initializing FAISS Index...");
        faissIndex = new faiss.IndexFlatL2(768); // Gemini 1.5 embeddings are 768 dims
        idToKnowledgeMap = {};
        currentId = 0;

        const docs = await Knowledge.find();
        for (const doc of docs) {
            let vector = doc.vector;
            if (!vector || vector.length === 0 || vector[0] == null) {
                 vector = await this.generateEmbedding(doc.content);
                 doc.vector = vector;
                 await doc.save();
            }
            
            faissIndex.add(Array.from(vector));
            idToKnowledgeMap[currentId] = doc.content;
            currentId++;
        }
        console.log(`FAISS Index initialized with ${currentId} vectors.`);
    } catch (err) {
        console.error("FAISS Init Error:", err);
    }
};

exports.generateEmbedding = async (text) => {
    if (!genAI || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') return new Array(768).fill(0.1); 
    
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error("Error generating embedding:", error.message);
        return new Array(768).fill(0.1);
    }
};

exports.addKnowledge = async (title, content) => {
    const chunks = content.match(/[\s\S]{1,1000}/g) || [];
    
    for (let i = 0; i < chunks.length; i++) {
        const chunkText = chunks[i];
        const vector = await this.generateEmbedding(chunkText);
        
        const doc = await Knowledge.create({
            title: `${title} (Part ${i+1})`,
            content: chunkText,
            vector: vector
        });

        if (faissIndex) {
            faissIndex.add(Array.from(vector));
            idToKnowledgeMap[currentId] = doc.content;
            currentId++;
        }
    }
};

exports.searchKnowledge = async (query) => {
    try {
        if (!faissIndex || currentId === 0) {
             console.log("FAISS index is empty or not initialized.");
             return [];
        }

        const queryVector = await this.generateEmbedding(query);
        const k = Math.min(3, currentId);
        
        const results = faissIndex.search(queryVector, k);
        // results.labels contains the IDs
        
        const retrievedContexts = [];
        for (let i = 0; i < results.labels.length; i++) {
            const id = results.labels[i];
            if (id !== -1 && idToKnowledgeMap[id]) {
                retrievedContexts.push(idToKnowledgeMap[id]);
            }
        }
        
        return retrievedContexts;
    } catch (error) {
        console.error("RAG FAISS search error:", error);
        return [];
    }
};
