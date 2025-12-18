import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { AlertTriangle } from 'lucide-react';

const Step7Comment = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
        <div className="text-sm text-destructive">
          <strong>High Risk:</strong> Auto-commenting can trigger platform restrictions. Use conservative limits and avoid spam-like behavior.
        </div>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Comment Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Daily Comment Limit</Label>
              <Input
                type="number"
                value={data.dailyCommentLimit}
                onChange={(e) => onChange({ ...data, dailyCommentLimit: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Delay (seconds)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={data.delayMinSeconds}
                  onChange={(e) => onChange({ ...data, delayMinSeconds: parseInt(e.target.value) || 0 })}
                  placeholder="Min"
                  className="bg-input border-border text-foreground"
                />
                <Input
                  type="number"
                  value={data.delayMaxSeconds}
                  onChange={(e) => onChange({ ...data, delayMaxSeconds: parseInt(e.target.value) || 0 })}
                  placeholder="Max"
                  className="bg-input border-border text-foreground"
                />
              </div>
            </div>
          </div>

          <div>
            <Label className="text-foreground mb-2 block">Comments (one per line)</Label>
            <Textarea
              placeholder="Great post!\nLove this content!\nAmazing work!"
              value={data.comments.join('\n')}
              onChange={(e) => onChange({ ...data, comments: e.target.value.split('\n').filter(c => c.trim()) })}
              className="bg-input border-border text-foreground min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Tip: Use dynamic tags like &lt;@owner&gt; to personalize comments
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step7Comment;