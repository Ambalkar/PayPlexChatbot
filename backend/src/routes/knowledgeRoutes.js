const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const ragService = require('../services/ragService');
const Knowledge = require('../models/Knowledge');

const upload = multer({ storage: multer.memoryStorage() });

// Fetch existing documents (simplified for UI)
router.get('/', async (req, res) => {
    try {
        const docs = await Knowledge.find().select('-vector'); // Don't send huge vectors to frontend
        res.json(docs);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// Original endpoint for JSON arrays
router.post('/upload', async (req, res) => {
    try {
        const items = req.body;
        if (Array.isArray(items)) {
            for (const item of items) {
                await ragService.addKnowledge(item.title, item.content);
            }
            res.json({ message: "Knowledge base updated successfully!" });
        } else {
            res.status(400).json({ error: "Expected an array of knowledge objects." });
        }
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// New endpoint for file uploads
router.post('/upload-file', upload.single('document'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded." });
        }

        const file = req.file;
        const filename = file.originalname;
        let extractedText = "";

        if (filename.endsWith('.pdf')) {
            const pdfData = await pdfParse(file.buffer);
            extractedText = pdfData.text;
        } else if (filename.endsWith('.docx')) {
            const result = await mammoth.extractRawText({ buffer: file.buffer });
            extractedText = result.value;
        } else if (filename.endsWith('.txt')) {
            extractedText = file.buffer.toString('utf-8');
        } else {
            return res.status(400).json({ error: "Unsupported file type. Please upload PDF, DOCX, or TXT." });
        }

        if (!extractedText.trim()) {
            return res.status(400).json({ error: "Could not extract text from the file. It might be empty or scanned." });
        }

        // Add to RAG (FAISS + MongoDB)
        await ragService.addKnowledge(filename, extractedText);

        res.json({ message: "File successfully processed and added to FAISS vector database!" });
    } catch (err) {
        console.error("File upload error:", err);
        res.status(500).json({ error: "An error occurred while processing the file." });
    }
});

module.exports = router;
