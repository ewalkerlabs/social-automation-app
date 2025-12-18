import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ChevronLeft, ChevronRight, Check, AlertTriangle } from 'lucide-react';
import Step1AutomationType from './wizard-steps/Step1AutomationType';
import Step2GlobalSettings from './wizard-steps/Step2GlobalSettings';
import Step3Scraping from './wizard-steps/Step3Scraping';
import Step4Follow from './wizard-steps/Step4Follow';
import Step5Unfollow from './wizard-steps/Step5Unfollow';
import Step6Like from './wizard-steps/Step6Like';
import Step7Comment from './wizard-steps/Step7Comment';
import Step8Share from './wizard-steps/Step8Share';
import Step9DM from './wizard-steps/Step9DM';
import Step10Lists from './wizard-steps/Step10Lists';
import Step11Review from './wizard-steps/Step11Review';

const AutomationWizard = ({ accounts, onSave, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [wizardData, setWizardData] = useState({
    // Step 1 - Automation Types
    automationTypes: {
      follow: false,
      unfollow: false,
      like: false,
      comment: false,
      share: false,
      dm: false
    },
    
    // Step 2 - Global Settings
    taskName: '',
    selectedAccounts: [],
    runFrequency: 'daily',
    automationWindowStart: '09:00',
    automationWindowEnd: '18:00',
    pauseOnErrors: true,
    requireManualApproval: false,
    
    // Step 3 - Scraping
    scrapingConfig: {
      queries: [],
      scrapeLimitPerRun: 50,
      scrapeOnlyTopResults: false,
      scrapePhotos: true,
      scrapeVideos: true,
      ignorePrivateUsers: true,
      ignoreNoProfilePic: true,
      blacklistedWords: '',
      whitelistedWords: '',
      saveMediaToDisk: false,
      saveComments: false,
      targetFemale: false,
      targetMale: false,
      minFollowers: '',
      maxFollowers: '',
      minFollowing: '',
      maxFollowing: '',
      minPosts: '',
      maxPosts: '',
      activeInLastDays: ''
    },
    
    // Step 4 - Follow Config
    followConfig: {
      followLimitPerRunMin: 10,
      followLimitPerRunMax: 20,
      dailyFollowLimit: 100,
      delayMinSeconds: 10,
      delayMaxSeconds: 30,
      followerToFollowingRatioLimit: 0.5,
      followUsersPostedWithinDays: 30,
      followUsersPostsMin: '',
      followUsersPostsMax: '',
      followUsersFollowersMin: '',
      followUsersFollowersMax: '',
      followUsersFollowingMin: '',
      followUsersFollowingMax: '',
      dontFollowIfFollowsMe: true,
      followEachUserOnce: true,
      muteFollowedUsers: false
    },
    
    // Step 5 - Unfollow Config
    unfollowConfig: {
      unfollowOnlyAppFollowed: true,
      includeExistingFollowings: false,
      followerToFollowingRatioLimit: 0.5,
      unfollowAfterDays: 7,
      unfollowLimitPerRunMin: 10,
      unfollowLimitPerRunMax: 20,
      dailyUnfollowLimit: 100,
      delayMinSeconds: 10,
      delayMaxSeconds: 30,
      followingCountMin: '',
      followingCountMax: '',
      unfollowInactiveDays: '',
      dontUnfollowFollowers: true,
      blacklistUnfollowed: true,
      onlyWhenFollowLimitReached: false
    },
    
    // Step 6 - Like Config
    likeConfig: {
      mediaScrapePerRun: 50,
      scrapeOnlyTopResults: false,
      likeLimitPerRunMin: 10,
      likeLimitPerRunMax: 30,
      dailyLikeLimit: 200,
      delayMinSeconds: 5,
      delayMaxSeconds: 15,
      likePostsWithLikesMin: '',
      likePostsWithLikesMax: '',
      likeEachPostOnce: true,
      saveMediaLocally: false,
      savePostComments: false
    },
    
    // Step 7 - Comment Config
    commentConfig: {
      commentLimitPerRunMin: 3,
      commentLimitPerRunMax: 5,
      dailyCommentLimit: 30,
      delayMinSeconds: 20,
      delayMaxSeconds: 40,
      commentPostsWithCommentsMin: '',
      commentPostsWithCommentsMax: '',
      oneCommentPerUser: true,
      makeLinksUnique: true,
      commentEachPostOnce: true,
      comments: []
    },
    
    // Step 8 - Share/Post Config
    shareConfig: {
      postsPerRun: 1,
      dailyPostLimit: 3,
      delayBetweenPostsSeconds: 60,
      randomizeMedia: true,
      skipWithoutCaptions: false,
      postAsFeed: true,
      postAsStory: false,
      scheduleDatetime: null,
      mediaFolderPath: '',
      captions: [],
      firstComment: '',
      location: '',
      tagUsers: ''
    },
    
    // Step 9 - DM Config
    dmConfig: {
      messagesPerRun: 5,
      dailyDmLimit: 10,
      delayMinSeconds: 30,
      delayMaxSeconds: 60,
      pauseOnErrors: true,
      recipientRule: 'scraped_users',
      mailScrapedOnly: false,
      mailNewFollowersOnly: false,
      messages: [],
      mediaAttachmentFolder: '',
      sendOncePerUser: true,
      skipAlreadyMessaged: true,
      welcomeDmDelayMinutes: 30
    },
    
    // Step 10 - Lists (handled separately)
    
    // Step 11 - Review
    riskLevel: 'low',
    estimatedDailyActions: 0
  });

  const totalSteps = 11;
  
  const getEnabledSteps = () => {
    const steps = [1, 2]; // Always show type selection and global settings
    
    // Add scraping if any automation that needs it is enabled
    if (wizardData.automationTypes.follow || wizardData.automationTypes.like || 
        wizardData.automationTypes.comment || wizardData.automationTypes.dm) {
      steps.push(3);
    }
    
    if (wizardData.automationTypes.follow) steps.push(4);
    if (wizardData.automationTypes.unfollow) steps.push(5);
    if (wizardData.automationTypes.like) steps.push(6);
    if (wizardData.automationTypes.comment) steps.push(7);
    if (wizardData.automationTypes.share) steps.push(8);
    if (wizardData.automationTypes.dm) steps.push(9);
    
    steps.push(10); // Lists
    steps.push(11); // Review
    
    return steps;
  };

  const enabledSteps = getEnabledSteps();
  const currentStepIndex = enabledSteps.indexOf(currentStep);

  const updateWizardData = (section, data) => {
    setWizardData(prev => ({
      ...prev,
      [section]: { ...prev[section], ...data }
    }));
  };

  const goToNextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < enabledSteps.length) {
      setCurrentStep(enabledSteps[nextIndex]);
    }
  };

  const goToPrevStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(enabledSteps[prevIndex]);
    }
  };

  const renderStep = () => {
    switch(currentStep) {
      case 1:
        return <Step1AutomationType data={wizardData.automationTypes} onChange={(data) => updateWizardData('automationTypes', data)} />;
      case 2:
        return <Step2GlobalSettings data={wizardData} accounts={accounts} onChange={updateWizardData} />;
      case 3:
        return <Step3Scraping data={wizardData.scrapingConfig} onChange={(data) => updateWizardData('scrapingConfig', data)} />;
      case 4:
        return <Step4Follow data={wizardData.followConfig} onChange={(data) => updateWizardData('followConfig', data)} />;
      case 5:
        return <Step5Unfollow data={wizardData.unfollowConfig} onChange={(data) => updateWizardData('unfollowConfig', data)} />;
      case 6:
        return <Step6Like data={wizardData.likeConfig} onChange={(data) => updateWizardData('likeConfig', data)} />;
      case 7:
        return <Step7Comment data={wizardData.commentConfig} onChange={(data) => updateWizardData('commentConfig', data)} />;
      case 8:
        return <Step8Share data={wizardData.shareConfig} onChange={(data) => updateWizardData('shareConfig', data)} />;
      case 9:
        return <Step9DM data={wizardData.dmConfig} onChange={(data) => updateWizardData('dmConfig', data)} />;
      case 10:
        return <Step10Lists />;
      case 11:
        return <Step11Review data={wizardData} />;
      default:
        return null;
    }
  };

  const getStepTitle = (step) => {
    const titles = {
      1: 'Automation Type Selection',
      2: 'Global Settings',
      3: 'Scraping & Targeting',
      4: 'Follow Configuration',
      5: 'Unfollow Configuration',
      6: 'Auto Like Configuration',
      7: 'Auto Comment Configuration',
      8: 'Auto Share/Post Configuration',
      9: 'Auto DM Configuration',
      10: 'Whitelist/Blacklist Management',
      11: 'Review & Confirm'
    };
    return titles[step] || '';
  };

  return (
    <div className="w-full max-w-7xl mx-auto" data-testid="automation-wizard">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Step {currentStepIndex + 1} of {enabledSteps.length}
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round(((currentStepIndex + 1) / enabledSteps.length) * 100)}% Complete
          </span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStepIndex + 1) / enabledSteps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Title */}
      <Card className="bg-card border-border mb-6">
        <CardHeader>
          <CardTitle className="text-2xl font-outfit text-foreground flex items-center gap-3">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
              {currentStep}
            </span>
            {getStepTitle(currentStep)}
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Step Content */}
      <div className="mb-6">
        {renderStep()}
      </div>

      {/* Navigation Buttons */}
      <Card className="bg-card border-border">
        <CardContent className="p-6 flex items-center justify-between">
          <Button
            onClick={goToPrevStep}
            disabled={currentStepIndex === 0}
            variant="outline"
            className="border-border"
            data-testid="wizard-prev-button"
          >
            <ChevronLeft size={20} className="mr-2" />
            Previous
          </Button>

          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="border-border"
              data-testid="wizard-cancel-button"
            >
              Cancel
            </Button>
            
            {currentStepIndex === enabledSteps.length - 1 ? (
              <Button
                onClick={() => onSave(wizardData)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="wizard-save-button"
              >
                <Check size={20} className="mr-2" />
                Create Automation
              </Button>
            ) : (
              <Button
                onClick={goToNextStep}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="wizard-next-button"
              >
                Next
                <ChevronRight size={20} className="ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AutomationWizard;
