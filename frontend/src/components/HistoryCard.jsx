import React from 'react';
import { motion } from 'framer-motion';
import './HistoryCard.css'; // Make sure this is imported
import { Calendar, AlertTriangle, User, MapPin } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL.replace('/api', '');

// --- Helper functions are clean and provide all needed info ---
const getStatusInfo = (status) => {
  switch (status) {
    case 'REPORTED': return { text: 'Reported', className: 'status-reported', color: '#3b82f6' };
    case 'ASSIGNED': return { text: 'Assigned', className: 'status-assigned', color: '#f97116' };
    case 'IN_PROGRESS': return { text: 'In Progress', className: 'status-in_progress', color: '#eab308' };
    case 'RESOLVED': return { text: 'Resolved', className: 'status-resolved', color: '#22c55e' };
    default: return { text: 'Unknown', className: 'status-unknown', color: '#64748b' };
  }
};

const getSeverityInfo = (score) => {
  if (score > 0.85) return { label: 'Critical', className: 'severity-critical' };
  if (score > 0.65) return { label: 'High', className: 'severity-high' };
  if (score > 0.40) return { label: 'Medium', className: 'severity-medium' };
  return { label: 'Low', className: 'severity-low' };
};

const getProgressPercent = (status) => {
  switch (status) {
    case 'REPORTED': return 25;
    case 'ASSIGNED': return 50;
    case 'IN_PROGRESS': return 75;
    case 'RESOLVED': return 100;
    default: return 10;
  }
};

export default function HistoryCard({ issue }) {
  const statusInfo = getStatusInfo(issue.status);
  const severity = getSeverityInfo(issue.priority_score);
  const progressPercent = getProgressPercent(issue.status);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div className="history-card" variants={cardVariants}>
      <div className="card-image">
        <img src={`${BACKEND_URL}${issue.image_url}`} alt={issue.subcategory} />
      </div>
      <div className="card-content">
        <div className="card-header">
          <h3>{issue.subcategory}</h3>
          <div className={`status-badge ${statusInfo.className}`}>
            {statusInfo.text}
          </div>
        </div>
        <p className="card-description">{issue.description}</p>
        <div className="card-meta">
          <div className="meta-item"><Calendar size={14} />Reported: <span>{new Date(issue.created_at).toLocaleDateString()}</span></div>
          <div className="meta-item"><User size={14} />Assigned: <span>{issue.assigned_worker_name || 'Pending'}</span></div>
          <div className="meta-item"><AlertTriangle size={14} />Severity: <span className={`severity-badge ${severity.className}`}>{severity.label}</span></div>
          <div className="meta-item"><MapPin size={14} />Location: <span>{issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}</span></div>
        </div>

        <hr className="card-separator" />

        <div className="progress-section">
          <div className="progress-info" style={{ '--progress-color': statusInfo.color }}>
            <span>Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progressPercent}%`, '--progress-color': statusInfo.color }} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}