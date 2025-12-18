import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import { Shield, Bell, Palette } from 'lucide-react';

const Settings = ({ onLogout, API, theme, onToggleTheme }) => {
  const [settings, setSettings] = useState({
    notifications: true,
    emailAlerts: false,
    autoApprove: false,
  });

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <h2 className="text-3xl font-outfit font-bold text-[#f4f4f5]" data-testid="settings-title">Settings</h2>
          <p className="text-[#a1a1aa] mt-1 font-manrope">Manage your preferences and account settings</p>
        </div>

        <div className="p-8 space-y-6">
          {/* Account Settings */}
          <Card className="bg-[#18181b] border-[#27272a]" data-testid="account-settings-card">
            <CardHeader>
              <CardTitle className="text-xl font-outfit text-[#f4f4f5] flex items-center gap-2">
                <Shield size={24} className="text-[#8b5cf6]" />
                Account Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-[#f4f4f5] mb-2 block">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  disabled
                  className="bg-[#27272a] border-[#3f3f46] text-[#a1a1aa]"
                  data-testid="email-input"
                />
              </div>
              <Separator className="bg-[#27272a]" />
              <div>
                <Label htmlFor="password" className="text-[#f4f4f5] mb-2 block">Change Password</Label>
                <div className="space-y-3">
                  <Input
                    type="password"
                    placeholder="Current password"
                    className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                    data-testid="current-password-input"
                  />
                  <Input
                    type="password"
                    placeholder="New password"
                    className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                    data-testid="new-password-input"
                  />
                </div>
                <Button className="mt-3 bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="update-password-button">
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="bg-[#18181b] border-[#27272a]" data-testid="notification-settings-card">
            <CardHeader>
              <CardTitle className="text-xl font-outfit text-[#f4f4f5] flex items-center gap-2">
                <Bell size={24} className="text-[#06b6d4]" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                <div>
                  <div className="text-[#f4f4f5] font-medium">Push Notifications</div>
                  <div className="text-sm text-[#a1a1aa]">Receive notifications for automation updates</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => setSettings({...settings, notifications: e.target.checked})}
                  className="w-5 h-5 accent-[#8b5cf6]"
                  data-testid="push-notifications-toggle"
                />
              </div>
              <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                <div>
                  <div className="text-[#f4f4f5] font-medium">Email Alerts</div>
                  <div className="text-sm text-[#a1a1aa]">Get email summaries of your activity</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailAlerts}
                  onChange={(e) => setSettings({...settings, emailAlerts: e.target.checked})}
                  className="w-5 h-5 accent-[#8b5cf6]"
                  data-testid="email-alerts-toggle"
                />
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <div className="text-[#f4f4f5] font-medium">Auto-Approve Actions</div>
                  <div className="text-sm text-[#a1a1aa]">Automatically approve follow/unfollow actions</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoApprove}
                  onChange={(e) => setSettings({...settings, autoApprove: e.target.checked})}
                  className="w-5 h-5 accent-[#8b5cf6]"
                  data-testid="auto-approve-toggle"
                />
              </div>
              <Button onClick={handleSave} className="w-full bg-[#10b981] hover:bg-[#059669]" data-testid="save-settings-button">
                Save Notification Settings
              </Button>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card className="bg-card border-border" data-testid="appearance-card">
            <CardHeader>
              <CardTitle className="text-xl font-outfit text-foreground flex items-center gap-2">
                <Palette size={24} className="text-primary" />
                Appearance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div>
                  <div className="text-foreground font-medium">Theme</div>
                  <div className="text-sm text-muted-foreground">
                    {theme === 'dark' ? 'Dark mode with purple accent' : 'Light mode with orange accent'}
                  </div>
                </div>
                <Button 
                  onClick={onToggleTheme}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  data-testid="theme-toggle-button"
                >
                  Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="bg-[#18181b] border-[#ef4444]/30" data-testid="danger-zone-card">
            <CardHeader>
              <CardTitle className="text-xl font-outfit text-[#ef4444]">Danger Zone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[#f4f4f5] font-medium">Delete Account</div>
                  <div className="text-sm text-[#a1a1aa]">Permanently delete your account and all data</div>
                </div>
                <Button variant="destructive" className="bg-[#ef4444] hover:bg-[#dc2626]" data-testid="delete-account-button">
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
