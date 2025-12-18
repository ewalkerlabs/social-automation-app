import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { AlertTriangle } from 'lucide-react';

const Step9DM = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
        <div className="text-sm text-destructive">
          <strong>High Risk:</strong> Auto-DM can lead to account restrictions. Use very conservative limits.
        </div>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">DM Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Daily DM Limit</Label>
              <Input
                type="number"
                value={data.dailyDmLimit}
                onChange={(e) => onChange({ ...data, dailyDmLimit: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Messages Per Run</Label>
              <Input
                type="number"
                value={data.messagesPerRun}
                onChange={(e) => onChange({ ...data, messagesPerRun: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
          </div>

          <div>
            <Label className="text-foreground mb-2 block">Messages (one per line)</Label>
            <Textarea
              placeholder="Hi! Thanks for following!\nHey, love your content!"
              value={data.messages.join('\n')}
              onChange={(e) => onChange({ ...data, messages: e.target.value.split('\n').filter(m => m.trim()) })}
              className="bg-input border-border text-foreground min-h-[120px]"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step9DM;