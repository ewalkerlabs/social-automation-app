import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';

const Step8Share = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Share/Post Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Posts Per Run</Label>
              <Input
                type="number"
                value={data.postsPerRun}
                onChange={(e) => onChange({ ...data, postsPerRun: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Daily Post Limit</Label>
              <Input
                type="number"
                value={data.dailyPostLimit}
                onChange={(e) => onChange({ ...data, dailyPostLimit: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step8Share;