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
  Dumbbell, Shirt, Plane, Gamepad2, GraduationCap, Star, Zap
} from 'lucide-react';

const Autopilot = ({ onLogout, API }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [hasExistingPersona, setHasExistingPersona] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  
  // Persona data
  const [persona, setPersona] = useState({
    // Step 1: Influencer Type
    influencerType: '',
    customType: '',
    
    // Step 2: Content Style
    contentStyles: [],
    
    // Step 3: Goals
    primaryGoal: '',
    secondaryGoals: [],
    
    // Step 4: Voice & Tone
    voiceTone: '',
    personalityTraits: [],
    
    // Step 5: DM Style
    dmStyle: '',
    dmGreeting: '',
    dmSignature: '',
    
    // Step 6: Base Photos
    basePhotos: [],
    
    // Step 7: Bio & Details
    displayName: '',
    tagline: '',
    bio: '',
    
    // Status
    isComplete: false
  });

  const steps = [
    { title: 'Influencer Type', icon: User, description: 'What kind of creator are you?' },
    { title: 'Content Style', icon: Palette, description: 'How would you describe your aesthetic?' },
    { title: 'Goals', icon: Target, description: 'What do you want to achieve?' },
    { title: 'Voice & Tone', icon: Mic, description: 'How do you communicate?' },
    { title: 'DM Personality', icon: MessageSquare, description: 'How should AI respond to DMs?' },
    { title: 'Your Photos', icon: Camera, description: 'Upload reference photos' },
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
    fetchPersona();
  }, []);

  const fetchPersona = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/autopilot/persona`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data && response.data.id) {
        setPersona(response.data);
        setHasExistingPersona(true);
        if (response.data.isComplete) {
          setCurrentStep(7); // Show completed view
        }
      }
    } catch (error) {
      // No existing persona, start fresh
      console.log('No existing persona found');
    } finally {
      setLoading(false);
    }
  };

  const savePersona = async (completed = false) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const dataToSave = { ...persona, isComplete: completed };
      
      await axios.post(`${API}/autopilot/persona`, dataToSave, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPersona(dataToSave);
      if (completed) {
        toast.success('Persona created successfully! 🚀');
        setHasExistingPersona(true);
      } else {
        toast.success('Progress saved');
      }
    } catch (error) {
      toast.error('Failed to save persona');
    } finally {
      setSaving(false);
    }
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
              name: file.name
            }]
          }));
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removePhoto = (photoId) => {
    setPersona(prev => ({
      ...prev,
      basePhotos: prev.basePhotos.filter(p => p.id !== photoId)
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
    setCurrentStep(7);
  };

  const resetPersona = () => {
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
      isComplete: false
    });
    setCurrentStep(0);
    setHasExistingPersona(false);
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

  // Completed persona view
  if (persona.isComplete && currentStep === 7) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex-1 overflow-auto">
          <div className="glass-header sticky top-0 z-10 px-8 py-6">
            <div className="flex items-center gap-3">
              <Rocket className="text-purple-500" size={28} />
              <div>
                <h2 className="text-3xl font-outfit font-bold text-foreground">Autopilot</h2>
                <p className="text-muted-foreground mt-1 font-manrope">Your AI persona is ready to go!</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 mb-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
                    {persona.basePhotos.length > 0 ? (
                      <img src={persona.basePhotos[0].data} alt="Profile" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <User size={32} className="text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-foreground">{persona.displayName || 'Your Persona'}</h3>
                    <p className="text-purple-300">{persona.tagline || 'AI-powered content creator'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                      ✓ Active
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User size={20} className="text-purple-500" />
                    Creator Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground font-medium">
                    {influencerTypes.find(t => t.id === persona.influencerType)?.label || persona.customType}
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    Styles: {persona.contentStyles.map(s => contentStyles.find(c => c.id === s)?.emoji).join(' ')}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Mic size={20} className="text-pink-500" />
                    Voice & Tone
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground font-medium">
                    {voiceTones.find(v => v.id === persona.voiceTone)?.label}
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    {persona.personalityTraits.slice(0, 3).join(', ')}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare size={20} className="text-blue-500" />
                    DM Style
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground font-medium">
                    {dmStyles.find(d => d.id === persona.dmStyle)?.label}
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    {persona.basePhotos.length} reference photos
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="mt-8 flex gap-4">
              <Button 
                onClick={resetPersona}
                variant="outline"
                className="border-purple-500 text-purple-400 hover:bg-purple-500/20"
              >
                Edit Persona
              </Button>
              <Button 
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                disabled
              >
                <Zap size={18} className="mr-2" />
                Start Autopilot (Coming Soon)
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Questionnaire steps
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

      case 5: // Photos
        return (
          <div className="space-y-6">
            <p className="text-muted-foreground">
              Upload photos of yourself. These help the AI understand your look and can be used for face-matching in generated content.
            </p>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-purple-500/50 transition-all"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                multiple
                className="hidden"
              />
              <Upload size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-foreground font-medium">Click to upload photos</p>
              <p className="text-muted-foreground text-sm mt-1">PNG, JPG up to 10MB each</p>
            </div>

            {persona.basePhotos.length > 0 && (
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {persona.basePhotos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.data}
                      alt={photo.name}
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 6: // Profile Details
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
              <h2 className="text-3xl font-outfit font-bold text-foreground">Autopilot Setup</h2>
              <p className="text-muted-foreground mt-1 font-manrope">Create your AI persona in {steps.length} easy steps</p>
            </div>
          </div>
        </div>

        <div className="p-8 max-w-4xl mx-auto">
          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = index < currentStep;
              const isCurrent = index === currentStep;
              return (
                <div key={index} className="flex items-center">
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
                    <span className={`text-xs mt-2 hidden md:block ${isCurrent ? 'text-purple-400' : 'text-muted-foreground'}`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-8 md:w-16 h-0.5 mx-2 ${isCompleted ? 'bg-purple-600' : 'bg-border'}`} />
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
                {saving ? 'Saving...' : 'Complete Setup'}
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
