import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Plus, Trash2 } from 'lucide-react';

const Step3Scraping = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Scraping Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Configure how to find and target users/content for your automation.
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Scrape Limit Per Run</Label>
              <Input
                type="number"
                value={data.scrapeLimitPerRun}
                onChange={(e) => onChange({ ...data, scrapeLimitPerRun: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Min Followers</Label>
              <Input
                type="number"
                value={data.minFollowers}
                onChange={(e) => onChange({ ...data, minFollowers: e.target.value })}
                placeholder="e.g., 100"
                className="bg-input border-border text-foreground"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={data.ignorePrivateUsers}
                onChange={(e) => onChange({ ...data, ignorePrivateUsers: e.target.checked })}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-sm text-foreground">Ignore private users</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={data.ignoreNoProfilePic}
                onChange={(e) => onChange({ ...data, ignoreNoProfilePic: e.target.checked })}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-sm text-foreground">Ignore users with no profile picture</span>
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step3Scraping;