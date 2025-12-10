import React from 'react';
import { motion } from 'framer-motion';

export default function HistoryCardSkeleton() {
  return (
    <motion.div className="history-card ">
      <div className="card-image skeleton image" />
      <div className="card-content">
        <div className="card-header">
          <div className="skeleton title" />
          <div className="skeleton tag" />
        </div>
        <div className="card-description">
          <div className="skeleton text" />
          <div className="skeleton text text-short" />
        </div>
        <div className="card-meta" style={{ marginBottom: '1.5rem' }}>
          <div className="skeleton text" />
          <div className="skeleton text" />
        </div>
        <div className="progress-section">
          <div className="progress-bar-bg">
            <div className="skeleton bar" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}