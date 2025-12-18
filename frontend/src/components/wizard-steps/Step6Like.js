import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';

const Step6Like = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Auto Like Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Daily Like Limit</Label>
              <Input
                type="number"
                value={data.dailyLikeLimit}
                onChange={(e) => onChange({ ...data, dailyLikeLimit: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Media Scrape Per Run</Label>
              <Input
                type="number"
                value={data.mediaScrapePerRun}
                onChange={(e) => onChange({ ...data, mediaScrapePerRun: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step6Like;