import React, { useState, useEffect } from 'react';
import API from '../api/api.jsx'; // Your pre-configured Axios instance
import Chatbot from '../components/Chatbot.jsx';
import IssueCard from '../components/IssueCard.jsx';
import { Bot } from 'lucide-react';

export default function WorkerDashboard() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    setStatus('');
    try {
      const res = await API.get('/workers/my_tasks');
      setTasks(res.data);
      console.log("Tasks loaded from API:", res.data); // Good for debugging
    } catch (error) {
      const errorMessage = error.response ? error.response.data.error : error.message;
      setStatus(`Error fetching tasks: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // This function is passed down to the child component.
  // It expects the specific ID string and the new status.
  const handleUpdateStatus = async (issueId, newStatus) => {
    setStatus('Updating...');
    try {
      // The payload is constructed with the correct issue_id key and value.
      const payload = { 
        issue_id: issueId, 
        status: newStatus,
        note: `Status updated to ${newStatus} via dashboard.` 
      };

      console.log("Sending this payload to API:", payload); // CRITICAL: Check this in your browser console

      await API.post('/workers/update_status', payload);
      setStatus('Status updated successfully!');
      fetchTasks(); // Refresh the list of tasks to show the change
    } catch (error) {
      // Display a more specific error from the server if available
      const errorMessage = error.response ? error.response.data.error : error.message;
      setStatus(`Error updating status: ${errorMessage}`);
    }
  };

  return (
    <>
      <div style={{ padding: '2rem' }}>
        <h2>Worker Dashboard - Assigned Tasks</h2>
        {status && <p style={{ color: status.startsWith('Error') ? 'red' : 'green' }}>{status}</p>}
        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length > 0 ? (
          tasks.map(task => (
            // Pass the task object and the update function to each card
            <IssueCard 
              key={task._id} 
              issue={task} 
              onUpdateStatus={handleUpdateStatus} 
            />
          ))
        ) : (
          <p>No tasks assigned to you at the moment.</p>
        )}
      </div>

      <div className="chat-fab" onClick={() => setIsChatOpen(true)}>
        <Bot size={32} />
      </div>

      {isChatOpen && <Chatbot role="WORKER" onClose={() => setIsChatOpen(false)} />}
    </>
  );
}
