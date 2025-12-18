import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ContentCreator from './pages/ContentCreator';
import AutomationManager from './pages/AutomationManager';
import AccountsManager from './pages/AccountsManager';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import { safeLocalStorage } from './utils/storage';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.warn('localStorage not available:', error);
    }
    
    try {
      // Load theme from localStorage
      const savedTheme = localStorage.getItem('theme') || 'dark';
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } catch (error) {
      console.warn('localStorage not available for theme:', error);
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
    
    setIsLoading(false);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    try {
      localStorage.setItem('theme', newTheme);
    } catch (error) {
      console.warn('Cannot save theme to localStorage:', error);
    }
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleLogin = (token) => {
    try {
      localStorage.setItem('token', token);
    } catch (error) {
      console.warn('Cannot save token to localStorage:', error);
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
    } catch (error) {
      console.warn('Cannot remove token from localStorage:', error);
    }
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-primary text-xl font-outfit">Loading...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <Login onLogin={handleLogin} API={API} />
              )
            }
          />
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Dashboard onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/content"
            element={
              isAuthenticated ? (
                <ContentCreator onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/automation"
            element={
              isAuthenticated ? (
                <AutomationManager onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/accounts"
            element={
              isAuthenticated ? (
                <AccountsManager onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/analytics"
            element={
              isAuthenticated ? (
                <Analytics onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/settings"
            element={
              isAuthenticated ? (
                <Settings onLogout={handleLogout} API={API} theme={theme} onToggleTheme={toggleTheme} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
        <Toaster position="top-right" />
      </div>
    </BrowserRouter>
  );
}

export default App;
