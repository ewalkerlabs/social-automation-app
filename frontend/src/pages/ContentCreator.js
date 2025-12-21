import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Sparkles, Send, ImageIcon, Wand2, Upload, Download, RefreshCw, 
  Square, RectangleVertical, RectangleHorizontal, Check, Loader2,
  Library, Trash2, Eye
} from 'lucide-react';

const ContentCreator = ({ onLogout, API }) => {
  // Post creation state
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [content, setContent] = useState('');
  const [aiPrompt, setAIPrompt] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  
  // AI Image Generator state
  const [imageMode, setImageMode] = useState('text-to-image');
  const [imagePrompt, setImagePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [selectedAIModel, setSelectedAIModel] = useState('openai');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [referenceImage, setReferenceImage] = useState(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  
  // Media Library state
  const [showLibrary, setShowLibrary] = useState(false);
  const [mediaLibrary, setMediaLibrary] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  
  // Attached media for post
  const [attachedMedia, setAttachedMedia] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAccounts(response.data);
      if (response.data.length > 0) {
        setSelectedAccount(response.data[0].id);
      }
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const fetchMediaLibrary = async () => {
    setLoadingLibrary(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/media-library?limit=20&include_thumbnails=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMediaLibrary(response.data);
    } catch (error) {
      toast.error('Failed to load media library');
    } finally {
      setLoadingLibrary(false);
    }
  };

  const generateContent = async () => {
    if (!aiPrompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    if (!selectedAccount) {
      toast.error('Please select an account first');
      return;
    }

    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const account = accounts.find(a => a.id === selectedAccount);
      const response = await axios.post(
        `${API}/ai/generate-content`,
        {
          prompt: aiPrompt,
          platform: account.platform,
          max_length: account.platform === 'twitter' ? 280 : 2200
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setContent(response.data.content);
      toast.success('Content generated successfully!');
    } catch (error) {
      toast.error('Failed to generate content');
    } finally {
      setGenerating(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        setReferenceImage(base64);
        setReferenceImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateImage = async () => {
    if (!imagePrompt.trim()) {
      toast.error('Please enter an image prompt');
      return;
    }

    if (imageMode === 'image-editor' && !referenceImage) {
      toast.error('Please upload a reference image first');
      return;
    }

    setGeneratingImage(true);
    try {
      const token = localStorage.getItem('token');
      let response;

      if (imageMode === 'text-to-image') {
        response = await axios.post(
          `${API}/ai/generate-image`,
          {
            prompt: imagePrompt,
            aspect_ratio: aspectRatio,
            ai_model: selectedAIModel
          },
          { 
            headers: { Authorization: `Bearer ${token}` },
            timeout: 120000 // 2 min timeout for image generation
          }
        );
      } else {
        response = await axios.post(
          `${API}/ai/edit-image`,
          {
            prompt: imagePrompt,
            reference_image: referenceImage,
            aspect_ratio: aspectRatio,
            ai_model: selectedAIModel
          },
          { 
            headers: { Authorization: `Bearer ${token}` },
            timeout: 120000
          }
        );
      }

      setGeneratedImage({
        base64: response.data.image_base64,
        mediaId: response.data.media_id
      });
      toast.success('Image generated and saved to library!');
    } catch (error) {
      console.error('Image generation error:', error);
      toast.error(error.response?.data?.detail || 'Failed to generate image');
    } finally {
      setGeneratingImage(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${generatedImage.base64}`;
    link.download = `ai-generated-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Image downloaded!');
  };

  const useImageInPost = () => {
    if (!generatedImage) return;
    setAttachedMedia(generatedImage.base64);
    toast.success('Image attached to post!');
  };

  const handlePost = async () => {
    if (!content.trim() || !selectedAccount) {
      toast.error('Please enter content and select an account');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const account = accounts.find(a => a.id === selectedAccount);
      
      let scheduledFor = null;
      if (isScheduled && scheduledDate && scheduledTime) {
        scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
      }

      const mediaUrls = attachedMedia ? [`data:image/png;base64,${attachedMedia}`] : [];

      await axios.post(
        `${API}/posts`,
        {
          account_id: selectedAccount,
          platform: account.platform,
          content,
          media_urls: mediaUrls,
          is_scheduled: isScheduled && !!scheduledFor,
          scheduled_for: scheduledFor
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(isScheduled ? 'Post scheduled successfully!' : 'Post created successfully!');
      setContent('');
      setAIPrompt('');
      setScheduledDate('');
      setScheduledTime('');
      setAttachedMedia(null);
    } catch (error) {
      toast.error('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const deleteMediaItem = async (mediaId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/media-library/${mediaId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMediaLibrary(prev => prev.filter(item => item.id !== mediaId));
      toast.success('Image deleted from library');
    } catch (error) {
      toast.error('Failed to delete image');
    }
  };

  const loadMediaFromLibrary = async (mediaId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/media-library/${mediaId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGeneratedImage({
        base64: response.data.image_base64,
        mediaId: response.data.id
      });
      setShowLibrary(false);
      toast.success('Image loaded from library');
    } catch (error) {
      toast.error('Failed to load image');
    }
  };

  const selectedAccountData = accounts.find(a => a.id === selectedAccount);

  const aspectRatioOptions = [
    { value: '1:1', label: 'Square (1:1)', icon: Square },
    { value: '9:16', label: 'Portrait (9:16)', icon: RectangleVertical },
    { value: '16:9', label: 'Landscape (16:9)', icon: RectangleHorizontal },
  ];

  const aiModelOptions = [
    { value: 'openai', label: 'OpenAI GPT Image', description: 'High quality, artistic (SFW)', badge: null },
    { value: 'gemini', label: 'Gemini Nano Banana', description: 'Fast, versatile (SFW)', badge: null },
    { value: 'fal', label: 'Realistic Vision', description: 'Best for NSFW & full body shots', badge: '18+' },
  ];

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <h2 className="text-3xl font-outfit font-bold text-foreground" data-testid="content-creator-title">Content Creator</h2>
          <p className="text-muted-foreground mt-1 font-manrope">Create and schedule posts with AI assistance</p>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Main Content Area */}
            <div className="xl:col-span-2 space-y-6">
              
              {/* AI Image Generator */}
              <Card className="bg-card border-border" data-testid="ai-image-generator-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-foreground flex items-center gap-2">
                    <ImageIcon size={24} className="text-purple-500" />
                    AI Image Generator
                    <Button
                      variant="outline"
                      size="sm"
                      className="ml-auto"
                      onClick={() => {
                        setShowLibrary(!showLibrary);
                        if (!showLibrary) fetchMediaLibrary();
                      }}
                    >
                      <Library size={16} className="mr-2" />
                      My Library
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Media Library Modal */}
                  {showLibrary && (
                    <div className="p-4 bg-secondary/50 rounded-lg border border-border">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium text-foreground">Media Library</h4>
                        <Button variant="ghost" size="sm" onClick={() => setShowLibrary(false)}>×</Button>
                      </div>
                      {loadingLibrary ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="animate-spin text-muted-foreground" />
                        </div>
                      ) : mediaLibrary.length === 0 ? (
                        <p className="text-muted-foreground text-center py-8">No images saved yet</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                          {mediaLibrary.map((item) => (
                            <div key={item.id} className="relative group">
                              <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center overflow-hidden">
                                {item.image_base64 ? (
                                  <img 
                                    src={`data:image/png;base64,${item.image_base64}`}
                                    alt={item.prompt || 'Library image'}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon size={24} className="text-muted-foreground" />
                                )}
                              </div>
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => loadMediaFromLibrary(item.id)}>
                                  <Eye size={14} className="text-white" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => deleteMediaItem(item.id)}>
                                  <Trash2 size={14} className="text-red-400" />
                                </Button>
                              </div>
                              <p className="text-xs text-muted-foreground truncate mt-1">{item.prompt?.slice(0, 20)}...</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tabs for Text-to-Image vs Image Editor */}
                  <Tabs value={imageMode} onValueChange={setImageMode} className="w-full">
                    <TabsList className="grid w-full grid-cols-2 bg-secondary">
                      <TabsTrigger value="text-to-image" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                        <Wand2 size={16} className="mr-2" />
                        Text to Image
                      </TabsTrigger>
                      <TabsTrigger value="image-editor" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                        <ImageIcon size={16} className="mr-2" />
                        Image Editor
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="text-to-image" className="space-y-4 mt-4">
                      <div>
                        <Label className="text-foreground mb-2 block">Describe your image</Label>
                        <Textarea
                          value={imagePrompt}
                          onChange={(e) => setImagePrompt(e.target.value)}
                          placeholder="E.g., A futuristic cityscape at sunset with flying cars and neon lights..."
                          className="bg-secondary border-border text-foreground min-h-[100px]"
                          data-testid="image-prompt-input"
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="image-editor" className="space-y-4 mt-4">
                      {/* Reference Image Upload */}
                      <div>
                        <Label className="text-foreground mb-2 block">Upload Reference Image</Label>
                        <div 
                          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                            referenceImagePreview ? 'border-purple-500 bg-purple-500/10' : 'border-border hover:border-purple-500'
                          }`}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            accept="image/*"
                            className="hidden"
                          />
                          {referenceImagePreview ? (
                            <div className="space-y-2">
                              <img 
                                src={referenceImagePreview} 
                                alt="Reference" 
                                className="max-h-32 mx-auto rounded-lg"
                              />
                              <p className="text-sm text-muted-foreground">Click to change image</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Upload size={32} className="mx-auto text-muted-foreground" />
                              <p className="text-muted-foreground">Drop an image or click to upload</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-foreground mb-2 block">Describe your edits</Label>
                        <Textarea
                          value={imagePrompt}
                          onChange={(e) => setImagePrompt(e.target.value)}
                          placeholder="E.g., Remove the background and add a beach sunset..."
                          className="bg-secondary border-border text-foreground min-h-[80px]"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>

                  {/* Aspect Ratio Selection */}
                  <div>
                    <Label className="text-foreground mb-3 block">Aspect Ratio</Label>
                    <div className="flex gap-2">
                      {aspectRatioOptions.map((option) => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.value}
                            onClick={() => setAspectRatio(option.value)}
                            className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-lg border transition-all ${
                              aspectRatio === option.value
                                ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                                : 'border-border hover:border-purple-500/50 text-muted-foreground'
                            }`}
                          >
                            <Icon size={24} />
                            <span className="text-xs font-medium">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* AI Model Selection */}
                  <div>
                    <Label className="text-foreground mb-3 block">AI Model</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {aiModelOptions.map((model) => (
                        <button
                          key={model.value}
                          onClick={() => setSelectedAIModel(model.value)}
                          className={`p-4 rounded-lg border text-left transition-all relative ${
                            selectedAIModel === model.value
                              ? model.badge ? 'border-pink-500 bg-pink-500/20' : 'border-purple-500 bg-purple-500/20'
                              : 'border-border hover:border-purple-500/50'
                          }`}
                        >
                          {model.badge && (
                            <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                              {model.badge}
                            </span>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-foreground text-sm">{model.label}</span>
                            {selectedAIModel === model.value && (
                              <Check size={16} className={model.badge ? "text-pink-400" : "text-purple-400"} />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{model.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={generateImage}
                    disabled={generatingImage || !imagePrompt.trim()}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-6"
                    data-testid="generate-image-button"
                  >
                    {generatingImage ? (
                      <>
                        <Loader2 size={18} className="mr-2 animate-spin" />
                        Generating... (may take up to 60s)
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} className="mr-2" />
                        Generate Image
                      </>
                    )}
                  </Button>

                  {/* Generated Image Preview */}
                  {generatedImage && (
                    <div className="space-y-4 p-4 bg-secondary/50 rounded-lg border border-border">
                      <Label className="text-foreground block">Generated Image</Label>
                      <div className="relative">
                        <img
                          src={`data:image/png;base64,${generatedImage.base64}`}
                          alt="Generated"
                          className="w-full rounded-lg max-h-96 object-contain bg-black/20"
                          data-testid="generated-image-preview"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={generateImage}
                          variant="outline"
                          className="flex-1"
                          disabled={generatingImage}
                        >
                          <RefreshCw size={16} className="mr-2" />
                          Regenerate
                        </Button>
                        <Button
                          onClick={downloadImage}
                          variant="outline"
                          className="flex-1"
                        >
                          <Download size={16} className="mr-2" />
                          Download
                        </Button>
                        <Button
                          onClick={useImageInPost}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <Check size={16} className="mr-2" />
                          Use in Post
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* AI Text Content Generator */}
              <Card className="bg-card border-border" data-testid="ai-assistant-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-foreground flex items-center gap-2">
                    <Sparkles size={24} className="text-purple-500" />
                    AI Caption Generator
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="ai-prompt" className="text-foreground mb-2 block">What would you like to post about?</Label>
                    <Textarea
                      id="ai-prompt"
                      value={aiPrompt}
                      onChange={(e) => setAIPrompt(e.target.value)}
                      placeholder="E.g., Write a motivational post about productivity..."
                      className="bg-secondary border-border text-foreground min-h-[100px]"
                      data-testid="ai-prompt-input"
                    />
                  </div>
                  <Button
                    onClick={generateContent}
                    disabled={generating || !selectedAccount}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white transition-all duration-200 hover:-translate-y-0.5"
                    data-testid="generate-button"
                  >
                    <Sparkles size={18} className="mr-2" />
                    {generating ? 'Generating...' : 'Generate Caption'}
                  </Button>
                </CardContent>
              </Card>

              {/* Post Content */}
              <Card className="bg-card border-border" data-testid="post-content-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-foreground">Post Content</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Attached Media Preview */}
                  {attachedMedia && (
                    <div className="relative">
                      <img
                        src={`data:image/png;base64,${attachedMedia}`}
                        alt="Attached"
                        className="w-full max-h-48 object-contain rounded-lg bg-black/20"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setAttachedMedia(null)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  )}
                  
                  <div>
                    <Textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="What's on your mind?"
                      className="bg-secondary border-border text-foreground min-h-[200px]"
                      data-testid="content-input"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-muted-foreground">
                        {content.length} / {selectedAccountData?.platform === 'twitter' ? '280' : '2200'} characters
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Settings Sidebar */}
            <div className="space-y-6">
              <Card className="bg-card border-border" data-testid="settings-card">
                <CardHeader>
                  <CardTitle className="text-xl font-outfit text-foreground">Post Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="account" className="text-foreground mb-2 block">Account</Label>
                    <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                      <SelectTrigger className="bg-secondary border-border text-foreground" data-testid="account-select">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id} className="text-foreground">
                            {account.account_name} ({account.platform})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="schedule"
                        checked={isScheduled}
                        onChange={(e) => setIsScheduled(e.target.checked)}
                        className="w-4 h-4 accent-purple-600"
                        data-testid="schedule-checkbox"
                      />
                      <Label htmlFor="schedule" className="text-foreground cursor-pointer">Schedule for later</Label>
                    </div>

                    {isScheduled && (
                      <div className="space-y-3 pl-7">
                        <div>
                          <Label htmlFor="date" className="text-muted-foreground text-sm mb-1 block">Date</Label>
                          <Input
                            id="date"
                            type="date"
                            value={scheduledDate}
                            onChange={(e) => setScheduledDate(e.target.value)}
                            className="bg-secondary border-border text-foreground"
                            data-testid="date-input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="time" className="text-muted-foreground text-sm mb-1 block">Time</Label>
                          <Input
                            id="time"
                            type="time"
                            value={scheduledTime}
                            onChange={(e) => setScheduledTime(e.target.value)}
                            className="bg-secondary border-border text-foreground"
                            data-testid="time-input"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handlePost}
                    disabled={loading || !content.trim() || !selectedAccount}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-6 transition-all duration-200 hover:-translate-y-0.5"
                    data-testid="post-button"
                  >
                    <Send size={18} className="mr-2" />
                    {loading ? 'Posting...' : isScheduled ? 'Schedule Post' : 'Post Now'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ContentCreator;
