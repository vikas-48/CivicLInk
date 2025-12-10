import React, { useEffect, useState, useMemo } from 'react';
import API from '../api/api.jsx';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Trash2, Users, ClipboardList, CheckCircle2, UserCheck, Siren } from 'lucide-react';
import { motion } from 'framer-motion';
import './AdminDashboard.css';

// --- Reusable Stat Card Component ---
const StatCard = ({ title, value, icon, color }) => (
  <motion.div className="stat-card" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
    <div className={`stat-card-icon ${color}`}>{icon}</div>
    <div className="stat-card-info">
      <div className="title">{title}</div>
      <div className="value">{value}</div>
    </div>
  </motion.div>
);

// --- Skeleton Loader Component ---
const DashboardSkeleton = () => (
    <div className="admin-dashboard-page">
        <div className="skeleton title" />
        <div className="stats-grid">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton skeleton-stat-card" />)}
        </div>
        <div className="dashboard-widgets-grid">
            <div className="skeleton skeleton-widget-card" />
            <div className="skeleton skeleton-widget-card" />
        </div>
    </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [escalatedIssues, setEscalatedIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, workersRes, escalatedRes] = await Promise.all([
        API.get('/admin/dashboard-stats'),
        API.get('/admin/workers'),
        API.get('/admin/escalated-issues')
      ]);
      setStats(statsRes.data);
      setWorkers(workersRes.data);
      setEscalatedIssues(escalatedRes.data);
    } catch (err) {
      setError('Failed to load dashboard data. Please try again later.');
      console.error(err);
    } finally {
      setTimeout(() => setLoading(false), 500); // Smooth transition
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteWorker = async (workerId, workerName) => {
    if (window.confirm(`Are you sure you want to remove worker "${workerName}"?`)) {
      try {
        await API.delete(`/admin/remove_user/${workerId}`);
        fetchData(); // Refresh data after deletion
      } catch (err) {
        alert('Failed to remove worker.');
      }
    }
  };

  const pieChartData = useMemo(() => {
    if (!stats) return [];
    const COLORS = { 'RESOLVED': '#22c55e', 'IN_PROGRESS': '#f59e0b', 'ASSIGNED': '#eab308', 'REPORTED': '#3b82f6' };
    return Object.entries(stats.issue_stats)
      .filter(([key, value]) => key !== 'total' && value > 0)
      .map(([key, value]) => ({ name: key.replace('_', ' '), value, fill: COLORS[key] }));
  }, [stats]);


  if (loading) return <DashboardSkeleton />;
  if (error) return <div className="admin-dashboard-page" style={{color: 'red'}}>{error}</div>;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  return (
    <motion.div className="admin-dashboard-page" variants={containerVariants} initial="hidden" animate="visible">
      <h2 className="dashboard-header">Admin Dashboard</h2>
      
      <motion.div className="stats-grid" variants={containerVariants}>
        <StatCard title="Total Issues Reported" value={stats.issue_stats.total} icon={<ClipboardList size={32}/>} color="blue" />
        <StatCard title="Issues Resolved" value={stats.issue_stats.RESOLVED} icon={<CheckCircle2 size={32}/>} color="green" />
        <StatCard title="Active Workers" value={stats.worker_stats.total_active} icon={<Users size={32}/>} color="purple" />
        <StatCard title="Workers Currently Busy" value={stats.worker_stats.currently_busy} icon={<UserCheck size={32}/>} color="amber" />
      </motion.div>

      {escalatedIssues.length > 0 && (
        <motion.div className="widget-card escalated-issues-widget" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <h3><Siren size={20} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }}/>Escalated Issues</h3>
          {escalatedIssues.map(issue => (
            <div key={issue._id} className="escalated-issue-item">
              <strong>{issue.subcategory}</strong> reported by {issue.reporter_info.name}
              <div style={{fontSize: '0.9rem'}}>Status: {issue.status} | Reported on: {new Date(issue.created_at).toLocaleDateString()}</div>
            </div>
          ))}
        </motion.div>
      )}

      <motion.div className="dashboard-widgets-grid" variants={containerVariants}>
        <motion.div className="widget-card" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <h3>Issue Status Overview</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {pieChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="widget-card" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <h3>Manage Workers</h3>
          <div style={{overflowY: 'auto', maxHeight: '350px'}}>
            <table className="worker-table">
              <thead>
                <tr><th>Name</th><th>Roles</th><th style={{textAlign: 'center'}}>Tasks</th><th style={{textAlign: 'center'}}>Actions</th></tr>
              </thead>
              <tbody>
                {workers.map(worker => (
                  <tr key={worker._id}>
                    <td>{worker.name}</td>
                    <td style={{fontSize: '0.85rem'}}>{worker.roles.join(', ')}</td>
                    <td style={{textAlign: 'center'}}>{worker.active_tasks}</td>
                    <td style={{textAlign: 'center'}}>
                      <button onClick={() => handleDeleteWorker(worker._id, worker.name)} className="delete-worker-btn">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}