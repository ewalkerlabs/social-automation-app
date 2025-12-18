import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Trash2, Search, Users, UserCheck, Heart, MessageSquare, TrendingUp, MapPin, Info } from 'lucide-react';

const Step3Scraping = ({ data, onChange }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const addQuery = () => {
    const newQueries = [...(data.queries || []), { 
      queryType: 'keyword', 
      queryValue: '', 
      active: true 
    }];
    onChange({ ...data, queries: newQueries });
  };

  const updateQuery = (index, field, value) => {
    const newQueries = [...(data.queries || [])];
    newQueries[index] = { ...newQueries[index], [field]: value };
    onChange({ ...data, queries: newQueries });
  };

  const removeQuery = (index) => {
    const newQueries = (data.queries || []).filter((_, i) => i !== index);
    onChange({ ...data, queries: newQueries });
  };

  const queryTypes = [
    { value: 'keyword', label: 'Users Who Used Hashtag/Keyword', icon: Search, placeholder: '#productivity or keyword' },
    { value: 'user_followers', label: "Followers of a Specific User", icon: Users, placeholder: '@username' },
    { value: 'user_following', label: "Following of a Specific User", icon: UserCheck, placeholder: '@username' },
    { value: 'post_likers', label: "Users Who Liked a Post", icon: Heart, placeholder: 'Post URL or ID' },
    { value: 'post_commenters', label: "Users Who Commented on a Post", icon: MessageSquare, placeholder: 'Post URL or ID' },
    { value: 'suggested_users', label: "Suggested Users", icon: TrendingUp, placeholder: 'Leave empty or enter niche' },
    { value: 'location', label: "Users by Location", icon: MapPin, placeholder: 'City, Country or Location ID' },
    { value: 'follow_back', label: "Follow Back My Followers", icon: Users, placeholder: 'Automatically detected' },
  ];

  const getQueryIcon = (type) => {
    const queryType = queryTypes.find(qt => qt.value === type);
    return queryType ? queryType.icon : Search;
  };

  return (
    <div className="space-y-6">
      {/* Info Banner */}
      <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex items-start gap-3">
        <Info size={20} className="text-primary flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-foreground font-medium mb-1">User Targeting & Discovery</p>
          <p className="text-muted-foreground">
            Add multiple queries to find and target users. Each query type discovers users in different ways. 
            Combine multiple queries for comprehensive targeting.
          </p>
        </div>
      </div>

      {/* Query Builder */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-outfit text-foreground">Target User Queries</CardTitle>
            <Button 
              onClick={addQuery}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="add-query-button"
            >
              <Plus size={16} className="mr-2" />
              Add Query
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {(!data.queries || data.queries.length === 0) ? (
            <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
              <Search size={40} className="mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-4">No queries added yet</p>
              <Button 
                onClick={addQuery}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                <Plus size={16} className="mr-2" />
                Add Your First Query
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {data.queries.map((query, index) => {
                const Icon = getQueryIcon(query.queryType);
                return (
                  <div 
                    key={index} 
                    className="p-4 rounded-lg border border-border bg-secondary/30"
                    data-testid={`query-row-${index}`}
                  >
                    <div className="grid grid-cols-12 gap-4 items-start">
                      {/* Query Type */}
                      <div className="col-span-5">
                        <Label className="text-foreground mb-2 block text-xs">Query Type</Label>
                        <Select 
                          value={query.queryType} 
                          onValueChange={(val) => updateQuery(index, 'queryType', val)}
                        >
                          <SelectTrigger className="bg-input border-border text-foreground" data-testid={`query-type-${index}`}>
                            <div className="flex items-center gap-2">
                              <Icon size={16} />
                              <SelectValue />
                            </div>
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border max-h-80 overflow-y-auto">
                            {queryTypes.map((type) => {
                              const TypeIcon = type.icon;
                              return (
                                <SelectItem key={type.value} value={type.value} className="text-foreground">
                                  <div className="flex items-center gap-2">
                                    <TypeIcon size={16} />
                                    {type.label}
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Query Value */}
                      <div className="col-span-5">
                        <Label className="text-foreground mb-2 block text-xs">Query Value</Label>
                        <Input
                          value={query.queryValue}
                          onChange={(e) => updateQuery(index, 'queryValue', e.target.value)}
                          placeholder={queryTypes.find(qt => qt.value === query.queryType)?.placeholder || 'Enter value...'}
                          className="bg-input border-border text-foreground"
                          data-testid={`query-value-${index}`}
                        />
                      </div>

                      {/* Active Toggle & Delete */}
                      <div className="col-span-2 flex items-end gap-2">
                        <div className="flex-1">
                          <Label className="text-foreground mb-2 block text-xs">Active</Label>
                          <div className="flex items-center justify-center h-10">
                            <input
                              type="checkbox"
                              checked={query.active}
                              onChange={(e) => updateQuery(index, 'active', e.target.checked)}
                              className="w-5 h-5 accent-primary cursor-pointer"
                              data-testid={`query-active-${index}`}
                            />
                          </div>
                        </div>
                        <Button
                          onClick={() => removeQuery(index)}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-10"
                          data-testid={`query-delete-${index}`}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>

                    {/* Help text for specific query types */}
                    {query.queryType === 'location' && (
                      <p className="text-xs text-muted-foreground mt-2 ml-1">
                        💡 Tip: Location can include spaces (e.g., "New York, USA")
                      </p>
                    )}
                    {query.queryType === 'follow_back' && (
                      <p className="text-xs text-muted-foreground mt-2 ml-1">
                        💡 Automatically follows users who follow you. Leave value empty or enter your username.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {data.queries && data.queries.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
              <Info size={14} />
              <span>{data.queries.filter(q => q.active).length} active out of {data.queries.length} total queries</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scraping Controls */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Scraping Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Scrape Limit Per Run</Label>
              <Input
                type="number"
                value={data.scrapeLimitPerRun}
                onChange={(e) => onChange({ ...data, scrapeLimitPerRun: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
                data-testid="scrape-limit-input"
              />
              <p className="text-xs text-muted-foreground mt-1">Max users to scrape per automation run</p>
            </div>
            <div>
              <Label className="text-foreground mb-2 block flex items-center gap-2">
                Scrape Options
              </Label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.scrapeOnlyTopResults}
                    onChange={(e) => onChange({ ...data, scrapeOnlyTopResults: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                    data-testid="scrape-top-only"
                  />
                  <span className="text-sm text-foreground">Only scrape top/newest results</span>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-foreground">Basic Filters</Label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.ignorePrivateUsers}
                  onChange={(e) => onChange({ ...data, ignorePrivateUsers: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                  data-testid="ignore-private"
                />
                <span className="text-sm text-foreground">Ignore private users</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.ignoreNoProfilePic}
                  onChange={(e) => onChange({ ...data, ignoreNoProfilePic: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                  data-testid="ignore-no-pic"
                />
                <span className="text-sm text-foreground">Ignore users with no profile picture</span>
              </label>
            </div>
          </div>

          <Button
            onClick={() => setShowAdvanced(!showAdvanced)}
            variant="outline"
            className="w-full border-border"
            data-testid="toggle-advanced"
          >
            {showAdvanced ? 'Hide' : 'Show'} Advanced Filters
          </Button>

          {showAdvanced && (
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground mb-2 block">Min Followers</Label>
                  <Input
                    type="number"
                    value={data.minFollowers}
                    onChange={(e) => onChange({ ...data, minFollowers: e.target.value })}
                    placeholder="e.g., 100"
                    className="bg-input border-border text-foreground"
                    data-testid="min-followers"
                  />
                </div>
                <div>
                  <Label className="text-foreground mb-2 block">Max Followers</Label>
                  <Input
                    type="number"
                    value={data.maxFollowers}
                    onChange={(e) => onChange({ ...data, maxFollowers: e.target.value })}
                    placeholder="e.g., 10000"
                    className="bg-input border-border text-foreground"
                    data-testid="max-followers"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground mb-2 block">Min Following</Label>
                  <Input
                    type="number"
                    value={data.minFollowing}
                    onChange={(e) => onChange({ ...data, minFollowing: e.target.value })}
                    placeholder="e.g., 50"
                    className="bg-input border-border text-foreground"
                    data-testid="min-following"
                  />
                </div>
                <div>
                  <Label className="text-foreground mb-2 block">Max Following</Label>
                  <Input
                    type="number"
                    value={data.maxFollowing}
                    onChange={(e) => onChange({ ...data, maxFollowing: e.target.value })}
                    placeholder="e.g., 5000"
                    className="bg-input border-border text-foreground"
                    data-testid="max-following"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground mb-2 block">Min Posts</Label>
                  <Input
                    type="number"
                    value={data.minPosts}
                    onChange={(e) => onChange({ ...data, minPosts: e.target.value })}
                    placeholder="e.g., 10"
                    className="bg-input border-border text-foreground"
                    data-testid="min-posts"
                  />
                </div>
                <div>
                  <Label className="text-foreground mb-2 block">Max Posts</Label>
                  <Input
                    type="number"
                    value={data.maxPosts}
                    onChange={(e) => onChange({ ...data, maxPosts: e.target.value })}
                    placeholder="e.g., 1000"
                    className="bg-input border-border text-foreground"
                    data-testid="max-posts"
                  />
                </div>
              </div>

              <div>
                <Label className="text-foreground mb-2 block">Active in Last (days)</Label>
                <Input
                  type="number"
                  value={data.activeInLastDays}
                  onChange={(e) => onChange({ ...data, activeInLastDays: e.target.value })}
                  placeholder="e.g., 30"
                  className="bg-input border-border text-foreground"
                  data-testid="active-days"
                />
                <p className="text-xs text-muted-foreground mt-1">Only target users who posted within this timeframe</p>
              </div>

              <div>
                <Label className="text-foreground mb-2 block">Blacklisted Words (comma-separated)</Label>
                <Input
                  value={data.blacklistedWords}
                  onChange={(e) => onChange({ ...data, blacklistedWords: e.target.value })}
                  placeholder="spam, bot, fake"
                  className="bg-input border-border text-foreground"
                  data-testid="blacklisted-words"
                />
                <p className="text-xs text-muted-foreground mt-1">Ignore users with these words in bio/username</p>
              </div>

              <div>
                <Label className="text-foreground mb-2 block">Whitelisted Words (comma-separated)</Label>
                <Input
                  value={data.whitelistedWords}
                  onChange={(e) => onChange({ ...data, whitelistedWords: e.target.value })}
                  placeholder="entrepreneur, business, startup"
                  className="bg-input border-border text-foreground"
                  data-testid="whitelisted-words"
                />
                <p className="text-xs text-muted-foreground mt-1">Only scrape users with these words in bio/username</p>
              </div>

              <div className="space-y-2 pt-2">
                <Label className="text-foreground">Gender Targeting (requires Face++ API)</Label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.targetFemale}
                    onChange={(e) => onChange({ ...data, targetFemale: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                    data-testid="target-female"
                  />
                  <span className="text-sm text-foreground">Target female users</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.targetMale}
                    onChange={(e) => onChange({ ...data, targetMale: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                    data-testid="target-male"
                  />
                  <span className="text-sm text-foreground">Target male users</span>
                </label>
                <p className="text-xs text-muted-foreground mt-1">
                  ⚠️ Configure Face++ API in settings to enable gender detection
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Step3Scraping;