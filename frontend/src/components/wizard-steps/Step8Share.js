import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { FolderOpen, Cloud, Image as ImageIcon, Upload, Calendar, MapPin, AtSign, Plus, Trash2, Info, Shuffle, Sparkles } from 'lucide-react';

const Step8Share = ({ data, onChange }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const addCaption = () => {
    const newCaptions = [...(data.captions || []), ''];
    onChange({ ...data, captions: newCaptions });
  };

  const updateCaption = (index, value) => {
    const newCaptions = [...(data.captions || [])];
    newCaptions[index] = value;
    onChange({ ...data, captions: newCaptions });
  };

  const removeCaption = (index) => {
    const newCaptions = (data.captions || []).filter((_, i) => i !== index);
    onChange({ ...data, captions: newCaptions });
  };

  const importCaptions = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    onChange({ ...data, captions: lines });
  };

  return (
    <div className="space-y-6">
      {/* Info Banner */}
      <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex items-start gap-3">
        <Info size={20} className="text-primary flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-foreground font-medium mb-1">Auto Share/Post Configuration</p>
          <p className="text-muted-foreground">
            Automatically share photos/videos to your feed or stories. Configure media sources, captions, and scheduling options.
          </p>
        </div>
      </div>

      {/* Post Rate Limits */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Post Rate Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-foreground mb-2 block">Posts Per Run</Label>
              <Input
                type="number"
                value={data.postsPerRun}
                onChange={(e) => onChange({ ...data, postsPerRun: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
                data-testid="posts-per-run"
              />
              <p className="text-xs text-muted-foreground mt-1">How many posts per automation run</p>
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Daily Post Limit</Label>
              <Input
                type="number"
                value={data.dailyPostLimit}
                onChange={(e) => onChange({ ...data, dailyPostLimit: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
                data-testid="daily-post-limit"
              />
              <p className="text-xs text-muted-foreground mt-1">Maximum posts per day</p>
            </div>
            <div>
              <Label className="text-foreground mb-2 block">Delay Between Posts (seconds)</Label>
              <Input
                type="number"
                value={data.delayBetweenPostsSeconds}
                onChange={(e) => onChange({ ...data, delayBetweenPostsSeconds: parseInt(e.target.value) || 0 })}
                className="bg-input border-border text-foreground"
                data-testid="delay-seconds"
              />
              <p className="text-xs text-muted-foreground mt-1">Wait time between posts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Media Source Configuration */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Media Source</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-foreground mb-2 block">Select Media Source</Label>
            <Select 
              value={data.mediaSource || 'local_folder'} 
              onValueChange={(val) => onChange({ ...data, mediaSource: val })}
            >
              <SelectTrigger className="bg-input border-border text-foreground" data-testid="media-source-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="local_folder" className="text-foreground">
                  <div className="flex items-center gap-2">
                    <FolderOpen size={16} />
                    Local Folder
                  </div>
                </SelectItem>
                <SelectItem value="google_drive" className="text-foreground">
                  <div className="flex items-center gap-2">
                    <Cloud size={16} />
                    Google Drive
                  </div>
                </SelectItem>
                <SelectItem value="onedrive" className="text-foreground">
                  <div className="flex items-center gap-2">
                    <Cloud size={16} />
                    OneDrive
                  </div>
                </SelectItem>
                <SelectItem value="content_library" className="text-foreground">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={16} />
                    Content Library (from Content Creator)
                  </div>
                </SelectItem>
                <SelectItem value="upload" className="text-foreground">
                  <div className="flex items-center gap-2">
                    <Upload size={16} />
                    Manual Upload
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Local Folder */}
          {data.mediaSource === 'local_folder' && (
            <div>
              <Label className="text-foreground mb-2 block">Photo/Video Folder Path</Label>
              <Input
                value={data.mediaFolderPath}
                onChange={(e) => onChange({ ...data, mediaFolderPath: e.target.value })}
                placeholder="/path/to/media/folder"
                className="bg-input border-border text-foreground"
                data-testid="folder-path-input"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the absolute path to your media folder. Supported formats: JPG, PNG, MP4, MOV
              </p>
            </div>
          )}

          {/* Google Drive */}
          {data.mediaSource === 'google_drive' && (
            <div className="space-y-3">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-2">Google Drive Connection</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Connect your Google Drive to access photos and videos stored in the cloud.
                </p>
                <Button 
                  variant="outline" 
                  className="border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
                  data-testid="connect-google-drive"
                >
                  <Cloud size={16} className="mr-2" />
                  Connect Google Drive
                </Button>
              </div>
              <div>
                <Label className="text-foreground mb-2 block">Google Drive Folder ID</Label>
                <Input
                  value={data.googleDriveFolderId || ''}
                  onChange={(e) => onChange({ ...data, googleDriveFolderId: e.target.value })}
                  placeholder="Enter folder ID from Google Drive URL"
                  className="bg-input border-border text-foreground"
                  data-testid="gdrive-folder-id"
                />
              </div>
            </div>
          )}

          {/* OneDrive */}
          {data.mediaSource === 'onedrive' && (
            <div className="space-y-3">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-2">OneDrive Connection</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Connect your OneDrive to access photos and videos stored in the cloud.
                </p>
                <Button 
                  variant="outline" 
                  className="border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
                  data-testid="connect-onedrive"
                >
                  <Cloud size={16} className="mr-2" />
                  Connect OneDrive
                </Button>
              </div>
              <div>
                <Label className="text-foreground mb-2 block">OneDrive Folder Path</Label>
                <Input
                  value={data.onedriveFolderPath || ''}
                  onChange={(e) => onChange({ ...data, onedriveFolderPath: e.target.value })}
                  placeholder="/Photos/Instagram"
                  className="bg-input border-border text-foreground"
                  data-testid="onedrive-folder-path"
                />
              </div>
            </div>
          )}

          {/* Content Library */}
          {data.mediaSource === 'content_library' && (
            <div className="space-y-3">
              <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
                <p className="text-sm text-foreground font-medium mb-2">Use Content from Library</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Select media from posts you've created in the Content Creator section. Each library has a name for easy organization.
                </p>
              </div>
              <div>
                <Label className="text-foreground mb-2 block">Content Library Name</Label>
                <Select 
                  value={data.contentLibraryName || 'default'} 
                  onValueChange={(val) => onChange({ ...data, contentLibraryName: val })}
                >
                  <SelectTrigger className="bg-input border-border text-foreground" data-testid="library-name-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="default" className="text-foreground">Default Library</SelectItem>
                    <SelectItem value="promotional" className="text-foreground">Promotional Content</SelectItem>
                    <SelectItem value="products" className="text-foreground">Product Shots</SelectItem>
                    <SelectItem value="lifestyle" className="text-foreground">Lifestyle Photos</SelectItem>
                    <SelectItem value="custom" className="text-foreground">Custom Library</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Libraries are created in Content Creator when you save posts
                </p>
              </div>
            </div>
          )}

          {/* Media Options */}
          <div className="space-y-3 pt-2 border-t border-border">
            <Label className="text-foreground">Media Options</Label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={data.randomizeMedia}
                onChange={(e) => onChange({ ...data, randomizeMedia: e.target.checked })}
                className="w-5 h-5 accent-primary mt-0.5"
                data-testid="randomize-media"
              />
              <div>
                <div className="font-medium text-foreground flex items-center gap-2">
                  <Shuffle size={16} />
                  Randomize photo/video sharing
                </div>
                <div className="text-sm text-muted-foreground">
                  Randomly select media from the source instead of sequential order
                </div>
              </div>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={data.skipWithoutCaptions}
                onChange={(e) => onChange({ ...data, skipWithoutCaptions: e.target.checked })}
                className="w-5 h-5 accent-primary mt-0.5"
                data-testid="skip-without-captions"
              />
              <div>
                <div className="font-medium text-foreground">Skip media without captions</div>
                <div className="text-sm text-muted-foreground">
                  Only post media that has an associated caption
                </div>
              </div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Post Type */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground">Post Type</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={data.postAsFeed}
              onChange={(e) => onChange({ ...data, postAsFeed: e.target.checked })}
              className="w-5 h-5 accent-primary"
              data-testid="post-as-feed"
            />
            <div>
              <div className="font-medium text-foreground">Post to Feed</div>
              <div className="text-sm text-muted-foreground">Share as regular feed posts</div>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={data.postAsStory}
              onChange={(e) => onChange({ ...data, postAsStory: e.target.checked })}
              className="w-5 h-5 accent-primary"
              data-testid="post-as-story"
            />
            <div>
              <div className="font-medium text-foreground">Post to Stories</div>
              <div className="text-sm text-muted-foreground">Share as 24-hour stories</div>
            </div>
          </label>
        </CardContent>
      </Card>

      {/* AI Caption Assistant */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-outfit text-foreground flex items-center gap-2">
            <ImageIcon size={20} className="text-primary" />
            AI Caption Assistant (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Upload or preview media to generate AI-powered, Instagram-optimized captions based on visual content.
          </p>

          {/* Media Preview */}
          <div>
            <Label className="text-foreground mb-2 block">Media Preview</Label>
            {data.aiPreviewMedia ? (
              <div className="relative border-2 border-border rounded-lg overflow-hidden">
                <img 
                  src={data.aiPreviewMedia} 
                  alt="Preview" 
                  className="w-full h-64 object-cover"
                  data-testid="ai-media-preview"
                />
                <Button
                  onClick={() => onChange({ ...data, aiPreviewMedia: null, aiGeneratedCaptions: [] })}
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70"
                  data-testid="remove-preview"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Upload size={40} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-4">Upload an image or video to generate AI captions</p>
                <Button 
                  variant="outline" 
                  className="border-primary text-primary hover:bg-primary/10"
                  data-testid="upload-for-ai"
                >
                  <Upload size={16} className="mr-2" />
                  Upload Media
                </Button>
              </div>
            )}
          </div>

          {/* AI Settings */}
          {data.aiPreviewMedia && (
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground mb-2 block">Caption Style</Label>
                  <Select 
                    value={data.aiCaptionStyle || 'engaging'} 
                    onValueChange={(val) => onChange({ ...data, aiCaptionStyle: val })}
                  >
                    <SelectTrigger className="bg-input border-border text-foreground" data-testid="ai-style-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="engaging" className="text-foreground">Engaging & Fun</SelectItem>
                      <SelectItem value="professional" className="text-foreground">Professional</SelectItem>
                      <SelectItem value="inspirational" className="text-foreground">Inspirational</SelectItem>
                      <SelectItem value="storytelling" className="text-foreground">Storytelling</SelectItem>
                      <SelectItem value="casual" className="text-foreground">Casual</SelectItem>
                      <SelectItem value="promotional" className="text-foreground">Promotional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground mb-2 block">Tone</Label>
                  <Select 
                    value={data.aiCaptionTone || 'friendly'} 
                    onValueChange={(val) => onChange({ ...data, aiCaptionTone: val })}
                  >
                    <SelectTrigger className="bg-input border-border text-foreground" data-testid="ai-tone-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="friendly" className="text-foreground">Friendly</SelectItem>
                      <SelectItem value="humorous" className="text-foreground">Humorous</SelectItem>
                      <SelectItem value="serious" className="text-foreground">Serious</SelectItem>
                      <SelectItem value="excited" className="text-foreground">Excited</SelectItem>
                      <SelectItem value="calm" className="text-foreground">Calm</SelectItem>
                      <SelectItem value="motivational" className="text-foreground">Motivational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-foreground mb-2 block">Caption Length</Label>
                  <Select 
                    value={data.aiCaptionLength || 'medium'} 
                    onValueChange={(val) => onChange({ ...data, aiCaptionLength: val })}
                  >
                    <SelectTrigger className="bg-input border-border text-foreground" data-testid="ai-length-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="short" className="text-foreground">Short (1-2 lines)</SelectItem>
                      <SelectItem value="medium" className="text-foreground">Medium (3-5 lines)</SelectItem>
                      <SelectItem value="long" className="text-foreground">Long (6+ lines)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground mb-2 block">Hashtags</Label>
                  <Select 
                    value={data.aiHashtagUsage || 'moderate'} 
                    onValueChange={(val) => onChange({ ...data, aiHashtagUsage: val })}
                  >
                    <SelectTrigger className="bg-input border-border text-foreground" data-testid="ai-hashtag-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="none" className="text-foreground">None</SelectItem>
                      <SelectItem value="minimal" className="text-foreground">Minimal (3-5)</SelectItem>
                      <SelectItem value="moderate" className="text-foreground">Moderate (6-10)</SelectItem>
                      <SelectItem value="maximum" className="text-foreground">Maximum (11-15)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground mb-2 block">Mentions</Label>
                  <Select 
                    value={data.aiMentionUsage || 'none'} 
                    onValueChange={(val) => onChange({ ...data, aiMentionUsage: val })}
                  >
                    <SelectTrigger className="bg-input border-border text-foreground" data-testid="ai-mention-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="none" className="text-foreground">None</SelectItem>
                      <SelectItem value="tagged" className="text-foreground">Use Tagged Users</SelectItem>
                      <SelectItem value="dynamic" className="text-foreground">Dynamic Tags</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={() => {
                  // Simulate AI generation
                  const mockCaptions = [
                    "Living my best life! ✨ Every moment counts, and I'm here for all of it. What's your favorite way to spend your day? #lifestyle #inspiration #dailyvibes",
                    "Just another day in paradise 🌴 Taking time to appreciate the little things that make life beautiful. Tag someone who needs to see this! #blessed #gratitude #positivevibes",
                    "Creating memories one photo at a time 📸 Life is too short not to capture these amazing moments. What are you grateful for today? #photography #memories #liveauthentic"
                  ];
                  onChange({ ...data, aiGeneratedCaptions: mockCaptions });
                }}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="generate-ai-captions"
              >
                <Sparkles size={18} className="mr-2" />
                Generate AI Captions
              </Button>
            </div>
          )}

          {/* Generated Captions */}
          {data.aiGeneratedCaptions && data.aiGeneratedCaptions.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-foreground">Generated Captions ({data.aiGeneratedCaptions.length})</Label>
                <Button
                  onClick={() => onChange({ ...data, aiGeneratedCaptions: [] })}
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="clear-ai-captions"
                >
                  Clear All
                </Button>
              </div>
              
              {data.aiGeneratedCaptions.map((caption, index) => (
                <Card key={index} className="bg-secondary/30 border-border" data-testid={`ai-caption-${index}`}>
                  <CardContent className="p-4">
                    <p className="text-sm text-foreground mb-3 whitespace-pre-wrap">{caption}</p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          const newCaptions = [...(data.captions || []), caption];
                          onChange({ ...data, captions: newCaptions });
                        }}
                        size="sm"
                        variant="outline"
                        className="border-primary text-primary hover:bg-primary/10"
                        data-testid={`insert-caption-${index}`}
                      >
                        <Plus size={14} className="mr-1" />
                        Insert into Captions
                      </Button>
                      <Button
                        onClick={() => {
                          // Copy to clipboard
                          navigator.clipboard.writeText(caption);
                        }}
                        size="sm"
                        variant="outline"
                        className="border-border"
                        data-testid={`copy-caption-${index}`}
                      >
                        Copy
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                onClick={() => {
                  // Insert all captions
                  const newCaptions = [...(data.captions || []), ...(data.aiGeneratedCaptions || [])];
                  onChange({ ...data, captions: newCaptions, aiGeneratedCaptions: [] });
                }}
                variant="outline"
                className="w-full border-primary text-primary hover:bg-primary/10"
                data-testid="insert-all-captions"
              >
                <Plus size={16} className="mr-2" />
                Insert All Captions into Pool
              </Button>
            </div>
          )}

          <div className="bg-secondary/30 border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <strong>How it works:</strong> Upload media → Adjust settings → Generate captions → Insert your favorites into the caption pool. 
              AI-generated captions support all dynamic tags and integrate seamlessly with your automation.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Captions */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-outfit text-foreground">Captions</CardTitle>
            <Button 
              onClick={addCaption}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="add-caption-button"
            >
              <Plus size={16} className="mr-2" />
              Add Caption
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Add multiple captions. The app will cycle through them or pick randomly if randomization is enabled.
          </p>

          {(!data.captions || data.captions.length === 0) ? (
            <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
              <p className="text-muted-foreground mb-4">No captions added yet</p>
              <Button 
                onClick={addCaption}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                <Plus size={16} className="mr-2" />
                Add Your First Caption
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {data.captions.map((caption, index) => (
                <div key={index} className="flex gap-2" data-testid={`caption-row-${index}`}>
                  <Textarea
                    value={caption}
                    onChange={(e) => updateCaption(index, e.target.value)}
                    placeholder="Enter caption... Use {} for empty caption"
                    className="bg-input border-border text-foreground min-h-[80px]"
                    data-testid={`caption-input-${index}`}
                  />
                  <Button
                    onClick={() => removeCaption(index)}
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    data-testid={`caption-delete-${index}`}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={() => {
                const text = prompt('Paste captions (one per line):');
                if (text) importCaptions(text);
              }}
              variant="outline"
              className="border-border"
              data-testid="import-captions"
            >
              Import from Text
            </Button>
          </div>

          <div className="bg-secondary/30 border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <strong>Dynamic Tags:</strong> Use &lt;@mention&gt; for random user, &lt;@follower&gt; for random follower, 
              &lt;@following&gt; for random following. Use {} for explicitly empty caption.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Options */}
      <Button
        onClick={() => setShowAdvanced(!showAdvanced)}
        variant="outline"
        className="w-full border-border"
        data-testid="toggle-advanced-share"
      >
        {showAdvanced ? 'Hide' : 'Show'} Advanced Options
      </Button>

      {showAdvanced && (
        <div className="space-y-6">
          {/* First Comment */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-outfit text-foreground">First Comment</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={data.firstComment}
                onChange={(e) => onChange({ ...data, firstComment: e.target.value })}
                placeholder="Post as first comment after publishing (optional)"
                className="bg-input border-border text-foreground min-h-[80px]"
                data-testid="first-comment-input"
              />
              <p className="text-xs text-muted-foreground mt-2">
                This will be posted as a comment immediately after the post is published
              </p>
            </CardContent>
          </Card>

          {/* Location & Tags */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-outfit text-foreground">Location & Tags</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-foreground mb-2 block flex items-center gap-2">
                  <MapPin size={16} />
                  Location
                </Label>
                <Input
                  value={data.location}
                  onChange={(e) => onChange({ ...data, location: e.target.value })}
                  placeholder="Enter location name or ID"
                  className="bg-input border-border text-foreground"
                  data-testid="location-input"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Use Instagram location IDs or full place names
                </p>
              </div>

              <div>
                <Label className="text-foreground mb-2 block flex items-center gap-2">
                  <AtSign size={16} />
                  Tag Users
                </Label>
                <Input
                  value={data.tagUsers}
                  onChange={(e) => onChange({ ...data, tagUsers: e.target.value })}
                  placeholder="@user1 @user2 @user3"
                  className="bg-input border-border text-foreground"
                  data-testid="tag-users-input"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Space-separated usernames to tag in posts
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Scheduling */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-outfit text-foreground flex items-center gap-2">
                <Calendar size={20} />
                Schedule Override
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!data.scheduleDatetime}
                  onChange={(e) => onChange({ ...data, scheduleDatetime: e.target.checked ? new Date().toISOString() : null })}
                  className="w-5 h-5 accent-primary mt-0.5"
                  data-testid="enable-schedule"
                />
                <div>
                  <div className="font-medium text-foreground">Schedule for specific time</div>
                  <div className="text-sm text-muted-foreground">
                    Override automation schedule and post at exact date/time
                  </div>
                </div>
              </label>

              {data.scheduleDatetime && (
                <div className="grid grid-cols-2 gap-4 pl-8">
                  <div>
                    <Label className="text-foreground mb-2 block">Date</Label>
                    <Input
                      type="date"
                      className="bg-input border-border text-foreground"
                      data-testid="schedule-date"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground mb-2 block">Time</Label>
                    <Input
                      type="time"
                      className="bg-input border-border text-foreground"
                      data-testid="schedule-time"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Step8Share;