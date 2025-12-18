import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';

const Step4Follow = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Follow Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Daily Follow Limit</Label>
              <Input
                type="number"
                value={data.dailyFollowLimit}
                onChange={(e) => onChange({ ...data, dailyFollowLimit: parseInt(e.target.value) || 0 })}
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
        </CardContent>
      </Card>
    </div>
  );
};

export default Step4Follow;