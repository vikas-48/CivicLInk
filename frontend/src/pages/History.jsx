import React, { useState, useEffect, useContext } from 'react';
import API from '../api/api.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import HistoryCard from '../components/HistoryCard.jsx';

export default function History() {
  const { user } = useContext(AuthContext);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      try {
        setLoading(true);
        setError('');
        const res = await API.get('/issues/my-history');
        setIssues(res.data);
      } catch (err) {
        setError('Failed to fetch your issue history. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]); // Re-run when the user object is available

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>My Complaint History</h2>
      
      {loading && <p>Loading your history...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      {!loading && issues.length === 0 && (
        <p>You have not reported any issues yet. Go to the dashboard to report your first one!</p>
      )}
      
      {!loading && issues.length > 0 && (
        <div>
          {issues.map((issue) => (
            <HistoryCard key={issue._id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  );
}