import React, { useState } from 'react';
import API from '../api/api.jsx'; // Your axios instance

export default function Chatbot({ role, onClose }) {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: `Hi! I'm the ${role} assistant. How can I help you?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false); // State to show the bot is "thinking"

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Call the new backend endpoint
      const res = await API.post('/chatbot/chat', { 
        message: input,
        role: role // Pass the role for context
      });
      
      const botMessage = { sender: 'bot', text: res.data.reply };
      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      const errorMessage = { sender: 'bot', text: "Sorry, I couldn't connect. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
      console.error("Chatbot API error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-popup"> 
      <div style={{ padding: '0.75rem 1rem', background: '#f1f5f9', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
        <span>Support Chat</span>
        <button onClick={onClose} style={{ background: 'transparent', color: '#64748b', padding: '0', cursor: 'pointer', border: 'none', fontSize: '1.25rem' }}>
          &times;
        </button>
      </div>
      <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ alignSelf: msg.sender === 'bot' ? 'flex-start' : 'flex-end', maxWidth: '80%' }}>
            <span style={{
              background: msg.sender === 'bot' ? '#e2e8f0' : '#0ea5e9',
              color: msg.sender === 'bot' ? '#334155' : 'white',
              padding: '8px 12px', borderRadius: '12px', display: 'inline-block'
            }}>
              {msg.text}
            </span>
          </div>
        ))}
        {/* Show a "thinking" indicator */}
        {isLoading && <div style={{alignSelf: 'flex-start'}}><span style={{background: '#e2e8f0', color: '#334155', padding: '8px 12px', borderRadius: '12px'}}>...</span></div>}
      </div>
      <div style={{ padding: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question..."
          disabled={isLoading}
          style={{ flex: 1, margin: 0, borderRadius: '6px' }}
        />
        <button onClick={handleSend} disabled={isLoading} style={{ background: '#0ea5e9' }}>Send</button>
      </div>
    </div>
  );
}