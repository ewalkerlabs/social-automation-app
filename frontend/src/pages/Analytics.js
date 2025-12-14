import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Users, TrendingUp, Activity, Calendar } from 'lucide-react';

const Analytics = ({ onLogout, API }) => {
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [analyticsRes, activitiesRes] = await Promise.all([
        axios.get(`${API}/analytics/overview`, { headers }),
        axios.get(`${API}/activity?limit=20`, { headers }),
      ]);
      setAnalytics(analyticsRes.data);
      setActivities(activitiesRes.data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex items-center justify-center h-full">
          <div className="text-[#8b5cf6] text-xl font-outfit">Loading analytics...</div>
        </div>
      </Layout>
    );
  }

  const stats = [
    { title: 'Total Followers', value: analytics?.total_followers || 0, icon: Users, change: '+12.5%', color: '#10b981' },
    { title: 'Total Following', value: analytics?.total_following || 0, icon: TrendingUp, change: '+8.2%', color: '#06b6d4' },
    { title: 'Total Posts', value: analytics?.total_posts || 0, icon: Activity, change: '+15.3%', color: '#8b5cf6' },
    { title: 'Active Automations', value: analytics?.active_automations || 0, icon: Calendar, change: '+3', color: '#d946ef' },
  ];

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <h2 className="text-3xl font-outfit font-bold text-[#f4f4f5]" data-testid="analytics-title">Analytics</h2>
          <p className="text-[#a1a1aa] mt-1 font-manrope">Track your social media performance</p>
        </div>

        <div className="p-8 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="analytics-stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="bg-[#18181b] border-[#27272a] hover:border-[#3f3f46] transition-all duration-200" data-testid={`analytics-stat-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: `${stat.color}20` }}>
                        <Icon size={24} style={{ color: stat.color }} strokeWidth={1.5} />
                      </div>
                      <span className="text-xs font-medium text-[#10b981] bg-[#10b981]/20 px-2 py-1 rounded">
                        {stat.change}
                      </span>
                    </div>
                    <div className="text-3xl font-outfit font-bold text-[#f4f4f5] mb-1">
                      {stat.value.toLocaleString()}
                    </div>
                    <div className="text-sm text-[#a1a1aa] font-manrope">{stat.title}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Activity Timeline */}
          <Card className="bg-[#18181b] border-[#27272a]" data-testid="activity-timeline-card">
            <CardHeader>
              <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <div className="text-center py-12 text-[#52525b]">
                  No activity recorded yet
                </div>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-[#27272a]/30 border border-[#27272a]" data-testid={`activity-timeline-${index}`}>
                      <div className={`w-2 h-2 rounded-full mt-2 ${activity.success ? 'bg-[#10b981]' : 'bg-[#ef4444]'}`}></div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-sm font-medium text-[#f4f4f5] font-manrope">
                              {activity.action_type} - {activity.platform}
                            </div>
                            <div className="text-xs text-[#a1a1aa] mt-1">
                              Target: {activity.target}
                            </div>
                          </div>
                          <div className="text-xs text-[#a1a1aa]">
                            {new Date(activity.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Platform Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-[#18181b] border-[#27272a]" data-testid="engagement-card">
              <CardHeader>
                <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Engagement Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                    <span className="text-[#a1a1aa]">Engagement Rate</span>
                    <span className="text-[#f4f4f5] font-medium">4.2%</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                    <span className="text-[#a1a1aa]">Average Likes</span>
                    <span className="text-[#f4f4f5] font-medium">342</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                    <span className="text-[#a1a1aa]">Average Comments</span>
                    <span className="text-[#f4f4f5] font-medium">28</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#a1a1aa]">Average Shares</span>
                    <span className="text-[#f4f4f5] font-medium">15</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#18181b] border-[#27272a]" data-testid="growth-card">
              <CardHeader>
                <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Growth Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                    <span className="text-[#a1a1aa]">New Followers (7d)</span>
                    <span className="text-[#10b981] font-medium">+124</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                    <span className="text-[#a1a1aa]">New Posts (7d)</span>
                    <span className="text-[#10b981] font-medium">+18</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-[#27272a]">
                    <span className="text-[#a1a1aa]">Unfollowers (7d)</span>
                    <span className="text-[#ef4444] font-medium">-12</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#a1a1aa]">Net Growth</span>
                    <span className="text-[#10b981] font-medium">+112</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
