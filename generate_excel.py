import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

def format_sheet(ws, headers):
    # Apply header formatting
    header_fill = PatternFill(start_color="1F4E78", end_color="1F4E78", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    thin_border = Border(left=Side(style='thin'), right=Side(style='thin'), top=Side(style='thin'), bottom=Side(style='thin'))

    for col_num, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num)
        cell.value = header
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = thin_border
        
        # Adjust column width
        ws.column_dimensions[cell.column_letter].width = 25

def write_data(ws, data):
    thin_border = Border(left=Side(style='thin'), right=Side(style='thin'), top=Side(style='thin'), bottom=Side(style='thin'))
    for r_idx, row in enumerate(data, 2):
        for c_idx, value in enumerate(row, 1):
            cell = ws.cell(row=r_idx, column=c_idx)
            cell.value = value
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.border = thin_border

def create_excel():
    wb = Workbook()
    
    # ----------------------------------------------------
    # Sheet 1: Cover / Executive Summary
    # ----------------------------------------------------
    ws1 = wb.active
    ws1.title = "Cover Summary"
    ws1.column_dimensions['A'].width = 30
    ws1.column_dimensions['B'].width = 80
    
    summary_data = [
        ("Assignment Title", "AI-powered Customer Support Chatbot"),
        ("Candidate Name", "Deven"),
        ("Date", "August 2026"),
        ("Project Name", "Payplex AI Support"),
        ("Technology Stack", "React.js, TailwindCSS v4, Node.js, Express, MongoDB, FAISS, Gemini API"),
        ("Short Project Summary", "A full-stack AI customer support system with Web Chat, WhatsApp Integration, FAISS RAG Knowledge Base, File Uploads, and an Admin Dashboard."),
        ("Architecture Summary", "Client-Server architecture with a React frontend, Express REST API backend, MongoDB for persistence, FAISS for vector search, and Gemini 3.1 Flash Lite for LLM generation."),
        ("Key Features", "Web Chat, WhatsApp Webhook, FAISS Vector Search, PDF/DOCX/TXT File Uploads, Conversation Context, Admin Viewer."),
        ("Completion Status", "Implementation Completed & Tested")
    ]
    
    ws1['A1'] = "Project Details"
    ws1['A1'].font = Font(bold=True, size=14, color="1F4E78")
    for r_idx, (key, val) in enumerate(summary_data, 3):
        ws1.cell(row=r_idx, column=1, value=key).font = Font(bold=True)
        ws1.cell(row=r_idx, column=2, value=val).alignment = Alignment(wrap_text=True)

    # ----------------------------------------------------
    # Sheet 2: Requirements
    # ----------------------------------------------------
    ws2 = wb.create_sheet("Requirements")
    headers2 = ["Requirement ID", "Requirement", "Mandatory/Optional", "Implementation", "Technology", "Status", "Remarks"]
    format_sheet(ws2, headers2)
    data2 = [
        ("REQ-01", "Web AI Chatbot Interface", "Mandatory", "React app with lucide-react & Tailwind v4", "React, Tailwind", "Completed", "UI is responsive and includes typing indicators"),
        ("REQ-02", "WhatsApp AI Chatbot", "Mandatory", "Webhook integration with Meta API", "Node.js, Express", "Completed", "Webhook verified and mock-send implemented at /api/webhook"),
        ("REQ-03", "AI Knowledge Base (RAG)", "Mandatory", "FAISS vector embedding & similarity search", "FAISS, Gemini", "Completed", "Uses gemini-embedding-001 and native faiss-node"),
        ("REQ-04", "Conversation Management", "Mandatory", "Save message history and maintain context", "MongoDB, Mongoose", "Completed", "Context is passed to LLM for memory"),
        ("REQ-05", "Admin Features", "Mandatory", "Dashboard to view conversations and upload files", "React, Axios, Multer", "Completed", "Search & filtering + PDF/DOCX uploads implemented"),
        ("REQ-06", "API & Security", "Mandatory", "REST APIs, environment vars, error handling", "Express, Helmet, Cors", "Completed", "Secured via .env")
    ]
    write_data(ws2, data2)

    # ----------------------------------------------------
    # Sheet 3: Architecture
    # ----------------------------------------------------
    ws3 = wb.create_sheet("Architecture")
    headers3 = ["Component", "Responsibility", "Technology", "Input", "Processing", "Output", "Dependencies"]
    format_sheet(ws3, headers3)
    data3 = [
        ("Frontend Client", "User Interface for Chat & Admin", "React, Vite", "User text/file input", "Renders UI, makes API calls", "API Requests", "Backend APIs"),
        ("WhatsApp Webhook", "Receive incoming WA messages", "Express.js", "JSON payload from Meta", "Extracts phone & message", "Pass to Chat Logic", "Meta Graph API"),
        ("Chat Controller", "Process messages & maintain context", "Node.js", "User message, Context", "Fetch DB history, call AI", "JSON Response", "MongoDB, AI Service"),
        ("RAG Service", "Retrieve relevant company knowledge", "Gemini Embeddings, FAISS", "User query", "Generate vector, similarity search", "Context Text", "FAISS, MongoDB"),
        ("AI Service", "Generate grounded response", "Gemini 3.1 Flash Lite", "Query + Context + History", "LLM Inference", "Text response", "Gemini API"),
        ("Database", "Store conversations & users", "MongoDB", "Data objects", "CRUD operations", "Query results", "Mongoose")
    ]
    write_data(ws3, data3)

    # ----------------------------------------------------
    # Sheet 4: API Specification
    # ----------------------------------------------------
    ws4 = wb.create_sheet("API Specification")
    headers4 = ["API ID", "Method", "Endpoint", "Purpose", "Authentication", "Request", "Response", "Status Codes", "Validation"]
    format_sheet(ws4, headers4)
    data4 = [
        ("API-01", "POST", "/api/chat/message", "Send user message and get AI reply", "None (Demo)", '{"message": "hi", "userId": "123"}', '{"response": "Hello!"}', "200, 400, 500", "Message required"),
        ("API-02", "GET", "/api/admin/conversations", "List all conversations", "None (Demo)", "None", "[{_id: '...', userId: {...}}]", "200, 500", "None"),
        ("API-03", "GET", "/api/admin/conversations/:id", "Get specific transcript", "None (Demo)", "Param: id", "{conversation, messages}", "200, 404, 500", "Valid Mongo ID"),
        ("API-04", "GET", "/api/webhook", "Verify WA Webhook", "Verify Token", "Query: hub.challenge", "hub.challenge string", "200, 403", "Token match"),
        ("API-05", "POST", "/api/webhook", "Receive WA message", "None", "Meta JSON Payload", "200 OK", "200, 404, 500", "Payload format check"),
        ("API-06", "POST", "/api/knowledge/upload-file", "Upload PDF/DOCX/TXT to FAISS", "None (Demo)", "multipart/form-data", '{"message": "success"}', "200, 400, 500", "File format check")
    ]
    write_data(ws4, data4)

    # ----------------------------------------------------
    # Sheet 5: Database Design
    # ----------------------------------------------------
    ws5 = wb.create_sheet("Database Design")
    headers5 = ["Table", "Column", "Data Type", "Key", "Nullable", "Description", "Relationship"]
    format_sheet(ws5, headers5)
    data5 = [
        ("User", "_id", "ObjectId", "PK", "No", "Unique user ID", "-"),
        ("User", "name", "String", "-", "Yes", "User's display name", "-"),
        ("User", "phone", "String", "Unique", "Yes", "Phone for WhatsApp", "-"),
        ("Conversation", "_id", "ObjectId", "PK", "No", "Conversation ID", "-"),
        ("Conversation", "userId", "ObjectId", "FK", "No", "Owner of conversation", "Belongs to User"),
        ("Conversation", "channel", "String", "-", "No", "'web' or 'whatsapp'", "-"),
        ("Message", "_id", "ObjectId", "PK", "No", "Message ID", "-"),
        ("Message", "conversationId", "ObjectId", "FK", "No", "Parent conversation", "Belongs to Conversation"),
        ("Message", "role", "String", "-", "No", "'user' or 'assistant'", "-"),
        ("Message", "content", "String", "-", "No", "Message text content", "-"),
        ("Knowledge", "_id", "ObjectId", "PK", "No", "Document ID", "-"),
        ("Knowledge", "title", "String", "-", "No", "File Name or Doc Title", "-"),
        ("Knowledge", "content", "String", "-", "No", "Extracted text chunk", "-"),
        ("Knowledge", "vector", "Array<Number>", "-", "Yes", "768-dim Gemini Embedding", "Loaded to FAISS")
    ]
    write_data(ws5, data5)

    # ----------------------------------------------------
    # Sheet 6: RAG / AI Design
    # ----------------------------------------------------
    ws6 = wb.create_sheet("RAG - AI Design")
    headers6 = ["Step", "Process", "Technology", "Input", "Output", "Purpose"]
    format_sheet(ws6, headers6)
    data6 = [
        ("1", "File Parsing", "pdf-parse / mammoth", "PDF/DOCX/TXT file buffer", "Extracted raw text", "Convert binary files to processable text"),
        ("2", "Query/Chunk Embedding", "Gemini gemini-embedding-001", "Text chunk / User query", "768-dimensional vector", "Convert text to semantic vector"),
        ("3", "Vector Search", "faiss-node (IndexFlatL2)", "Query Vector", "Top K relevant documents", "Extremely fast C++ in-memory similarity search"),
        ("4", "Prompt Construction", "Node.js", "Context + History + Query", "Formatted System Prompt", "Instruct AI to answer only using context"),
        ("5", "LLM Inference", "Gemini 3.1 Flash Lite", "System Prompt", "AI text response", "Generate grounded customer support answer")
    ]
    write_data(ws6, data6)

    # ----------------------------------------------------
    # Sheet 7: WhatsApp Flow
    # ----------------------------------------------------
    ws7 = wb.create_sheet("WhatsApp Flow")
    headers7 = ["Step", "Component", "Action", "Input", "Output", "Failure Handling"]
    format_sheet(ws7, headers7)
    data7 = [
        ("1", "Meta API", "Sends POST to /api/webhook", "User WhatsApp Message", "JSON Payload", "Retry mechanism from Meta"),
        ("2", "Express Webhook", "Validates payload & returns 200 OK EARLY", "JSON Payload", "HTTP 200", "Prevents Meta retry loops"),
        ("3", "User Service", "Finds/Creates user by phone", "Phone Number", "User Object", "Creates default user profile"),
        ("4", "Chat Controller", "Generates AI response via FAISS RAG", "Message text", "AI Text Response", "Try-catch fallback to generic support message if AI fails"),
        ("5", "Meta API v20.0", "Sends response to user via Graph API", "AI Text Response", "WhatsApp Message delivery", "Logs error if API token is invalid or expired")
    ]
    write_data(ws7, data7)

    # ----------------------------------------------------
    # Sheet 8: Test Cases
    # ----------------------------------------------------
    ws8 = wb.create_sheet("Test Cases")
    headers8 = ["Test ID", "Module", "Scenario", "Input", "Expected Result", "Actual Result", "Status", "Remarks"]
    format_sheet(ws8, headers8)
    data8 = [
        ("TC-01", "Web Chat", "Send standard question", "'What is the pricing?'", "AI returns pricing from KB", "AI returns pricing from KB", "Tested", "Passed"),
        ("TC-02", "Web Chat", "Ask unknown info", "'How to bake a cake?'", "AI states info unavailable", "AI states info unavailable", "Tested", "Passed"),
        ("TC-03", "Admin Base", "Upload PDF file", "PDF Document via Dashboard", "Extracted text and stored in FAISS", "Successfully extracts and searches", "Tested", "Passed"),
        ("TC-04", "WhatsApp", "Webhook Verification", "GET /api/webhook with token", "Returns challenge string", "Returns challenge string", "Tested", "Passed"),
        ("TC-05", "Backend", "Missing Message", "POST /chat without message", "HTTP 400 Error", "HTTP 400 Error", "Tested", "Passed")
    ]
    write_data(ws8, data8)

    # ----------------------------------------------------
    # Sheet 9: Security
    # ----------------------------------------------------
    ws9 = wb.create_sheet("Security")
    headers9 = ["Security Area", "Risk", "Mitigation", "Implementation Status"]
    format_sheet(ws9, headers9)
    data9 = [
        ("API Keys", "Exposure of Gemini/Meta keys", "Stored securely in .env, loaded via dotenv", "Implemented"),
        ("HTTP Headers", "XSS/Clickjacking attacks", "Helmet.js middleware", "Implemented"),
        ("CORS", "Unauthorized API access from other domains", "CORS middleware configured", "Implemented"),
        ("Webhook Verification", "Fake WhatsApp payloads", "Meta Verification token checking", "Implemented"),
        ("File Uploads", "Malicious file uploads", "Multer memory storage, strictly parses PDF/DOCX/TXT", "Implemented"),
        ("Input Validation", "NoSQL Injection", "Mongoose strict schema", "Implemented")
    ]
    write_data(ws9, data9)

    # ----------------------------------------------------
    # Sheet 10: Implementation Plan
    # ----------------------------------------------------
    ws10 = wb.create_sheet("Implementation Plan")
    headers10 = ["Phase", "Task", "Priority", "Dependency", "Expected Output", "Status"]
    format_sheet(ws10, headers10)
    data10 = [
        ("Phase 1", "Project Setup", "High", "None", "Folder structure", "Completed"),
        ("Phase 2", "Backend & Database Setup", "High", "Phase 1", "Express + Mongo schemas", "Completed"),
        ("Phase 3", "Knowledge Base & FAISS Integration", "High", "Phase 2", "FAISS faiss-node logic & Gemini embeddings", "Completed"),
        ("Phase 4", "Web Chatbot UI", "Medium", "Phase 3", "React Chat interface", "Completed"),
        ("Phase 5", "WhatsApp Integration", "High", "Phase 2", "Webhook endpoints", "Completed"),
        ("Phase 6", "Admin Dashboard & File Upload", "Medium", "Phase 4", "Admin interface with PDF uploads", "Completed"),
        ("Phase 7", "Documentation & Excel", "High", "Phase 6", "README and Excel file", "Completed")
    ]
    write_data(ws10, data10)

    # ----------------------------------------------------
    # Sheet 11: Demo Scenarios
    # ----------------------------------------------------
    ws11 = wb.create_sheet("Demo Scenarios")
    headers11 = ["Scenario ID", "User Action", "Expected AI Behavior", "Expected System Behavior", "Result"]
    format_sheet(ws11, headers11)
    data11 = [
        ("SC-1", "Uploads 'Return_Policy.pdf'", "N/A", "Parses PDF, generates Gemini embedding, stores in FAISS", "Passed"),
        ("SC-2", "Asks: 'What is your refund policy?'", "Retrieves policy from FAISS: 30 days refund window.", "Saves to DB", "Passed"),
        ("SC-3", "Asks: 'What is the capital of France?'", "Refuses to answer, suggests contacting support.", "Does not hallucinate", "Passed"),
        ("SC-4", "Follow-up: 'How many days do I have?' (after SC-2)", "Understands context means 'refund days' -> 30 days.", "Passes conversation history to LLM", "Passed")
    ]
    write_data(ws11, data11)

    # ----------------------------------------------------
    # Sheet 12: Limitations & Future
    # ----------------------------------------------------
    ws12 = wb.create_sheet("Limitations & Future")
    headers12 = ["Area", "Current Limitation", "Impact", "Future Improvement", "Priority"]
    format_sheet(ws12, headers12)
    data12 = [
        ("Vector DB", "FAISS runs purely in-memory (RAM)", "Memory limits with millions of documents", "Sync to disk periodically or use Pinecone for massive scaling", "Medium"),
        ("Auth", "Admin dashboard is not protected by login", "Security risk if deployed publicly", "Add JWT Authentication", "High"),
        ("Rate Limiting", "No API rate limits", "Cost abuse risk for Gemini API", "Add express-rate-limit", "High"),
        ("File Handling", "Files stored in memory buffer temporarily", "Very large PDFs might cause memory spikes", "Stream files to temp storage before parsing", "Low"),
        ("WhatsApp Token", "Temporary Developer Tokens expire in 24 hours", "Chatbot stops replying if token expires", "Publish the Meta App for a permanent system user token", "High")
    ]
    write_data(ws12, data12)

    # Save workbook
    wb.save("Payplex_AI_Assignment.xlsx")
    print("Excel file generated successfully!")

if __name__ == "__main__":
    create_excel()
