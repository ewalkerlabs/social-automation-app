import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Users, Activity, Calendar, Zap } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { getAuthHeaders } from '../utils/storage';

const Dashboard = ({ onLogout, API }) => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [analyticsRes, accountsRes, activitiesRes] = await Promise.all([
        axios.get(`${API}/analytics/overview`, { headers }),
        axios.get(`${API}/accounts`, { headers }),
        axios.get(`${API}/activity?limit=10`, { headers }),
      ]);

      setAnalytics(analyticsRes.data);
      setAccounts(accountsRes.data);
      setActivities(activitiesRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex items-center justify-center h-full">
          <div className="text-[#8b5cf6] text-xl font-outfit">Loading dashboard...</div>
        </div>
      </Layout>
    );
  }

  const stats = [
    { title: 'Total Accounts', value: analytics?.total_accounts || 0, icon: Users, color: '#8b5cf6' },
    { title: 'Active Automations', value: analytics?.active_automations || 0, icon: Zap, color: '#d946ef' },
    { title: 'Scheduled Posts', value: analytics?.scheduled_posts || 0, icon: Calendar, color: '#06b6d4' },
    { title: 'Total Followers', value: analytics?.total_followers || 0, icon: Activity, color: '#10b981' },
  ];

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <h2 className="text-3xl font-outfit font-bold text-[#f4f4f5]" data-testid="dashboard-title">Dashboard</h2>
          <p className="text-[#a1a1aa] mt-1 font-manrope">Welcome to your automation control center</p>
        </div>

        <div className="p-8 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6" data-testid="stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="bg-[#18181b] border-[#27272a] hover:border-[#3f3f46] transition-all duration-200" data-testid={`stat-card-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: `${stat.color}20` }}>
                        <Icon size={24} style={{ color: stat.color }} strokeWidth={1.5} />
                      </div>
                    </div>
                    <div className="text-3xl font-outfit font-bold text-[#f4f4f5] mb-1">{stat.value}</div>
                    <div className="text-sm text-[#a1a1aa] font-manrope">{stat.title}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions + Recent Activity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <Card className="md:col-span-1 bg-[#18181b] border-[#27272a]" data-testid="quick-actions-card">
              <CardHeader>
                <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={() => navigate('/content')}
                  className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white justify-start transition-all duration-200 hover:-translate-y-0.5"
                  data-testid="create-post-button"
                >
                  Create Post
                </Button>
                <Button
                  onClick={() => navigate('/automation')}
                  className="w-full bg-transparent border border-[#27272a] text-[#f4f4f5] hover:bg-[#27272a] justify-start transition-all duration-200"
                  data-testid="setup-automation-button"
                >
                  Setup Automation
                </Button>
                <Button
                  onClick={() => navigate('/accounts')}
                  className="w-full bg-transparent border border-[#27272a] text-[#f4f4f5] hover:bg-[#27272a] justify-start transition-all duration-200"
                  data-testid="add-account-button"
                >
                  Add Account
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="md:col-span-2 bg-[#18181b] border-[#27272a]" data-testid="recent-activity-card">
              <CardHeader>
                <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <div className="text-center py-12 text-[#52525b]">
                    No activity yet. Start automating!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities.slice(0, 5).map((activity, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-[#27272a]/30 border border-[#27272a]" data-testid={`activity-item-${index}`}>
                        <div className="w-2 h-2 rounded-full bg-[#10b981] mt-2"></div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-[#f4f4f5] font-manrope">
                            {activity.action_type} on {activity.platform}
                          </div>
                          <div className="text-xs text-[#a1a1aa] mt-1">
                            {activity.target} • {new Date(activity.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Connected Accounts */}
          <Card className="bg-[#18181b] border-[#27272a]" data-testid="connected-accounts-card">
            <CardHeader>
              <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Connected Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              {accounts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-[#52525b] mb-4">No accounts connected yet</p>
                  <Button onClick={() => navigate('/accounts')} className="bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="connect-account-button">
                    Connect Your First Account
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {accounts.map((account, index) => (
                    <div key={account.id} className="p-4 rounded-lg border border-[#27272a] bg-[#27272a]/30 hover:border-[#3f3f46] transition-all duration-200" data-testid={`account-item-${index}`}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-[#8b5cf6] flex items-center justify-center text-white font-outfit font-bold">
                          {account.account_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-[#f4f4f5] font-manrope">{account.account_name}</div>
                          <div className="text-xs text-[#a1a1aa]">@{account.account_username}</div>
                        </div>
                      </div>
                      <div className="flex gap-4 text-xs text-[#a1a1aa]">
                        <span>{account.followers_count} followers</span>
                        <span>{account.posts_count} posts</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
