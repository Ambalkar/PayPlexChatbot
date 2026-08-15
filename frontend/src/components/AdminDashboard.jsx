import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MessageSquare, Clock, User, Phone, Globe, Database, Plus, CheckCircle2 } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('conversations'); // 'conversations' or 'knowledge'
  
  // Conversations State
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Knowledge State
  const [knowledge, setKnowledge] = useState([]);
  const [knowledgeLoading, setKnowledgeLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    if (activeTab === 'conversations') fetchConversations();
    if (activeTab === 'knowledge') fetchKnowledge();
  }, [activeTab]);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/admin/conversations');
      setConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConv = async (convId) => {
    setMessagesLoading(true);
    setSelectedConv(convId);
    try {
      const response = await axios.get(`http://localhost:5000/api/admin/conversations/${convId}`);
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setMessagesLoading(false);
    }
  };

  const fetchKnowledge = async () => {
    setKnowledgeLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/knowledge');
      setKnowledge(response.data);
    } catch (error) {
      console.error('Error fetching knowledge:', error);
    } finally {
      setKnowledgeLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadKnowledge = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    
    setUploadStatus('uploading');
    const formData = new FormData();
    formData.append('document', selectedFile);

    try {
      await axios.post('http://localhost:5000/api/knowledge/upload-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setUploadStatus('success');
      setSelectedFile(null);
      
      // Reset input element
      const fileInput = document.getElementById('file-upload');
      if (fileInput) fileInput.value = '';

      fetchKnowledge(); // Refresh list
      
      setTimeout(() => setUploadStatus(''), 3000);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
    }
  };

  const filteredConversations = conversations.filter(conv => 
    conv._id.includes(searchTerm) || 
    (conv.userId?.name && conv.userId.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="w-full max-w-6xl h-[calc(100vh-80px)] p-6 flex flex-col">
      
      {/* Header and Tabs */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage customer conversations and AI knowledge base.</p>
        </div>
        <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
          <button 
            onClick={() => setActiveTab('conversations')}
            className={`px-4 py-2 text-sm font-medium rounded-md flex items-center transition-colors ${activeTab === 'conversations' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Conversations
          </button>
          <button 
            onClick={() => setActiveTab('knowledge')}
            className={`px-4 py-2 text-sm font-medium rounded-md flex items-center transition-colors ${activeTab === 'knowledge' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <Database className="w-4 h-4 mr-2" />
            Knowledge Base
          </button>
        </div>
      </div>

      <div className="flex-1 flex bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden min-h-0">
        
        {/* ======================= CONVERSATIONS VIEW ======================= */}
        {activeTab === 'conversations' && (
          <>
            {/* Sidebar - Conversation List */}
            <div className="w-1/3 border-r border-gray-100 flex flex-col bg-gray-50/50">
              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search conversations..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {loading ? (
                  <div className="flex justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <div className="text-center p-8 text-gray-500">
                    No conversations found.
                  </div>
                ) : (
                  filteredConversations.map(conv => (
                    <div 
                      key={conv._id}
                      onClick={() => handleSelectConv(conv._id)}
                      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-blue-50 transition-colors ${selectedConv === conv._id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'border-l-4 border-l-transparent'}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-gray-800 flex items-center">
                          {conv.channel === 'whatsapp' ? <Phone className="w-3 h-3 mr-1 text-green-500"/> : <Globe className="w-3 h-3 mr-1 text-blue-500"/>}
                          {conv.userId?.name || 'Guest User'}
                        </span>
                        <span className="text-xs text-gray-400 flex items-center">
                          <Clock className="w-3 h-3 mr-1"/>
                          {new Date(conv.updatedAt || conv.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 truncate flex items-center">
                        <MessageSquare className="w-3 h-3 mr-1" />
                        ID: {conv._id.substring(0, 8)}...
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Main Content - Chat Transcript */}
            <div className="w-2/3 flex flex-col bg-white">
              {selectedConv ? (
                <>
                  <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">Conversation Transcript</h3>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Active</span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messagesLoading ? (
                      <div className="flex justify-center p-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center p-8 text-gray-500">
                        No messages in this conversation.
                      </div>
                    ) : (
                      messages.map(msg => (
                        <div key={msg._id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                          <span className="text-xs text-gray-400 mb-1 ml-1 mr-1 flex items-center">
                            {msg.role === 'user' ? <User className="w-3 h-3 mr-1"/> : <span className="font-semibold text-blue-600 mr-1">AI</span>}
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                          <div className={`p-4 max-w-[80%] rounded-2xl shadow-sm text-sm ${
                            msg.role === 'user' 
                              ? 'bg-blue-600 text-white rounded-tr-sm' 
                              : 'bg-gray-100 text-gray-800 rounded-tl-sm border border-gray-200'
                          }`}>
                            {msg.content}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
                  <MessageSquare className="w-16 h-16 text-gray-200 mb-4" />
                  <p>Select a conversation from the sidebar to view the transcript.</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* ======================= KNOWLEDGE BASE VIEW ======================= */}
        {activeTab === 'knowledge' && (
          <div className="flex w-full">
            {/* Document List */}
            <div className="w-1/2 border-r border-gray-100 flex flex-col bg-gray-50/50">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
                <h3 className="font-semibold text-gray-800">Current Documents</h3>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">{knowledge.length} items</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {knowledgeLoading ? (
                  <div className="flex justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : knowledge.length === 0 ? (
                  <div className="text-center p-8 text-gray-500">No documents found.</div>
                ) : (
                  knowledge.map(doc => (
                    <div key={doc._id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <h4 className="font-bold text-gray-800 mb-2">{doc.title}</h4>
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{doc.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upload Form */}
            <div className="w-1/2 flex flex-col bg-white p-6 overflow-y-auto">
              <h3 className="font-semibold text-gray-800 mb-6 flex items-center">
                <Plus className="w-5 h-5 mr-2 text-blue-600" />
                Add New Knowledge
              </h3>
              
              <form onSubmit={handleUploadKnowledge} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Upload Document (PDF, TXT, DOCX)</label>
                  <div className="flex items-center justify-center w-full">
                    <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Plus className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="mb-2 text-sm text-gray-500 font-semibold">{selectedFile ? selectedFile.name : "Click to select a file"}</p>
                        <p className="text-xs text-gray-500">Supported: PDF, TXT, DOCX</p>
                      </div>
                      <input 
                        id="file-upload" 
                        type="file" 
                        accept=".pdf,.txt,.docx"
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
                
                <div className="pt-2">
                  <button 
                    type="submit" 
                    disabled={uploadStatus === 'uploading' || !selectedFile}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center transition-colors shadow-sm disabled:opacity-70"
                  >
                    {uploadStatus === 'uploading' ? (
                       <span className="flex items-center"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div> Processing & Embedding...</span>
                    ) : uploadStatus === 'success' ? (
                       <span className="flex items-center"><CheckCircle2 className="w-5 h-5 mr-2" /> Uploaded to FAISS</span>
                    ) : (
                       <span>Upload & Extract to Vector DB</span>
                    )}
                  </button>
                  {uploadStatus === 'error' && (
                    <p className="text-red-500 text-sm mt-2 text-center">Failed to add document. Please try again.</p>
                  )}
                </div>
              </form>
              
              <div className="mt-8 bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h5 className="text-blue-800 font-semibold text-sm mb-1">How this works</h5>
                <p className="text-blue-600 text-xs leading-relaxed">
                  When you add knowledge here, the backend immediately generates a Gemini vector embedding (768 dimensions) and stores the content. When customers ask questions, the chatbot performs a semantic search against these documents to provide grounded, hallucination-free answers.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
