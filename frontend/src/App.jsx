import React, { useState, useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext.jsx';
import Chatbot from './components/Chatbot.jsx';
import { Bot } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import LandingPage from './pages/LandingPage.jsx';
import SelectCategoryPage from './pages/SelectCategoryPage.jsx';
import UserDashboard from './pages/UserDashboard.jsx';
import WorkerDashboard from './pages/WorkerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import History from './pages/History.jsx';

function App() {
  const { user } = useContext(AuthContext);
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/report" element={user && user.role === 'USER' ? <SelectCategoryPage /> : <Navigate to="/" />} />
          <Route path="/user" element={user && user.role === 'USER' ? <UserDashboard /> : <Navigate to="/" />} />
          <Route path="/history" element={user && user.role === 'USER' ? <History /> : <Navigate to="/" />} />
          <Route path="/worker" element={user && user.role === 'WORKER' ? <WorkerDashboard /> : <Navigate to="/" />} />
          <Route path="/admin" element={user && user.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {user && (user.role === 'USER' || user.role === 'WORKER') && (
        <>
          <div className="chat-fab" onClick={() => setIsChatOpen(true)}>
            <Bot size={32} />
          </div>
          {isChatOpen && <Chatbot role={user.role} onClose={() => setIsChatOpen(false)} />}
        </>
      )}
    </div>
  );
}

export default App;