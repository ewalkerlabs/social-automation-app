import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  TrendingUp, TrendingDown, Users, Heart, MessageSquare, Eye, Share2, 
  BarChart3, Activity, Clock, MapPin, Hash, Zap, Download, FileText,
  Calendar, Info, ArrowUp, ArrowDown
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { getAuthHeaders } from '../utils/storage';

const AdvancedAnalytics = ({ onLogout, API }) => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchData();
  }, [timeRange, selectedAccount]);

  const fetchData = async () => {
    try {
      const headers = getAuthHeaders();
      const [accountsRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/accounts`, { headers }),
        axios.get(`${API}/analytics/overview`, { headers }),
      ]);
      setAccounts(accountsRes.data);
      
      // Generate comprehensive mock analytics data
      setAnalytics(generateMockAnalytics());
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalytics = () => {
    // Generate realistic mock data for demonstration
    return {
      overview: {
        followers: { current: 15482, change: 8.5, previous: 14271 },
        growth7d: { current: 342, change: 12.3, previous: 305 },
        growth30d: { current: 1211, change: 8.5, previous: 1117 },
        posts: { current: 237, change: 4.8, previous: 226 },
        engagements: { current: 45621, change: 15.2, previous: 39598 },
        engagementRate: { current: 4.2, change: 0.8, previous: 3.4 },
        activeAutomations: { current: 5, change: 0, previous: 5 }
      },
      followerGrowth: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        followers: 14271 + Math.floor(Math.random() * 50) * (i + 1),
        gained: Math.floor(Math.random() * 80) + 20,
        lost: Math.floor(Math.random() * 30) + 5
      })),
      demographics: {
        gender: [
          { name: 'Female', value: 58, color: '#d946ef' },
          { name: 'Male', value: 39, color: '#8b5cf6' },
          { name: 'Other', value: 3, color: '#06b6d4' }
        ],
        ageRanges: [
          { range: '13-17', value: 8 },
          { range: '18-24', value: 32 },
          { range: '25-34', value: 38 },
          { range: '35-44', value: 15 },
          { range: '45-54', value: 5 },
          { range: '55+', value: 2 }
        ],
        topLocations: [
          { country: 'United States', percentage: 35 },
          { country: 'United Kingdom', percentage: 18 },
          { country: 'Canada', percentage: 12 },
          { country: 'Australia', percentage: 9 },
          { country: 'Germany', percentage: 7 }
        ]
      },
      bestTimes: {
        days: [
          { day: 'Mon', engagement: 3.2 },
          { day: 'Tue', engagement: 3.5 },
          { day: 'Wed', engagement: 4.1 },
          { day: 'Thu', engagement: 4.8 },
          { day: 'Fri', engagement: 3.9 },
          { day: 'Sat', engagement: 2.8 },
          { day: 'Sun', engagement: 2.5 }
        ],
        hours: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          engagement: Math.random() * 5
        }))
      },
      reach: {
        data: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          reach: Math.floor(Math.random() * 5000) + 8000,
          impressions: Math.floor(Math.random() * 8000) + 12000
        })),
        profileVisits: 3421,
        websiteClicks: 892,
        contactClicks: 156
      },
      engagement: {
        trend: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          likes: Math.floor(Math.random() * 800) + 400,
          comments: Math.floor(Math.random() * 150) + 50,
          saves: Math.floor(Math.random() * 200) + 100,
          shares: Math.floor(Math.random() * 80) + 20
        })),
        byType: [
          { type: 'Posts', engagementRate: 4.5 },
          { type: 'Reels', engagementRate: 6.8 },
          { type: 'Stories', engagementRate: 3.2 }
        ]
      },
      topContent: [
        { id: 1, type: 'Reel', caption: 'Amazing day at the beach!', likes: 2341, comments: 156, saves: 421, shares: 89, reach: 15234, engagementRate: 6.8, date: '2 days ago' },
        { id: 2, type: 'Post', caption: 'New product launch announcement', likes: 1892, comments: 234, saves: 312, shares: 67, reach: 12456, engagementRate: 5.4, date: '5 days ago' },
        { id: 3, type: 'Reel', caption: 'Quick tutorial on...', likes: 1756, comments: 98, saves: 389, shares: 102, reach: 13789, engagementRate: 5.9, date: '1 week ago' },
        { id: 4, type: 'Post', caption: 'Weekend vibes', likes: 1523, comments: 76, saves: 234, shares: 45, reach: 10234, engagementRate: 4.9, date: '1 week ago' },
        { id: 5, type: 'Story', caption: 'Behind the scenes', likes: 892, comments: 23, saves: 0, shares: 34, reach: 8234, engagementRate: 3.8, date: '2 weeks ago' }
      ],
      hashtags: [
        { tag: '#marketing', posts: 45, avgEngagement: 5.6, reach: 23456 },
        { tag: '#business', posts: 38, avgEngagement: 4.8, reach: 19234 },
        { tag: '#entrepreneur', posts: 32, avgEngagement: 6.2, reach: 25789 },
        { tag: '#socialmedia', posts: 28, avgEngagement: 4.2, reach: 17890 },
        { tag: '#inspiration', posts: 25, avgEngagement: 5.1, reach: 20123 }
      ],
      automationImpact: {
        beforeAfter: [
          { metric: 'Avg Daily Followers', before: 15, after: 42, improvement: 180 },
          { metric: 'Engagement Rate', before: 2.8, after: 4.2, improvement: 50 },
          { metric: 'Daily Reach', before: 3200, after: 8900, improvement: 178 },
          { metric: 'Post Interactions', before: 280, after: 650, improvement: 132 }
        ],
        byType: [
          { type: 'Auto Like', followers: 342, engagement: 1234, efficiency: 8.5 },
          { type: 'Auto Follow', followers: 589, engagement: 892, efficiency: 9.2 },
          { type: 'Auto Comment', followers: 123, engagement: 2341, efficiency: 7.8 },
          { type: 'Auto Post', followers: 234, engagement: 3456, efficiency: 9.6 }
        ]
      }
    };
  };

  if (loading) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex items-center justify-center h-full">
          <div className="text-primary text-xl font-outfit">Loading analytics...</div>
        </div>
      </Layout>
    );
  }

  const MetricCard = ({ title, value, change, previousValue, icon: Icon, tooltip }) => {
    const isPositive = change >= 0;
    return (
      <Card className="bg-card border-border hover:border-primary/50 transition-all duration-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              {title}
              {tooltip && (
                <Info size={14} className="text-muted-foreground cursor-help" title={tooltip} />
              )}
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10`}>
              <Icon size={20} className="text-primary" />
            </div>
          </div>
          <div className="text-3xl font-outfit font-bold text-foreground mb-2">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {isPositive ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              {Math.abs(change).toFixed(1)}%
            </div>
            <span className="text-xs text-muted-foreground">vs previous period</span>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-outfit font-bold text-foreground flex items-center gap-3">
                <BarChart3 size={32} className="text-primary" />
                Advanced Analytics
              </h2>
              <p className="text-muted-foreground mt-1 font-manrope">
                Comprehensive Instagram performance insights and automation ROI tracking
              </p>
            </div>
            <div className="flex gap-3">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="bg-card border-border text-foreground w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="7d" className="text-foreground">Last 7 days</SelectItem>
                  <SelectItem value="30d" className="text-foreground">Last 30 days</SelectItem>
                  <SelectItem value="90d" className="text-foreground">Last 90 days</SelectItem>
                  <SelectItem value="1y" className="text-foreground">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
                <Download size={18} className="mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Overview Cards */}
          <div>
            <h3 className="text-xl font-outfit font-bold text-foreground mb-4">Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Total Followers"
                value={analytics.overview.followers.current}
                change={analytics.overview.followers.change}
                icon={Users}
                tooltip="Total number of accounts following you"
              />
              <MetricCard
                title="Follower Growth (30d)"
                value={analytics.overview.growth30d.current}
                change={analytics.overview.growth30d.change}
                icon={TrendingUp}
                tooltip="Net new followers in the last 30 days"
              />
              <MetricCard
                title="Total Engagements"
                value={analytics.overview.engagements.current}
                change={analytics.overview.engagements.change}
                icon={Heart}
                tooltip="Sum of all likes, comments, saves, and shares"
              />
              <MetricCard
                title="Engagement Rate"
                value={`${analytics.overview.engagementRate.current}%`}
                change={analytics.overview.engagementRate.change}
                icon={Activity}
                tooltip="Percentage of followers who engage with your content"
              />
            </div>
          </div>

          {/* Main Analytics Tabs */}
          <Tabs defaultValue="growth" className="space-y-6">
            <TabsList className="bg-card border border-border p-1">
              <TabsTrigger value="growth" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Growth & Audience
              </TabsTrigger>
              <TabsTrigger value="reach" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Reach & Visibility
              </TabsTrigger>
              <TabsTrigger value="engagement" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Engagement
              </TabsTrigger>
              <TabsTrigger value="content" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Content Performance
              </TabsTrigger>
              <TabsTrigger value="hashtags" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Hashtags
              </TabsTrigger>
              <TabsTrigger value="automation" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Automation Impact
              </TabsTrigger>
            </TabsList>

            {/* Growth & Audience Tab */}
            <TabsContent value="growth" className="space-y-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-foreground">Follower Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analytics.followerGrowth}>
                      <defs>
                        <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                      <Area type="monotone" dataKey="followers" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorFollowers)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-xl font-outfit text-foreground">Audience Demographics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-3">Gender Split</p>
                        <ResponsiveContainer width="100%" height={200}>
                          <PieChart>
                            <Pie
                              data={analytics.demographics.gender}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={(entry) => `${entry.name}: ${entry.value}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {analytics.demographics.gender.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <RechartsTooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-xl font-outfit text-foreground">Age Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={analytics.demographics.ageRanges}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                        <Bar dataKey="value" fill="#8b5cf6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-foreground">Best Times to Post</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={analytics.bestTimes.days}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                      <Bar dataKey="engagement" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Additional tabs will be added in next part... */}
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};

export default AdvancedAnalytics;
