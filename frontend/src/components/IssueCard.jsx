import React from 'react';
import { MapPin } from 'lucide-react'; // <-- Import the MapPin icon

export default function IssueCard({ issue, onUpdateStatus }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'REPORTED': return '#60a5fa';
      case 'ASSIGNED': return '#facc15';
      case 'IN_PROGRESS': return '#f59e0b';
      case 'RESOLVED': return '#34d399';
      default: return '#94a3b8';
    }
  };

  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', background: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h4 style={{ margin: 0, fontWeight: 600 }}>{issue.subcategory || 'Issue'}</h4>
        <span style={{ background: getStatusColor(issue.status), color: 'white', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>
          {issue.status}
        </span>
      </div>
      <p style={{ margin: '0 0 1rem 0', color: '#475569' }}>{issue.description}</p>
      {/* {image_url && (
        <div className="w-full h-48 bg-slate-200">
          <img 
            src={`${BACKEND_URL}${image_url}`} 
            alt={`Issue: ${subcategory}`} 
            className="w-full h-full object-cover"
          />
        </div>
      )} */}
      {/* --- NEW: Location Section --- */}
      {issue.location && issue.location.lat && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={16} color="#334155" />
            <span>Location Details</span>
          </div>
          <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '0.25rem' }}>
            Lat: {issue.location.lat.toFixed(4)}, Lng: {issue.location.lng.toFixed(4)}
          </div>
          <a 
            href={`https://www.google.com/maps?q=$${issue.location.lat},${issue.location.lng}`}
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#0ea5e9', fontWeight: 500, textDecoration: 'none', fontSize: '0.9rem' }}
          >
            View on Map
          </a>
        </div>
      )}

      {/* This section with buttons is only for workers */}
      {onUpdateStatus && (
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => onUpdateStatus(issue._id, 'IN_PROGRESS')} style={{ background: '#f59e0b', color: 'white' }}>
            Mark In Progress
          </button>
          <button onClick={() => onUpdateStatus(issue._id, 'RESOLVED')} style={{ background: '#34d399', color: 'white' }}>
            Mark Resolved
          </button>
        </div>
      )}
    </div>
  );
}