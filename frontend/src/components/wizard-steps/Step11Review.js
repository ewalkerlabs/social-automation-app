import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

const Step11Review = ({ data }) => {
  const enabledAutomations = data?.automationTypes 
    ? Object.entries(data.automationTypes)
        .filter(([_, enabled]) => enabled)
        .map(([type, _]) => type)
    : [];

  const calculateRiskLevel = () => {
    if (!data?.automationTypes) return 'low';
    if (data.automationTypes.comment || data.automationTypes.dm) return 'high';
    if (data.automationTypes.share) return 'medium';
    return 'low';
  };

  const riskLevel = calculateRiskLevel();

  return (
    <div className="space-y-6">
      <Card className={`border-2 ${
        riskLevel === 'high' ? 'border-destructive bg-destructive/5' :
        riskLevel === 'medium' ? 'border-yellow-500 bg-yellow-500/5' :
        'border-green-500 bg-green-500/5'
      }`}>
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground flex items-center gap-2">
            {riskLevel === 'high' ? <AlertTriangle size={24} className="text-destructive" /> : <CheckCircle2 size={24} className="text-green-500" />}
            Risk Level: <span className={`uppercase ${
              riskLevel === 'high' ? 'text-destructive' :
              riskLevel === 'medium' ? 'text-yellow-600 dark:text-yellow-400' :
              'text-green-600 dark:text-green-400'
            }`}>{riskLevel}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {riskLevel === 'high' && 'This automation includes high-risk actions (comments/DMs). Use conservative limits.'}
            {riskLevel === 'medium' && 'This automation has moderate risk. Monitor results regularly.'}
            {riskLevel === 'low' && 'This automation has low risk with standard actions.'}
          </p>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Automation Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <span className="text-sm text-muted-foreground">Task Name:</span>
            <p className="text-foreground font-medium">{data?.taskName || 'Untitled Automation'}</p>
          </div>
          
          <div>
            <span className="text-sm text-muted-foreground">Enabled Automations:</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {enabledAutomations.length > 0 ? (
                enabledAutomations.map((type) => (
                  <span key={type} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm capitalize">
                    {type}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">None selected</span>
              )}
            </div>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">Selected Accounts:</span>
            <p className="text-foreground font-medium">{data?.selectedAccounts?.length || 0} account(s)</p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">Run Frequency:</span>
            <p className="text-foreground font-medium capitalize">{data?.runFrequency || 'Not set'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Step11Review;