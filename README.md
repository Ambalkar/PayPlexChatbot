# Payplex AI Support Chatbot & WhatsApp Integration

This repository contains the complete implementation for the Payplex AI Support Assignment. 
It features a full-stack AI-powered Customer Support Chatbot supporting Web Chat and WhatsApp, along with an Admin Dashboard and RAG capabilities.

## Architecture & Technology Stack
- **Frontend**: React.js, Vite, TailwindCSS (for responsive, premium UI)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose schemas for flexible conversation modeling)
- **AI/LLM**: OpenAI API (`gpt-3.5-turbo` and `text-embedding-ada-002`)
- **RAG Vector Search**: Simulated local embedding matches (can be configured with ChromaDB/Pinecone).

## Key Features
1. **Web AI Chatbot**: Responsive UI, chat history, typing indicators, React-Markdown for rich AI responses.
2. **WhatsApp Webhook**: Verified webhook endpoint to receive/send Meta Graph API messages.
3. **Knowledge Base (RAG)**: Prevents hallucination by retrieving local company knowledge (refunds, pricing, etc.) before prompting the LLM.
4. **Conversation Management**: Contextual memory for the LLM.
5. **Admin Dashboard**: Real-time viewing of conversation transcripts across Web and WhatsApp.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB running locally or MongoDB Atlas URI
- Python (for generating the submission Excel file)

### Backend Setup
1. `cd backend`
2. `npm install`
3. Configure `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/payplex_chatbot
   OPENAI_API_KEY=your_openai_key
   WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_token
   WHATSAPP_TOKEN=your_meta_token
   WHATSAPP_PHONE_NUMBER_ID=your_phone_id
   ```
4. `npm start` (or `node server.js`)

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Demonstration Scenarios
- **Known Question**: Ask "What is your refund policy?" - AI responds using the knowledge base.
- **Context Handling**: Follow up with "How many days do I have?" - AI understands "days" refers to the refund policy.
- **Unknown Question**: Ask "How do I fix a car?" - AI explicitly states it cannot answer and defers to human support.

## Generated Submission Artifact
The primary requirement of this assignment is the comprehensive Excel Submission Workbook.
It was generated programmatically and can be found in the root directory: `Payplex_AI_Assignment.xlsx`.

## Screenshots

### Admin Dashboard & File Upload
![Admin Dashboard](frontend/src/assets/Screenshot%202026-08-15%20092319.png)

### Chatbot Interface
![Chatbot UI](frontend/src/assets/Screenshot%202026-08-15%20093122.png)
