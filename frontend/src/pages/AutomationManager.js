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
        </div>

        <div className="p-8">
          {tasks.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="text-center py-16">
                <Zap size={48} className="mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-outfit text-foreground mb-2">No Automation Tasks Yet</h3>
                <p className="text-muted-foreground mb-6">Create your first advanced automation to get started</p>
                <Button onClick={() => setShowWizard(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="create-first-automation-button">
                  <Sparkles size={18} className="mr-2" />
                  Create Advanced Automation
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tasks.map((task, index) => {
                const account = accounts.find(a => a.id === task.account_id);
                return (
                  <Card key={task.id} className={`bg-card border-border ${task.is_active ? 'glow-border' : ''}`} data-testid={`automation-task-${index}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg font-outfit text-foreground mb-1">
                            {task.task_type.charAt(0).toUpperCase() + task.task_type.slice(1)} Automation
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">{account?.account_name}</p>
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
                          <span className="text-muted-foreground">Platform:</span>
                          <span className="text-foreground font-medium">{task.platform}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Frequency:</span>
                          <span className="text-foreground font-medium">{task.run_frequency}</span>
                        </div>
                        {task.target_criteria?.keywords && task.target_criteria.keywords.length > 0 && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Keywords:</span>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {task.target_criteria.keywords.map((keyword, i) => (
                                <span key={i} className="px-2 py-1 bg-secondary text-foreground rounded text-xs">
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-2">
                          <div className={`w-2 h-2 rounded-full ${task.is_active ? 'bg-green-500' : 'bg-muted-foreground'}`}></div>
                          <span className="text-xs text-muted-foreground">
                            {task.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <Button
                          onClick={() => deleteTask(task.id)}
                          variant="ghost"
                          size="sm"
                          className="w-full text-destructive hover:text-destructive hover:bg-secondary mt-2"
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
