import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Users, UserMinus, Heart, MessageSquare, Share2, Mail } from 'lucide-react';

const AutomationType = ({ icon: Icon, title, description, enabled, onClick, risk }) => (
  <Card 
    className={`cursor-pointer transition-all duration-200 ${
      enabled 
        ? 'bg-primary/10 border-primary shadow-lg' 
        : 'bg-card border-border hover:border-primary/50'
    }`}
    onClick={onClick}
    data-testid={`automation-type-${title.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <CardContent className="p-6">
      <div className="flex items-start gap-4">
        <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${
          enabled ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
        }`}>
          <Icon size={24} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-outfit font-bold text-lg text-foreground">{title}</h3>
            {risk && (
              <span className={`text-xs px-2 py-0.5 rounded ${
                risk === 'high' ? 'bg-destructive/20 text-destructive' :
                risk === 'medium' ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' :
                'bg-green-500/20 text-green-600 dark:text-green-400'
              }`}>
                {risk.toUpperCase()} RISK
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex-shrink-0">
          <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
            enabled 
              ? 'bg-primary border-primary' 
              : 'border-border'
          }`}>
            {enabled && <div className="w-3 h-3 bg-primary-foreground rounded-sm" />}
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
);

const Step1AutomationType = ({ data, onChange }) => {
  const toggle = (type) => {
    onChange({ ...data, [type]: !data[type] });
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-outfit font-bold text-foreground mb-2">Select Automation Types</h3>
        <p className="text-muted-foreground">
          Choose one or more automation types to configure. You can combine multiple automations in a single task.
          Each automation type has different risk levels and rate limits.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AutomationType
          icon={Users}
          title="Auto Follow"
          description="Automatically follow users based on targeting criteria"
          enabled={data.follow}
          onClick={() => toggle('follow')}
          risk="low"
        />
        
        <AutomationType
          icon={UserMinus}
          title="Auto Unfollow"
          description="Automatically unfollow users after specified time period"
          enabled={data.unfollow}
          onClick={() => toggle('unfollow')}
          risk="low"
        />
        
        <AutomationType
          icon={Heart}
          title="Auto Like"
          description="Automatically like posts from targeted users or hashtags"
          enabled={data.like}
          onClick={() => toggle('like')}
          risk="low"
        />
        
        <AutomationType
          icon={MessageSquare}
          title="Auto Comment"
          description="Automatically comment on posts with custom messages"
          enabled={data.comment}
          onClick={() => toggle('comment')}
          risk="high"
        />
        
        <AutomationType
          icon={Share2}
          title="Auto Share/Post"
          description="Automatically share content to your feed or stories"
          enabled={data.share}
          onClick={() => toggle('share')}
          risk="medium"
        />
        
        <AutomationType
          icon={Mail}
          title="Auto DM"
          description="Automatically send direct messages to users"
          enabled={data.dm}
          onClick={() => toggle('dm')}
          risk="high"
        />
      </div>

      {!Object.values(data).some(v => v) && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4 flex items-start gap-3 text-yellow-600 dark:text-yellow-400">
          <span>⚠️</span>
          <p className="text-sm">Please select at least one automation type to continue.</p>
        </div>
      )}
    </div>
  );
};

export default Step1AutomationType;