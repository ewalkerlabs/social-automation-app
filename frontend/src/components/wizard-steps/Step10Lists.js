import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const Step10Lists = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Whitelist/Blacklist Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Manage your whitelist and blacklist from the Settings page. These lists apply to all automations.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step10Lists;