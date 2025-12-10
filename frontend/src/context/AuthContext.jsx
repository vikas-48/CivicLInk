import React, { createContext, useState, useEffect } from 'react';
import API from '../api/api.jsx';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // This part remains the same and is correct
    const savedUser = localStorage.getItem('civic_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  async function login(phone, role = 'USER', name) {
    try {
      // CORRECTED: The path is now '/auth/login' to match the backend blueprint
      const res = await API.post('/auth/login', { phone, role, name });
      
      // The response now contains the full user profile
      const fullProfile = res.data;
      
      // Save the full profile to state and localStorage.
      setUser(fullProfile);
      localStorage.setItem('civic_user', JSON.stringify(fullProfile));
      
    } catch (error) {
      // If login fails, clear any bad state
      console.error("Login process failed:", error);
      logout();
    }
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('civic_user');
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}