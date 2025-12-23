import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import LandingPage from './pages/LandingPage';
import LearnMore from './pages/LearnMore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ContentCreator from './pages/ContentCreator';
import AutomationManager from './pages/AutomationManager';
import AccountsManager from './pages/AccountsManager';
import Analytics from './pages/Analytics';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import Settings from './pages/Settings';
import Autopilot from './pages/Autopilot';
import { safeLocalStorage } from './utils/storage';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const token = safeLocalStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    
    // Load theme from localStorage
    const savedTheme = safeLocalStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    
    setIsLoading(false);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    safeLocalStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleLogin = (token) => {
    safeLocalStorage.setItem('token', token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    safeLocalStorage.removeItem('token');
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
          {/* Landing Page - shown when not authenticated */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LandingPage onLogin={handleLogin} API={API} />
              )
            }
          />
          {/* Learn More Page - public */}
          <Route
            path="/learn-more"
            element={<LearnMore />}
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LandingPage onLogin={handleLogin} API={API} />
              )
            }
          />
          {/* Dashboard - main page after login */}
          <Route
            path="/dashboard"
            element={
              isAuthenticated ? (
                <Dashboard onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/content"
            element={
              isAuthenticated ? (
                <ContentCreator onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/automation"
            element={
              isAuthenticated ? (
                <AutomationManager onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/accounts"
            element={
              isAuthenticated ? (
                <AccountsManager onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/analytics"
            element={
              isAuthenticated ? (
                <AdvancedAnalytics onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/autopilot"
            element={
              isAuthenticated ? (
                <Autopilot onLogout={handleLogout} API={API} theme={theme} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/settings"
            element={
              isAuthenticated ? (
                <Settings onLogout={handleLogout} API={API} theme={theme} onToggleTheme={toggleTheme} />
              ) : (
                <Navigate to="/" replace />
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
