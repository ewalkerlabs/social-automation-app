import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Clock, Settings } from 'lucide-react';

const Step2GlobalSettings = ({ data, accounts, onChange }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground flex items-center gap-2">
            <Settings size={20} className="text-primary" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="taskName" className="text-foreground mb-2 block">
              Automation Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="taskName"
              value={data.taskName}
              onChange={(e) => onChange('taskName', e.target.value)}
              placeholder="e.g., Daily Follow & Like Campaign"
              className="bg-input border-border text-foreground"
              data-testid="task-name-input"
            />
          </div>

          <div>
            <Label className="text-foreground mb-2 block">
              Select Account(s) <span className="text-destructive">*</span>
            </Label>
            <div className="space-y-2 max-h-48 overflow-y-auto border border-border rounded-lg p-3">
              {accounts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No accounts available. Please add an account first.
                </p>
              ) : (
                accounts.map((account) => (
                  <label
                    key={account.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary cursor-pointer transition-colors"
                    data-testid={`account-checkbox-${account.id}`}
                  >
                    <input
                      type="checkbox"
                      checked={data.selectedAccounts.includes(account.id)}
                      onChange={(e) => {
                        const newAccounts = e.target.checked
                          ? [...data.selectedAccounts, account.id]
                          : data.selectedAccounts.filter(id => id !== account.id);
                        onChange('selectedAccounts', newAccounts);
                      }}
                      className="w-4 h-4 accent-primary"
                    />
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-outfit font-bold">
                        {account.account_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{account.account_name}</div>
                        <div className="text-sm text-muted-foreground">@{account.account_username} • {account.platform}</div>
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <Label className="text-foreground mb-2 block">Run Frequency</Label>
            <Select value={data.runFrequency} onValueChange={(val) => onChange('runFrequency', val)}>
              <SelectTrigger className="bg-input border-border text-foreground" data-testid="run-frequency-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="hourly" className="text-foreground">Hourly</SelectItem>
                <SelectItem value="daily" className="text-foreground">Daily</SelectItem>
                <SelectItem value="custom" className="text-foreground">Custom Interval</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground flex items-center gap-2">
            <Clock size={20} className="text-primary" />
            Automation Window
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground mb-4">
            Define the time window when automation should run. This helps avoid suspicious activity patterns.
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="windowStart" className="text-foreground mb-2 block">Start Time</Label>
              <Input
                id="windowStart"
                type="time"
                value={data.automationWindowStart}
                onChange={(e) => onChange('automationWindowStart', e.target.value)}
                className="bg-input border-border text-foreground"
                data-testid="window-start-input"
              />
            </div>
            <div>
              <Label htmlFor="windowEnd" className="text-foreground mb-2 block">End Time</Label>
              <Input
                id="windowEnd"
                type="time"
                value={data.automationWindowEnd}
                onChange={(e) => onChange('automationWindowEnd', e.target.value)}
                className="bg-input border-border text-foreground"
                data-testid="window-end-input"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Safety Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer" data-testid="pause-on-errors-toggle">
            <input
              type="checkbox"
              checked={data.pauseOnErrors}
              onChange={(e) => onChange('pauseOnErrors', e.target.checked)}
              className="w-5 h-5 accent-primary mt-0.5"
            />
            <div>
              <div className="font-medium text-foreground">Pause automation on errors</div>
              <div className="text-sm text-muted-foreground">Automatically stop if platform errors are detected</div>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer" data-testid="manual-approval-toggle">
            <input
              type="checkbox"
              checked={data.requireManualApproval}
              onChange={(e) => onChange('requireManualApproval', e.target.checked)}
              className="w-5 h-5 accent-primary mt-0.5"
            />
            <div>
              <div className="font-medium text-foreground">Require manual approval before posting</div>
              <div className="text-sm text-muted-foreground">Review and approve each action before it's executed (recommended for beginners)</div>
            </div>
          </label>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step2GlobalSettings;