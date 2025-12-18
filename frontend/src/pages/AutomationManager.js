import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Zap, Trash2, Plus, Sparkles } from 'lucide-react';
import { Switch } from '../components/ui/switch';
import AutomationWizard from '../components/AutomationWizard';

const AutomationManager = ({ onLogout, API }) => {
  const [tasks, setTasks] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [formData, setFormData] = useState({
    account_id: '',
    platform: '',
    task_type: '',
    keywords: '',
    run_frequency: 'daily'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [tasksRes, accountsRes] = await Promise.all([
        axios.get(`${API}/automation/tasks`, { headers }),
        axios.get(`${API}/accounts`, { headers }),
      ]);
      setTasks(tasksRes.data);
      setAccounts(accountsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAutomation = async (wizardData) => {
    try {
      const token = localStorage.getItem('token');
      // For now, create a basic task - full implementation would save advanced config
      const firstAccount = accounts.find(a => wizardData.selectedAccounts.includes(a.id));
      
      if (!firstAccount) {
        toast.error('Please select at least one account');
        return;
      }

      await axios.post(
        `${API}/automation/tasks`,
        {
          account_id: wizardData.selectedAccounts[0],
          platform: firstAccount.platform,
          task_type: Object.keys(wizardData.automationTypes).find(k => wizardData.automationTypes[k]),
          target_criteria: { advanced: true },
          run_frequency: wizardData.runFrequency
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Advanced automation created!');
      setShowWizard(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to create automation');
    }
  };

  const toggleTask = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API}/automation/tasks/${taskId}/toggle`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
      toast.success('Task updated');
    } catch (error) {
      toast.error('Failed to toggle task');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/automation/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Task deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  if (loading) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex items-center justify-center h-full">
          <div className="text-[#8b5cf6] text-xl font-outfit">Loading...</div>
        </div>
      </Layout>
    );
  }

  if (showWizard) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex-1 overflow-auto">
          <div className="glass-header sticky top-0 z-10 px-8 py-6">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles size={28} className="text-primary" />
              <h2 className="text-3xl font-outfit font-bold text-foreground" data-testid="wizard-title">Advanced Automation Builder</h2>
            </div>
            <p className="text-muted-foreground font-manrope">Configure powerful, multi-step automation workflows</p>
          </div>
          <div className="p-8">
            <AutomationWizard 
              accounts={accounts}
              onSave={handleSaveAutomation}
              onCancel={() => setShowWizard(false)}
            />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-outfit font-bold text-foreground" data-testid="automation-title">Automation Manager</h2>
            <p className="text-muted-foreground mt-1 font-manrope">Set up and manage your automation tasks</p>
          </div>
          <Button 
            onClick={() => setShowWizard(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground" 
            data-testid="create-automation-button"
          >
            <Plus size={18} className="mr-2" />
            New Advanced Automation
          </Button>
            <DialogContent className="bg-[#18181b] border-[#27272a] text-[#f4f4f5] max-w-md">
              <DialogHeader>
                <DialogTitle className="text-2xl font-outfit">Create Automation Task</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Account</Label>
                  <Select value={formData.account_id} onValueChange={(val) => setFormData({...formData, account_id: val})}>
                    <SelectTrigger className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]" data-testid="automation-account-select">
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#18181b] border-[#27272a]">
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id} className="text-[#f4f4f5]">
                          {account.account_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Task Type</Label>
                  <Select value={formData.task_type} onValueChange={(val) => setFormData({...formData, task_type: val})}>
                    <SelectTrigger className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]" data-testid="task-type-select">
                      <SelectValue placeholder="Select task type" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#18181b] border-[#27272a]">
                      <SelectItem value="follow" className="text-[#f4f4f5]">Auto Follow</SelectItem>
                      <SelectItem value="unfollow" className="text-[#f4f4f5]">Auto Unfollow</SelectItem>
                      <SelectItem value="like" className="text-[#f4f4f5]">Auto Like</SelectItem>
                      <SelectItem value="comment" className="text-[#f4f4f5]">Auto Comment</SelectItem>
                      <SelectItem value="retweet" className="text-[#f4f4f5]">Auto Retweet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Keywords/Hashtags (comma-separated)</Label>
                  <Input
                    value={formData.keywords}
                    onChange={(e) => setFormData({...formData, keywords: e.target.value})}
                    placeholder="productivity, AI, tech"
                    className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                    data-testid="keywords-input"
                  />
                </div>

                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Run Frequency</Label>
                  <Select value={formData.run_frequency} onValueChange={(val) => setFormData({...formData, run_frequency: val})}>
                    <SelectTrigger className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]" data-testid="frequency-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#18181b] border-[#27272a]">
                      <SelectItem value="hourly" className="text-[#f4f4f5]">Hourly</SelectItem>
                      <SelectItem value="daily" className="text-[#f4f4f5]">Daily</SelectItem>
                      <SelectItem value="weekly" className="text-[#f4f4f5]">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={handleCreate} className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="create-task-button">
                  Create Task
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="p-8">
          {tasks.length === 0 ? (
            <Card className="bg-[#18181b] border-[#27272a]">
              <CardContent className="text-center py-16">
                <Zap size={48} className="mx-auto text-[#52525b] mb-4" />
                <h3 className="text-xl font-outfit text-[#f4f4f5] mb-2">No Automation Tasks Yet</h3>
                <p className="text-[#a1a1aa] mb-6">Create your first automation task to get started</p>
                <Button onClick={() => setDialogOpen(true)} className="bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="create-first-automation-button">
                  Create Automation
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tasks.map((task, index) => {
                const account = accounts.find(a => a.id === task.account_id);
                return (
                  <Card key={task.id} className={`bg-[#18181b] border-[#27272a] ${task.is_active ? 'glow-border' : ''}`} data-testid={`automation-task-${index}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg font-outfit text-[#f4f4f5] mb-1">
                            {task.task_type.charAt(0).toUpperCase() + task.task_type.slice(1)} Automation
                          </CardTitle>
                          <p className="text-sm text-[#a1a1aa]">{account?.account_name}</p>
                        </div>
                        <Switch
                          checked={task.is_active}
                          onCheckedChange={() => toggleTask(task.id)}
                          data-testid={`toggle-task-${index}`}
                        />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-[#a1a1aa]">Platform:</span>
                          <span className="text-[#f4f4f5] font-medium">{task.platform}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-[#a1a1aa]">Frequency:</span>
                          <span className="text-[#f4f4f5] font-medium">{task.run_frequency}</span>
                        </div>
                        {task.target_criteria?.keywords && task.target_criteria.keywords.length > 0 && (
                          <div className="text-sm">
                            <span className="text-[#a1a1aa]">Keywords:</span>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {task.target_criteria.keywords.map((keyword, i) => (
                                <span key={i} className="px-2 py-1 bg-[#27272a] text-[#f4f4f5] rounded text-xs">
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-2">
                          <div className={`w-2 h-2 rounded-full ${task.is_active ? 'bg-[#10b981]' : 'bg-[#52525b]'}`}></div>
                          <span className="text-xs text-[#a1a1aa]">
                            {task.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <Button
                          onClick={() => deleteTask(task.id)}
                          variant="ghost"
                          size="sm"
                          className="w-full text-[#ef4444] hover:text-[#ef4444] hover:bg-[#27272a] mt-2"
                          data-testid={`delete-task-${index}`}
                        >
                          <Trash2 size={16} className="mr-2" />
                          Delete Task
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AutomationManager;
