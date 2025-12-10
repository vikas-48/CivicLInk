import React, { useState, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { User, Wrench, Shield, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Particle Imports ---
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim"; 

import './LandingPage.css';

// Reusable animation variants
const viewVariants = {
  initial: { opacity: 0, x: -50, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: 50, scale: 0.98 },
};

export default function LandingPage() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isIntroVisible, setIntroVisible] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);

  // --- Particle Engine Initialization ---
  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine);
  }, []);

  const particlesOptions = {
    background: {
      color: { value: "#f4f7fa" }, // Matches our new bright background
    },
    fpsLimit: 120,
    interactivity: {
      events: {
        onHover: { enable: true, mode: "grab" },
        resize: true,
      },
      modes: {
        grab: { distance: 140, line_linked: { opacity: 1 } },
      },
    },
    particles: {
      color: { value: "#a0aec0" }, // Neat gray for particles
      links: {
        color: "#cbd5e0", // Lighter gray for links
        distance: 150,
        enable: true,
        opacity: 0.5,
        width: 1,
      },
      move: {
        direction: "none",
        enable: true,
        outModes: { default: "bounce" },
        random: false,
        speed: 2,
        straight: false,
      },
      number: { density: { enable: true, area: 800 }, value: 80 },
      opacity: { value: 0.5 },
      shape: { type: "circle" },
      size: { value: { min: 1, max: 5 } },
    },
    detectRetina: true,
  };


  const handleQuickLogin = async (role, phone, name) => {
    await login(phone, role, name);
    if (role === 'USER') navigate('/report');
    if (role === 'WORKER') navigate('/worker');
    if (role === 'ADMIN') navigate('/admin');
  };
  
  // --- SUB-COMPONENTS (No changes here) ---

  const IntroView = () => (
    <motion.div key="intro" className="intro-container" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.7, ease: "easeOut" }}>
      <motion.div className="intro-quote"><h1>The first step to change is to be aware. The second is to act.</h1></motion.div>
      <motion.button className="cta-button" onClick={() => setIntroVisible(false)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Get Started</motion.button>
    </motion.div>
  );

  const RoleSelectionView = () => (
    <motion.div key="role-selection" variants={viewVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.5, type: 'spring' }}>
      <h2>Choose Your Role</h2><p>Select your profile to proceed to the platform.</p>
      <div className="role-cards-container">
        <motion.div className="role-card user" onClick={() => setSelectedRole('USER')}><div className="icon-wrapper"><User color="white" /></div><div className="role-card-text"><h3>Citizen</h3><p>Report issues and track progress.</p></div></motion.div>
        <motion.div className="role-card worker" onClick={() => setSelectedRole('WORKER')}><div className="icon-wrapper"><Wrench color="white" /></div><div className="role-card-text"><h3>Worker</h3><p>View and manage your assigned tasks.</p></div></motion.div>
        <motion.div className="role-card admin" onClick={() => setSelectedRole('ADMIN')}><div className="icon-wrapper"><Shield color="white" /></div><div className="role-card-text"><h3>Administrator</h3><p>Oversee the entire platform.</p></div></motion.div>
      </div>
    </motion.div>
  );

  const LoginView = () => (
    <motion.div key="login-view" variants={viewVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.5, type: 'spring' }} className="login-options-container">
      <motion.button className="back-button" onClick={() => setSelectedRole(null)} whileHover={{ x: -2 }}><ArrowLeft size={16} /> Back to roles</motion.button>
      {selectedRole === 'USER' && (<><h2 style={{marginTop: '1rem'}}>Citizen Login</h2><p>Proceed to report an issue.</p><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleQuickLogin('USER', 'user@demo.com', 'Demo User')} className="login-button user"><User size={18} /> Continue as a Citizen</motion.button></>)}
      {selectedRole === 'WORKER' && (<><h2 style={{marginTop: '1rem'}}>Worker Login</h2><p>Select your profile to view tasks.</p><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleQuickLogin('WORKER', 'worker1@demo.com', 'Ravi Kumar')} className="login-button worker"><Wrench size={18} /> Login as Ravi Kumar (Plumber)</motion.button><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleQuickLogin('WORKER', 'worker2@demo.com', 'Priya Singh')} className="login-button worker"><Wrench size={18} /> Login as Priya Singh (RoadWorker)</motion.button><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleQuickLogin('WORKER', 'worker3@demo.com', 'Anil Sharma')} className="login-button worker"><Wrench size={18} /> Login as Anil Sharma (Electrician)</motion.button></>)}
      {selectedRole === 'ADMIN' && (<><h2 style={{marginTop: '1rem'}}>Administrator Login</h2><p>Access the admin dashboard.</p><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleQuickLogin('ADMIN', 'admin@demo.com', 'Demo Admin')} className="login-button admin"><Shield size={18} /> Continue as Administrator</motion.button></>)}
    </motion.div>
  );

  return (
    <div className="landing-page-container">
      <Particles id="tsparticles" init={particlesInit} options={particlesOptions} />
      
      <AnimatePresence mode="wait">
        {isIntroVisible ? (
          <IntroView />
        ) : (
          <motion.div key="login-card" className="login-flow-card" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.7, type: 'spring' }}>
            <AnimatePresence mode="wait">
              {!selectedRole ? <RoleSelectionView /> : <LoginView />}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}