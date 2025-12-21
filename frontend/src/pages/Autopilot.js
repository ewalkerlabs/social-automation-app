import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { 
  Rocket, ChevronRight, ChevronLeft, Check, Upload, User, MessageSquare,
  Sparkles, Target, Palette, Camera, Mic, Heart, Flame, Briefcase,
  Dumbbell, Shirt, Plane, Gamepad2, GraduationCap, Star, Zap, Plus,
  Library, Trash2, Play, Pause, Settings, Image, Bot, Edit2
} from 'lucide-react';

const Autopilot = ({ onLogout, API }) => {
  const [view, setView] = useState('list'); // 'list', 'create', 'edit'
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  
  // All personas for the user
  const [personas, setPersonas] = useState([]);
  const [selectedPersonaId, setSelectedPersonaId] = useState(null);
  
  // Media library
  const [mediaLibrary, setMediaLibrary] = useState([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [loadingMedia, setLoadingMedia] = useState(false);
  
  // Available automations
  const [automations, setAutomations] = useState([]);
  const [loadingAutomations, setLoadingAutomations] = useState(false);
  
  // Current persona being created/edited
  const [persona, setPersona] = useState({
    influencerType: '',
    customType: '',
    contentStyles: [],
    primaryGoal: '',
    secondaryGoals: [],
    voiceTone: '',
    personalityTraits: [],
    dmStyle: '',
    dmGreeting: '',
    dmSignature: '',
    basePhotos: [],
    displayName: '',
    tagline: '',
    bio: '',
    selectedAutomations: [],
    isActive: true,
    isComplete: false
  });

  const steps = [
    { title: 'Influencer Type', icon: User, description: 'What kind of creator are you?' },
    { title: 'Content Style', icon: Palette, description: 'How would you describe your aesthetic?' },
    { title: 'Goals', icon: Target, description: 'What do you want to achieve?' },
    { title: 'Voice & Tone', icon: Mic, description: 'How do you communicate?' },
    { title: 'DM Personality', icon: MessageSquare, description: 'How should AI respond to DMs?' },
    { title: 'Your Photos', icon: Camera, description: 'Select or upload reference photos' },
    { title: 'Automations', icon: Bot, description: 'Choose which automations to control' },
    { title: 'Profile Details', icon: Star, description: 'Final touches on your persona' },
  ];

  const influencerTypes = [
    { id: 'adult', label: 'Adult/NSFW Creator', icon: Flame, color: 'pink' },
    { id: 'fitness', label: 'Fitness & Wellness', icon: Dumbbell, color: 'green' },
    { id: 'fashion', label: 'Fashion & Beauty', icon: Shirt, color: 'purple' },
    { id: 'lifestyle', label: 'Lifestyle & Travel', icon: Plane, color: 'blue' },
    { id: 'gaming', label: 'Gaming & Tech', icon: Gamepad2, color: 'red' },
    { id: 'business', label: 'Business & Coaching', icon: Briefcase, color: 'yellow' },
    { id: 'education', label: 'Education & Tips', icon: GraduationCap, color: 'cyan' },
    { id: 'custom', label: 'Custom / Other', icon: Sparkles, color: 'orange' },
  ];

  const contentStyles = [
    { id: 'sexy', label: 'Sexy & Provocative', emoji: '🔥' },
    { id: 'professional', label: 'Professional & Polished', emoji: '✨' },
    { id: 'casual', label: 'Casual & Relatable', emoji: '😊' },
    { id: 'edgy', label: 'Edgy & Bold', emoji: '⚡' },
    { id: 'glamorous', label: 'Glamorous & Luxury', emoji: '💎' },
    { id: 'artistic', label: 'Artistic & Creative', emoji: '🎨' },
    { id: 'mysterious', label: 'Mysterious & Intriguing', emoji: '🌙' },
    { id: 'playful', label: 'Playful & Fun', emoji: '🎉' },
  ];

  const goals = [
    { id: 'followers', label: 'Grow my follower count', icon: User },
    { id: 'sales', label: 'Drive sales & subscriptions', icon: Zap },
    { id: 'engagement', label: 'Increase engagement', icon: Heart },
    { id: 'brand', label: 'Build my personal brand', icon: Star },
    { id: 'traffic', label: 'Drive traffic to other platforms', icon: Target },
    { id: 'community', label: 'Build a loyal community', icon: MessageSquare },
  ];

  const voiceTones = [
    { id: 'flirty', label: 'Flirty & Playful', description: 'Teasing, fun, uses emojis', emoji: '😘' },
    { id: 'professional', label: 'Professional & Friendly', description: 'Warm but business-like', emoji: '😊' },
    { id: 'mysterious', label: 'Mysterious & Alluring', description: 'Intriguing, leaves them wanting more', emoji: '🌙' },
    { id: 'bold', label: 'Bold & Confident', description: 'Direct, knows what they want', emoji: '💪' },
    { id: 'sweet', label: 'Sweet & Caring', description: 'Warm, appreciative, genuine', emoji: '💕' },
    { id: 'sassy', label: 'Sassy & Witty', description: 'Quick comebacks, playful banter', emoji: '💅' },
  ];

  const personalityTraits = [
    'Confident', 'Humble', 'Adventurous', 'Mysterious', 'Caring', 'Ambitious',
    'Creative', 'Intellectual', 'Romantic', 'Independent', 'Nurturing', 'Bold'
  ];

  const dmStyles = [
    { id: 'warm', label: 'Warm & Personal', description: 'Make everyone feel special and valued' },
    { id: 'exclusive', label: 'Exclusive & VIP', description: 'Make them feel like insiders' },
    { id: 'playful', label: 'Playful & Teasing', description: 'Fun banter that keeps them engaged' },
    { id: 'professional', label: 'Friendly Professional', description: 'Helpful but maintains boundaries' },
  ];

  useEffect(() => {
    fetchPersonas();
    fetchAutomations();
  }, []);

  const fetchPersonas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/autopilot/personas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPersonas(response.data || []);
      if (response.data.length === 0) {
        setView('create');
      }
    } catch (error) {
      console.log('No personas found');
      setView('create');
    } finally {
      setLoading(false);
    }
  };

  const fetchAutomations = async () => {
    setLoadingAutomations(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/automations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAutomations(response.data || []);
    } catch (error) {
      console.log('No automations found');
    } finally {
      setLoadingAutomations(false);
    }
  };

  const fetchMediaLibrary = async () => {
    setLoadingMedia(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/media-library?limit=30&include_thumbnails=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMediaLibrary(response.data || []);
    } catch (error) {
      toast.error('Failed to load media library');
    } finally {
      setLoadingMedia(false);
    }
  };

  const loadMediaImage = async (mediaId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/media-library/${mediaId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      toast.error('Failed to load image');
      return null;
    }
  };

  const savePersona = async (completed = false) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const dataToSave = { ...persona, isComplete: completed };
      
      if (selectedPersonaId) {
        // Update existing
        await axios.put(`${API}/autopilot/personas/${selectedPersonaId}`, dataToSave, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Create new
        const response = await axios.post(`${API}/autopilot/personas`, dataToSave, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSelectedPersonaId(response.data.id);
      }
      
      if (completed) {
        toast.success('Autopilot persona created! 🚀');
        await fetchPersonas();
        setView('list');
      } else {
        toast.success('Progress saved');
      }
    } catch (error) {
      toast.error('Failed to save persona');
    } finally {
      setSaving(false);
    }
  };

  const deletePersona = async (personaId) => {
    if (!window.confirm('Are you sure you want to delete this autopilot persona?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/autopilot/personas/${personaId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Persona deleted');
      await fetchPersonas();
    } catch (error) {
      toast.error('Failed to delete persona');
    }
  };

  const togglePersonaActive = async (personaId, isActive) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API}/autopilot/personas/${personaId}/toggle`, 
        { isActive: !isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(isActive ? 'Autopilot paused' : 'Autopilot activated');
      await fetchPersonas();
    } catch (error) {
      toast.error('Failed to update persona');
    }
  };

  const startNewPersona = () => {
    setPersona({
      influencerType: '',
      customType: '',
      contentStyles: [],
      primaryGoal: '',
      secondaryGoals: [],
      voiceTone: '',
      personalityTraits: [],
      dmStyle: '',
      dmGreeting: '',
      dmSignature: '',
      basePhotos: [],
      displayName: '',
      tagline: '',
      bio: '',
      selectedAutomations: [],
      isActive: true,
      isComplete: false
    });
    setSelectedPersonaId(null);
    setCurrentStep(0);
    setView('create');
  };

  const editPersona = (existingPersona) => {
    setPersona(existingPersona);
    setSelectedPersonaId(existingPersona.id);
    setCurrentStep(0);
    setView('edit');
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPersona(prev => ({
            ...prev,
            basePhotos: [...prev.basePhotos, {
              id: Date.now() + Math.random(),
              data: reader.result,
              name: file.name,
              source: 'upload'
            }]
          }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const selectFromLibrary = async (mediaItem) => {
    // If we already have the base64 from the listing, use it directly
    if (mediaItem.image_base64) {
      setPersona(prev => ({
        ...prev,
        basePhotos: [...prev.basePhotos, {
          id: mediaItem.id,
          data: `data:image/png;base64,${mediaItem.image_base64}`,
          name: mediaItem.prompt?.slice(0, 30) || 'Library image',
          source: 'library'
        }]
      }));
      setShowMediaPicker(false);
      toast.success('Image added from library');
    } else {
      // Fallback to loading full image
      const fullItem = await loadMediaImage(mediaItem.id);
      if (fullItem) {
        setPersona(prev => ({
          ...prev,
          basePhotos: [...prev.basePhotos, {
            id: mediaItem.id,
            data: `data:image/png;base64,${fullItem.image_base64}`,
            name: fullItem.prompt?.slice(0, 30) || 'Library image',
            source: 'library'
          }]
        }));
        setShowMediaPicker(false);
        toast.success('Image added from library');
      }
    }
  };

  const removePhoto = (photoId) => {
    setPersona(prev => ({
      ...prev,
      basePhotos: prev.basePhotos.filter(p => p.id !== photoId)
    }));
  };

  const toggleAutomation = (automationId) => {
    setPersona(prev => ({
      ...prev,
      selectedAutomations: prev.selectedAutomations.includes(automationId)
        ? prev.selectedAutomations.filter(id => id !== automationId)
        : [...prev.selectedAutomations, automationId]
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      savePersona(false);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeSetup = () => {
    savePersona(true);
  };

  const toggleArrayItem = (array, item, setter, field) => {
    const newArray = array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
    setter(prev => ({ ...prev, [field]: newArray }));
  };

  if (loading) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      </Layout>
    );
  }

  // List View - Show all personas
  if (view === 'list' && personas.length > 0) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex-1 overflow-auto">
          <div className="glass-header sticky top-0 z-10 px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Rocket className="text-purple-500" size={28} />
                <div>
                  <h2 className="text-3xl font-outfit font-bold text-foreground">Autopilot</h2>
                  <p className="text-muted-foreground mt-1 font-manrope">Manage your AI personas</p>
                </div>
              </div>
              <Button 
                onClick={startNewPersona}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus size={18} className="mr-2" />
                Create New Autopilot
              </Button>
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {personas.map((p) => (
                <Card key={p.id} className={`bg-card border-2 transition-all ${p.isActive ? 'border-green-500/50' : 'border-border'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center overflow-hidden">
                          {p.basePhotos && p.basePhotos.length > 0 ? (
                            <img src={p.basePhotos[0].data} alt="Profile" className="w-full h-full object-cover" />
                          ) : (
                            <User size={24} className="text-white" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground">{p.displayName || 'Unnamed Persona'}</h3>
                          <p className="text-sm text-muted-foreground">
                            {influencerTypes.find(t => t.id === p.influencerType)?.label || 'Creator'}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        p.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {p.isActive ? '● Active' : '○ Paused'}
                      </span>
                    </div>

                    {p.tagline && (
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{p.tagline}</p>
                    )}

                    <div className="flex flex-wrap gap-1 mb-4">
                      {p.contentStyles?.slice(0, 3).map(style => (
                        <span key={style} className="text-lg">
                          {contentStyles.find(s => s.id === style)?.emoji}
                        </span>
                      ))}
                      {p.selectedAutomations?.length > 0 && (
                        <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full ml-auto">
                          {p.selectedAutomations.length} automation{p.selectedAutomations.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => togglePersonaActive(p.id, p.isActive)}
                      >
                        {p.isActive ? <Pause size={14} className="mr-1" /> : <Play size={14} className="mr-1" />}
                        {p.isActive ? 'Pause' : 'Activate'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => editPersona(p)}
                      >
                        <Edit2 size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-400 hover:text-red-300"
                        onClick={() => deletePersona(p.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Add New Card */}
              <Card 
                className="bg-card border-2 border-dashed border-border hover:border-purple-500/50 cursor-pointer transition-all"
                onClick={startNewPersona}
              >
                <CardContent className="p-6 flex flex-col items-center justify-center min-h-[200px]">
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center mb-4">
                    <Plus size={32} className="text-purple-400" />
                  </div>
                  <p className="font-medium text-foreground">Create New Autopilot</p>
                  <p className="text-sm text-muted-foreground mt-1">Set up another AI persona</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Create/Edit View - Questionnaire
  const renderStep = () => {
    switch (currentStep) {
      case 0: // Influencer Type
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {influencerTypes.map((type) => {
                const Icon = type.icon;
                const isSelected = persona.influencerType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => setPersona(prev => ({ ...prev, influencerType: type.id }))}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      isSelected
                        ? 'border-purple-500 bg-purple-500/20'
                        : 'border-border hover:border-purple-500/50'
                    }`}
                  >
                    <Icon size={32} className={isSelected ? 'text-purple-400' : 'text-muted-foreground'} />
                    <p className="font-medium text-foreground mt-2">{type.label}</p>
                  </button>
                );
              })}
            </div>
            {persona.influencerType === 'custom' && (
              <div>
                <Label className="text-foreground">Describe your niche</Label>
                <Input
                  value={persona.customType}
                  onChange={(e) => setPersona(prev => ({ ...prev, customType: e.target.value }))}
                  placeholder="E.g., Cosplay creator, Spiritual coach..."
                  className="mt-2 bg-secondary border-border"
                />
              </div>
            )}
          </div>
        );

      case 1: // Content Style
        return (
          <div className="space-y-4">
            <p className="text-muted-foreground">Select all that apply to your content:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {contentStyles.map((style) => {
                const isSelected = persona.contentStyles.includes(style.id);
                return (
                  <button
                    key={style.id}
                    onClick={() => toggleArrayItem(persona.contentStyles, style.id, setPersona, 'contentStyles')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-purple-500 bg-purple-500/20'
                        : 'border-border hover:border-purple-500/50'
                    }`}
                  >
                    <span className="text-2xl">{style.emoji}</span>
                    <p className="font-medium text-foreground mt-2 text-sm">{style.label}</p>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 2: // Goals
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-foreground text-lg mb-4 block">Primary Goal</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {goals.map((goal) => {
                  const Icon = goal.icon;
                  const isSelected = persona.primaryGoal === goal.id;
                  return (
                    <button
                      key={goal.id}
                      onClick={() => setPersona(prev => ({ ...prev, primaryGoal: goal.id }))}
                      className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-border hover:border-purple-500/50'
                      }`}
                    >
                      <Icon size={24} className={isSelected ? 'text-purple-400' : 'text-muted-foreground'} />
                      <span className="font-medium text-foreground">{goal.label}</span>
                      {isSelected && <Check size={20} className="ml-auto text-purple-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 3: // Voice & Tone
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-foreground text-lg mb-4 block">Your Communication Style</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {voiceTones.map((tone) => {
                  const isSelected = persona.voiceTone === tone.id;
                  return (
                    <button
                      key={tone.id}
                      onClick={() => setPersona(prev => ({ ...prev, voiceTone: tone.id }))}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-border hover:border-purple-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{tone.emoji}</span>
                        <span className="font-medium text-foreground">{tone.label}</span>
                      </div>
                      <p className="text-muted-foreground text-sm mt-1">{tone.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div>
              <Label className="text-foreground text-lg mb-4 block">Personality Traits (select up to 4)</Label>
              <div className="flex flex-wrap gap-2">
                {personalityTraits.map((trait) => {
                  const isSelected = persona.personalityTraits.includes(trait);
                  const canSelect = persona.personalityTraits.length < 4 || isSelected;
                  return (
                    <button
                      key={trait}
                      onClick={() => canSelect && toggleArrayItem(persona.personalityTraits, trait, setPersona, 'personalityTraits')}
                      disabled={!canSelect}
                      className={`px-4 py-2 rounded-full border transition-all ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                          : canSelect
                            ? 'border-border hover:border-purple-500/50 text-muted-foreground'
                            : 'border-border text-muted-foreground/50 cursor-not-allowed'
                      }`}
                    >
                      {trait}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 4: // DM Style
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-foreground text-lg mb-4 block">How should AI respond to your DMs?</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dmStyles.map((style) => {
                  const isSelected = persona.dmStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setPersona(prev => ({ ...prev, dmStyle: style.id }))}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-border hover:border-purple-500/50'
                      }`}
                    >
                      <span className="font-medium text-foreground">{style.label}</span>
                      <p className="text-muted-foreground text-sm mt-1">{style.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label className="text-foreground mb-2 block">Custom Greeting (optional)</Label>
              <Input
                value={persona.dmGreeting}
                onChange={(e) => setPersona(prev => ({ ...prev, dmGreeting: e.target.value }))}
                placeholder="Hey babe! 💕 Thanks for reaching out..."
                className="bg-secondary border-border"
              />
            </div>

            <div>
              <Label className="text-foreground mb-2 block">Signature Sign-off (optional)</Label>
              <Input
                value={persona.dmSignature}
                onChange={(e) => setPersona(prev => ({ ...prev, dmSignature: e.target.value }))}
                placeholder="XOXO, [Name] 💋"
                className="bg-secondary border-border"
              />
            </div>
          </div>
        );

      case 5: // Photos - Now with Library option
        return (
          <div className="space-y-6">
            <p className="text-muted-foreground">
              Upload photos or select from your Content Library. These help the AI understand your look.
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Upload Option */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-purple-500/50 transition-all"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  multiple
                  className="hidden"
                />
                <Upload size={32} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-foreground font-medium">Upload New Photos</p>
                <p className="text-muted-foreground text-sm mt-1">PNG, JPG up to 10MB</p>
              </div>

              {/* Select from Library */}
              <div 
                onClick={() => {
                  setShowMediaPicker(true);
                  fetchMediaLibrary();
                }}
                className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-purple-500/50 transition-all"
              >
                <Library size={32} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-foreground font-medium">Select from Library</p>
                <p className="text-muted-foreground text-sm mt-1">Use AI-generated images</p>
              </div>
            </div>

            {/* Media Library Picker Modal */}
            {showMediaPicker && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-card rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-auto">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-foreground">Select from Library</h3>
                    <Button variant="ghost" size="sm" onClick={() => setShowMediaPicker(false)}>×</Button>
                  </div>
                  
                  {loadingMedia ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                    </div>
                  ) : mediaLibrary.length === 0 ? (
                    <div className="text-center py-12">
                      <Image size={48} className="mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No images in your library yet</p>
                      <p className="text-sm text-muted-foreground mt-1">Generate images in the Content section first</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-3">
                      {mediaLibrary.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => selectFromLibrary(item)}
                          className="aspect-square bg-secondary rounded-lg flex items-center justify-center hover:ring-2 hover:ring-purple-500 transition-all overflow-hidden group relative"
                        >
                          {item.image_base64 ? (
                            <img 
                              src={`data:image/png;base64,${item.image_base64}`}
                              alt={item.prompt || 'Library image'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                              <Image size={24} className="text-muted-foreground" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                            <span className="opacity-0 group-hover:opacity-100 text-white text-xs font-medium bg-purple-600 px-2 py-1 rounded">
                              Select
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Selected Photos */}
            {persona.basePhotos.length > 0 && (
              <div>
                <Label className="text-foreground mb-3 block">Selected Photos ({persona.basePhotos.length})</Label>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                  {persona.basePhotos.map((photo) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.data}
                        alt={photo.name}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                        <button
                          onClick={() => removePhoto(photo.id)}
                          className="w-8 h-8 bg-red-500 rounded-full text-white flex items-center justify-center"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <span className={`absolute bottom-1 right-1 text-xs px-1.5 py-0.5 rounded ${
                        photo.source === 'library' ? 'bg-purple-500' : 'bg-blue-500'
                      } text-white`}>
                        {photo.source === 'library' ? 'LIB' : 'NEW'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 6: // Automations Selection - NEW STEP
        return (
          <div className="space-y-6">
            <p className="text-muted-foreground">
              Select which automations this persona should control. You can also create automations later.
            </p>

            {loadingAutomations ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
              </div>
            ) : automations.length === 0 ? (
              <div className="text-center py-8 bg-secondary/50 rounded-xl">
                <Bot size={48} className="mx-auto text-muted-foreground mb-4" />
                <p className="text-foreground font-medium">No automations configured yet</p>
                <p className="text-sm text-muted-foreground mt-1">You can create automations in the Automation section</p>
                <p className="text-sm text-muted-foreground">and link them to this persona later</p>
              </div>
            ) : (
              <div className="space-y-3">
                {automations.map((automation) => {
                  const isSelected = persona.selectedAutomations.includes(automation.id);
                  return (
                    <button
                      key={automation.id}
                      onClick={() => toggleAutomation(automation.id)}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-border hover:border-purple-500/50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        isSelected ? 'bg-purple-500' : 'bg-secondary'
                      }`}>
                        <Zap size={20} className={isSelected ? 'text-white' : 'text-muted-foreground'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{automation.name || 'Unnamed Automation'}</p>
                        <p className="text-sm text-muted-foreground">
                          {automation.platform} • {automation.action_type || 'Various actions'}
                        </p>
                      </div>
                      {isSelected && <Check size={20} className="text-purple-400" />}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                💡 Tip: You can skip this step and link automations later from the Automation page.
              </p>
            </div>
          </div>
        );

      case 7: // Profile Details
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-foreground mb-2 block">Display Name / Persona Name</Label>
              <Input
                value={persona.displayName}
                onChange={(e) => setPersona(prev => ({ ...prev, displayName: e.target.value }))}
                placeholder="Your creator name..."
                className="bg-secondary border-border"
              />
            </div>

            <div>
              <Label className="text-foreground mb-2 block">Tagline</Label>
              <Input
                value={persona.tagline}
                onChange={(e) => setPersona(prev => ({ ...prev, tagline: e.target.value }))}
                placeholder="Your catchy one-liner..."
                className="bg-secondary border-border"
              />
            </div>

            <div>
              <Label className="text-foreground mb-2 block">Bio / About</Label>
              <Textarea
                value={persona.bio}
                onChange={(e) => setPersona(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell us about yourself and what makes you unique..."
                className="bg-secondary border-border min-h-[120px]"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Layout onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="glass-header sticky top-0 z-10 px-8 py-6">
          <div className="flex items-center gap-3">
            <Rocket className="text-purple-500" size={28} />
            <div>
              <h2 className="text-3xl font-outfit font-bold text-foreground">
                {view === 'edit' ? 'Edit Autopilot' : 'Create Autopilot'}
              </h2>
              <p className="text-muted-foreground mt-1 font-manrope">
                {view === 'edit' ? 'Update your AI persona' : `Set up your AI persona in ${steps.length} steps`}
              </p>
            </div>
            {personas.length > 0 && (
              <Button 
                variant="outline" 
                className="ml-auto"
                onClick={() => setView('list')}
              >
                View All Personas
              </Button>
            )}
          </div>
        </div>

        <div className="p-8 max-w-4xl mx-auto">
          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = index < currentStep;
              const isCurrent = index === currentStep;
              return (
                <div key={index} className="flex items-center flex-shrink-0">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-purple-600 text-white'
                          : isCurrent
                            ? 'bg-purple-500/20 border-2 border-purple-500 text-purple-400'
                            : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {isCompleted ? <Check size={20} /> : <Icon size={20} />}
                    </div>
                    <span className={`text-xs mt-2 hidden md:block whitespace-nowrap ${isCurrent ? 'text-purple-400' : 'text-muted-foreground'}`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-6 md:w-12 h-0.5 mx-1 md:mx-2 ${isCompleted ? 'bg-purple-600' : 'bg-border'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step Content */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                {React.createElement(steps[currentStep].icon, { size: 24, className: 'text-purple-500' })}
                {steps[currentStep].title}
              </CardTitle>
              <p className="text-muted-foreground">{steps[currentStep].description}</p>
            </CardHeader>
            <CardContent>
              {renderStep()}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <Button
              onClick={prevStep}
              disabled={currentStep === 0}
              variant="outline"
              className="border-border"
            >
              <ChevronLeft size={20} className="mr-2" />
              Back
            </Button>

            {currentStep < steps.length - 1 ? (
              <Button
                onClick={nextStep}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Next
                <ChevronRight size={20} className="ml-2" />
              </Button>
            ) : (
              <Button
                onClick={completeSetup}
                disabled={saving}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {saving ? 'Saving...' : view === 'edit' ? 'Save Changes' : 'Complete Setup'}
                <Rocket size={20} className="ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Autopilot;
