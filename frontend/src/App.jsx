import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ChatWindow from './components/ChatWindow';
import AdminDashboard from './components/AdminDashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans text-gray-800">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center z-10 relative">
          <div className="text-xl font-bold text-blue-600 flex items-center">
             <div className="w-8 h-8 bg-blue-600 rounded-lg mr-2 flex items-center justify-center text-white text-lg">P</div>
             Payplex
          </div>
          <div className="space-x-4">
            <Link to="/" className="text-gray-600 hover:text-blue-600 transition-colors">Chat</Link>
            <Link to="/admin" className="text-gray-600 hover:text-blue-600 transition-colors">Admin Dashboard</Link>
          </div>
        </nav>
        
        <main className="flex-1 relative overflow-hidden bg-gray-50 flex flex-col items-center">
          <Routes>
            <Route path="/" element={<ChatWindow />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
