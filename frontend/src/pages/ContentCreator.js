import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Sparkles, Send } from 'lucide-react';

const ContentCreator = ({ onLogout, API }) => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [content, setContent] = useState('');
  const [aiPrompt, setAIPrompt] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAccounts(response.data);
      if (response.data.length > 0) {
        setSelectedAccount(response.data[0].id);
      }
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const generateContent = async () => {
    if (!aiPrompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    if (!selectedAccount) {
      toast.error('Please select an account first');
      return;
    }

    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const account = accounts.find(a => a.id === selectedAccount);
      const response = await axios.post(
        `${API}/ai/generate-content`,
        {
          prompt: aiPrompt,
          platform: account.platform,
          max_length: account.platform === 'twitter' ? 280 : 2200
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setContent(response.data.content);
      toast.success('Content generated successfully!');
    } catch (error) {
      toast.error('Failed to generate content');
    } finally {
      setGenerating(false);
    }
  };

  const handlePost = async () => {
    if (!content.trim() || !selectedAccount) {
      toast.error('Please enter content and select an account');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const account = accounts.find(a => a.id === selectedAccount);
      
      let scheduledFor = null;
      if (isScheduled && scheduledDate && scheduledTime) {
        scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
      }

      await axios.post(
        `${API}/posts`,
        {
          account_id: selectedAccount,
          platform: account.platform,
          content,
          media_urls: [],
          is_scheduled: isScheduled && !!scheduledFor,
          scheduled_for: scheduledFor
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(isScheduled ? 'Post scheduled successfully!' : 'Post created successfully!');
      setContent('');
      setAIPrompt('');
      setScheduledDate('');
      setScheduledTime('');
    } catch (error) {
      toast.error('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const selectedAccountData = accounts.find(a => a.id === selectedAccount);

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <h2 className="text-3xl font-outfit font-bold text-[#f4f4f5]" data-testid="content-creator-title">Content Creator</h2>
          <p className="text-[#a1a1aa] mt-1 font-manrope">Create and schedule posts with AI assistance</p>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* AI Assistant */}
              <Card className="bg-[#18181b] border-[#27272a] glow-border" data-testid="ai-assistant-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-[#f4f4f5] flex items-center gap-2">
                    <Sparkles size={24} className="text-[#8b5cf6]" />
                    AI Content Generator
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="ai-prompt" className="text-[#f4f4f5] mb-2 block">What would you like to post about?</Label>
                    <Textarea
                      id="ai-prompt"
                      value={aiPrompt}
                      onChange={(e) => setAIPrompt(e.target.value)}
                      placeholder="E.g., Write a motivational post about productivity..."
                      className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5] min-h-[100px]"
                      data-testid="ai-prompt-input"
                    />
                  </div>
                  <Button
                    onClick={generateContent}
                    disabled={generating || !selectedAccount}
                    className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white transition-all duration-200 hover:-translate-y-0.5"
                    data-testid="generate-button"
                  >
                    <Sparkles size={18} className="mr-2" />
                    {generating ? 'Generating...' : 'Generate with AI'}
                  </Button>
                </CardContent>
              </Card>

              {/* Post Content */}
              <Card className="bg-[#18181b] border-[#27272a]" data-testid="post-content-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Post Content</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="What's on your mind?"
                      className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5] min-h-[200px]"
                      data-testid="content-input"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-[#a1a1aa]">
                        {content.length} / {selectedAccountData?.platform === 'twitter' ? '280' : '2200'} characters
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Settings Sidebar */}
            <div className="space-y-6">
              <Card className="bg-[#18181b] border-[#27272a]" data-testid="settings-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-[#f4f4f5]">Post Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="account" className="text-[#f4f4f5] mb-2 block">Account</Label>
                    <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                      <SelectTrigger className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]" data-testid="account-select">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#18181b] border-[#27272a]">
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id} className="text-[#f4f4f5]">
                            {account.account_name} ({account.platform})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="schedule"
                        checked={isScheduled}
                        onChange={(e) => setIsScheduled(e.target.checked)}
                        className="w-4 h-4 accent-[#8b5cf6]"
                        data-testid="schedule-checkbox"
                      />
                      <Label htmlFor="schedule" className="text-[#f4f4f5] cursor-pointer">Schedule for later</Label>
                    </div>

                    {isScheduled && (
                      <div className="space-y-3 pl-7">
                        <div>
                          <Label htmlFor="date" className="text-[#a1a1aa] text-sm mb-1 block">Date</Label>
                          <Input
                            id="date"
                            type="date"
                            value={scheduledDate}
                            onChange={(e) => setScheduledDate(e.target.value)}
                            className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                            data-testid="date-input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="time" className="text-[#a1a1aa] text-sm mb-1 block">Time</Label>
                          <Input
                            id="time"
                            type="time"
                            value={scheduledTime}
                            onChange={(e) => setScheduledTime(e.target.value)}
                            className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                            data-testid="time-input"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handlePost}
                    disabled={loading || !content.trim() || !selectedAccount}
                    className="w-full bg-[#10b981] hover:bg-[#059669] text-white py-6 transition-all duration-200 hover:-translate-y-0.5"
                    data-testid="post-button"
                  >
                    <Send size={18} className="mr-2" />
                    {loading ? 'Posting...' : isScheduled ? 'Schedule Post' : 'Post Now'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ContentCreator;
