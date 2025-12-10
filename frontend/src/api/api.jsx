import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || "http://localhost:5000/api",
});

// NEW, MORE ROBUST INTERCEPTOR
// This function will run before every single API request.
API.interceptors.request.use(
  (config) => {
    // 1. Get the saved user object from localStorage.
    const savedUser = localStorage.getItem('civic_user');
    
    if (savedUser) {
      // 2. If it exists, parse it to get the ID and role.
      const user = JSON.parse(savedUser);
      if (user._id && user.role) {
        // 3. Attach the headers to the request.
        config.headers['X-User-Id'] = user._id;
        config.headers['X-User-Role'] = user.role;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// The setDummyAuth function is no longer needed.

export default API;