import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';
import { UserCircle, LogOut } from 'lucide-react';
import './Navbar.css'; // <-- Import the new CSS

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/'); // After logout, always go to the new landing page
  };

  const navAnimation = {
      hidden: { opacity: 0, y: -20 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <motion.nav 
        className="navbar"
        variants={navAnimation}
        initial="hidden"
        animate="visible"
    >
      <div className="nav-brand">
        <NavLink to="/">CivicLink</NavLink>
      </div>

      <div className="nav-links">
        {user && user.role === 'USER' && (
          <>
            <NavLink to="/report" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Report Issue</NavLink>
            <NavLink to="/history" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>My History</NavLink>
          </>
        )}
        {user && user.role === 'WORKER' && (
          <NavLink to="/worker" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>My Tasks</NavLink>
        )}
        {user && user.role === 'ADMIN' && (
          <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Admin Panel</NavLink>
        )}
      </div>

      <div className="nav-user">
        {!user ? (
          <button onClick={() => navigate('/')} className="nav-button">
            Login
          </button>
        ) : (
          <>
            <div className="user-info">
              <UserCircle size={22} />
              <span>{user.name}</span>
            </div>
            <button onClick={handleLogout} className="nav-button">
              <LogOut size={16} />
              Logout
            </button>
          </>
        )}
      </div>
    </motion.nav>
  );
}