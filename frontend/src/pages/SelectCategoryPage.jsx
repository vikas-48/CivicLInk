import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Wrench, Siren, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import './SelectCategoryPage.css'; // Import the new CSS file

export default function SelectCategoryPage() {
  const navigate = useNavigate();

  const categories = [
    { name: 'Municipal & Sanitation', type: 'MUNICIPAL', icon: Wrench, color: 'var(--color-municipal)' },
    { name: 'Emergency Services', type: 'EMERGENCY', icon: Siren, color: 'var(--color-emergency)' },
    { name: 'Other Issues', type: 'OTHER', icon: HelpCircle, color: 'var(--color-other)' },
  ];

  const handleCategoryClick = (categoryType) => {
    navigate('/user', { state: { selectedCategory: categoryType } });
  };

  // Animation variants for the container and cards
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15, // Creates a nice ripple effect
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
      }
    },
  };

  return (
    <div className="category-page-container">
      <motion.div 
        className="header-content"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <h1>Report a New Issue</h1>
        <p>Your first step towards a better community. Select a category below to get started.</p>
      </motion.div>

      <motion.div 
        className="category-grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <motion.div
              key={cat.type}
              className="category-card"
              onClick={() => handleCategoryClick(cat.type)}
              variants={cardVariants}
              whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(0, 0, 0, 0.1)' }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="icon-wrapper" style={{ '--icon-color': cat.color }}>
                <Icon size={48} />
              </div>
              <span>{cat.name}</span>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}