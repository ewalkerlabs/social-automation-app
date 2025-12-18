import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';

const Step5Unfollow = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Unfollow Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Unfollow After (days)</Label>
              <Input
                type="number"
                value={data.unfollowAfterDays}
                onChange={(e) => onChange({ ...data, unfollowAfterDays: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Daily Unfollow Limit</Label>
              <Input
                type="number"
                value={data.dailyUnfollowLimit}
                onChange={(e) => onChange({ ...data, dailyUnfollowLimit: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step5Unfollow;