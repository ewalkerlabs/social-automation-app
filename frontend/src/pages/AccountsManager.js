import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Users, Trash2, Plus } from 'lucide-react';

const AccountsManager = ({ onLogout, API }) => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    platform: 'twitter',
    account_name: '',
    account_username: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/accounts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAccounts(response.data);
    } catch (error) {
      toast.error('Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.account_name || !formData.account_username) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/accounts`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Account added successfully!');
      setDialogOpen(false);
      setFormData({ platform: 'twitter', account_name: '', account_username: '' });
      fetchAccounts();
    } catch (error) {
      toast.error('Failed to add account');
    }
  };

  const handleDelete = async (accountId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/accounts/${accountId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Account removed');
      fetchAccounts();
    } catch (error) {
      toast.error('Failed to remove account');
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

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-outfit font-bold text-[#f4f4f5]" data-testid="accounts-title">Accounts Manager</h2>
            <p className="text-[#a1a1aa] mt-1 font-manrope">Manage your connected social media accounts</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="add-account-button">
                <Plus size={18} className="mr-2" />
                Add Account
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#18181b] border-[#27272a] text-[#f4f4f5] max-w-md">
              <DialogHeader>
                <DialogTitle className="text-2xl font-outfit">Add Social Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Platform</Label>
                  <Select value={formData.platform} onValueChange={(val) => setFormData({...formData, platform: val})}>
                    <SelectTrigger className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]" data-testid="platform-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#18181b] border-[#27272a]">
                      <SelectItem value="twitter" className="text-[#f4f4f5]">Twitter / X</SelectItem>
                      <SelectItem value="instagram" className="text-[#f4f4f5]">Instagram</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Account Name</Label>
                  <Input
                    value={formData.account_name}
                    onChange={(e) => setFormData({...formData, account_name: e.target.value})}
                    placeholder="My Brand Account"
                    className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                    data-testid="account-name-input"
                  />
                </div>

                <div>
                  <Label className="text-[#f4f4f5] mb-2 block">Username</Label>
                  <Input
                    value={formData.account_username}
                    onChange={(e) => setFormData({...formData, account_username: e.target.value})}
                    placeholder="mybrand"
                    className="bg-[#27272a] border-[#3f3f46] text-[#f4f4f5]"
                    data-testid="username-input"
                  />
                </div>

                <Button onClick={handleCreate} className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="create-account-button">
                  Add Account
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="p-8">
          {accounts.length === 0 ? (
            <Card className="bg-[#18181b] border-[#27272a]">
              <CardContent className="text-center py-16">
                <Users size={48} className="mx-auto text-[#52525b] mb-4" />
                <h3 className="text-xl font-outfit text-[#f4f4f5] mb-2">No Accounts Connected</h3>
                <p className="text-[#a1a1aa] mb-6">Add your first social media account to get started</p>
                <Button onClick={() => setDialogOpen(true)} className="bg-[#8b5cf6] hover:bg-[#7c3aed]" data-testid="add-first-account-button">
                  Add Account
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accounts.map((account, index) => (
                <Card key={account.id} className="bg-[#18181b] border-[#27272a] hover:border-[#3f3f46] transition-all duration-200" data-testid={`account-card-${index}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#8b5cf6] flex items-center justify-center text-white font-outfit font-bold text-lg">
                          {account.account_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <CardTitle className="text-lg font-outfit text-[#f4f4f5]">
                            {account.account_name}
                          </CardTitle>
                          <p className="text-sm text-[#a1a1aa]">@{account.account_username}</p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between py-2 border-t border-[#27272a]">
                        <span className="text-sm text-[#a1a1aa]">Platform</span>
                        <span className="text-sm font-medium text-[#f4f4f5] capitalize">{account.platform}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-t border-[#27272a]">
                        <span className="text-sm text-[#a1a1aa]">Followers</span>
                        <span className="text-sm font-medium text-[#f4f4f5]">{account.followers_count.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-t border-[#27272a]">
                        <span className="text-sm text-[#a1a1aa]">Following</span>
                        <span className="text-sm font-medium text-[#f4f4f5]">{account.following_count.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-t border-[#27272a]">
                        <span className="text-sm text-[#a1a1aa]">Posts</span>
                        <span className="text-sm font-medium text-[#f4f4f5]">{account.posts_count.toLocaleString()}</span>
                      </div>
                      <Button
                        onClick={() => handleDelete(account.id)}
                        variant="ghost"
                        size="sm"
                        className="w-full text-[#ef4444] hover:text-[#ef4444] hover:bg-[#27272a] mt-2"
                        data-testid={`delete-account-${index}`}
                      >
                        <Trash2 size={16} className="mr-2" />
                        Remove Account
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AccountsManager;
