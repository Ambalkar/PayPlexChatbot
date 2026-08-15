const mongoose = require('mongoose');

const knowledgeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    vectorId: { type: String },
    vector: { type: [Number] }, // Store the FAISS embedding vector
}, { timestamps: true });

module.exports = mongoose.model('Knowledge', knowledgeSchema);
