import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Zap, Users, BarChart3, Settings, LogOut, Rocket } from 'lucide-react';
import { Button } from './ui/button';

const Layout = ({ children, onLogout }) => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/content', icon: FileText, label: 'Content' },
    { path: '/automation', icon: Zap, label: 'Automation' },
    { path: '/autopilot', icon: Rocket, label: 'Autopilot' },
    { path: '/accounts', icon: Users, label: 'Accounts' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src="/assets/logo.png" alt="Rundat.net" className="w-9 h-9 object-contain" />
            <span className="text-xl font-outfit font-bold text-primary" data-testid="app-logo">Rundat.net</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} data-testid={`nav-${item.label.toLowerCase()}`}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <Icon size={20} strokeWidth={1.5} />
                  <span className="font-manrope font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <Button
            onClick={onLogout}
            variant="ghost"
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-secondary"
            data-testid="logout-button"
          >
            <LogOut size={20} strokeWidth={1.5} className="mr-3" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export default Layout;
