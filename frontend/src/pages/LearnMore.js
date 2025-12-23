import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { 
  Sparkles, Zap, BarChart3, Users, Shield, Target, LayoutDashboard,
  ChevronRight, Check, ArrowRight, Play, Star, Clock, TrendingUp,
  Image, MessageSquare, Heart, UserPlus, Settings, Eye, Rocket,
  ChevronDown, ChevronUp
} from 'lucide-react';

const LearnMore = ({ onOpenRegister }) => {
  const [openFaq, setOpenFaq] = useState(null);

  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered Content Creation",
      description: "Transform a few photos into professional influencer-style content",
      details: [
        "Upload 3-5 photos of yourself",
        "Choose your content style: fashion, fitness, lifestyle, business, travel, beauty",
        "AI generates polished, influencer-quality images",
        "Images perfectly cropped and styled for Instagram, Stories, and more"
      ],
      benefit: "Look professional online without photography or design skills"
    },
    {
      icon: Clock,
      title: "Smart Auto-Posting",
      description: "Your content posts automatically for maximum engagement",
      details: [
        "Schedule posts or let AI pick the optimal time",
        "Automatically post to feed, stories, or both",
        "AI-optimized captions with hashtags and mentions",
        "Randomized posting keeps content fresh and natural"
      ],
      benefit: "Keep your profile active and growing, even when you're offline"
    },
    {
      icon: TrendingUp,
      title: "Audience Growth Automation",
      description: "Grow your following with genuinely interested users",
      details: [
        "Automatically follow and engage with targeted users",
        "Like and comment naturally in your niche",
        "Send personalized welcome DMs to new followers",
        "Auto-unfollow inactive or irrelevant accounts"
      ],
      benefit: "Grow fast with real people who actually engage"
    },
    {
      icon: Target,
      title: "Advanced Targeting Options",
      description: "Complete control over who you reach",
      details: [
        "Target by hashtags or keywords",
        "Filter by location (city, region, country)",
        "Set follower/following size ranges",
        "Filter by gender and engagement level"
      ],
      benefit: "Attract the right audience for your specific niche"
    },
    {
      icon: Shield,
      title: "Clean-Up & Account Protection",
      description: "Keep your account healthy and safe",
      details: [
        "Auto-unfollow inactive or fake accounts",
        "Maintain balanced follower-to-following ratio",
        "Natural-looking engagement patterns",
        "Prevent posting spikes that trigger platform flags"
      ],
      benefit: "Grow safely without risking suspension or bans"
    },
    {
      icon: BarChart3,
      title: "Real Analytics & Insights",
      description: "Track every aspect of your performance",
      details: [
        "Total followers, new followers, and net growth",
        "Engagement rate, likes, comments, shares",
        "Post performance by type (feed vs. stories)",
        "Top-performing hashtags and captions"
      ],
      benefit: "Know exactly what works and optimize your strategy"
    },
    {
      icon: LayoutDashboard,
      title: "Easy-To-Use Dashboard",
      description: "All features in one intuitive interface",
      details: [
        "Manage content, posting, automation, and analytics",
        "Connect and manage multiple accounts securely",
        "Set limits and schedules to control growth",
        "Pause, resume, or adjust automations anytime"
      ],
      benefit: "Simple for beginners, powerful for pros"
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Create Your Profile",
      description: "Sign up and connect your social media accounts securely. Upload a few photos to train your AI persona."
    },
    {
      step: "02",
      title: "Configure Your Style",
      description: "Choose your niche, content style, and target audience. Our AI learns your unique voice and aesthetic."
    },
    {
      step: "03",
      title: "Activate Autopilot",
      description: "Turn on smart automation. Rundat.net handles posting, engagement, and growth while you focus on what matters."
    },
    {
      step: "04",
      title: "Watch & Optimize",
      description: "Track your growth with real-time analytics. Fine-tune your strategy based on what's actually working."
    }
  ];

  const comparisons = [
    { traditional: "Manual posting and guesswork", rundat: "Automated, AI-optimized posting" },
    { traditional: "Random followers and likes", rundat: "Targeted audience engagement" },
    { traditional: "Expensive agencies ($1000+/mo)", rundat: "Affordable AI-driven solution" },
    { traditional: "No analytics or insights", rundat: "Real-time actionable data" },
    { traditional: "Hours of daily work", rundat: "Set it and forget it automation" },
    { traditional: "Inconsistent posting schedule", rundat: "Always-on content delivery" }
  ];

  const audiences = [
    { icon: Sparkles, title: "Content Creators", description: "With talent but limited visibility" },
    { icon: Rocket, title: "Entrepreneurs", description: "Building personal or business brands" },
    { icon: Star, title: "Influencers", description: "Looking to scale faster" },
    { icon: Users, title: "Everyday Users", description: "Who want to look professional online" }
  ];

  const faqs = [
    {
      question: "Is Rundat.net safe for my account?",
      answer: "Absolutely. Rundat.net uses advanced safety protocols to ensure all automation appears natural. We maintain balanced engagement rates, avoid suspicious spikes, and follow platform guidelines. Thousands of users grow safely with us every day."
    },
    {
      question: "How quickly will I see results?",
      answer: "Most users see noticeable growth within the first week. Depending on your niche and settings, you can expect 100-500+ new engaged followers per month. Our analytics dashboard lets you track progress in real-time."
    },
    {
      question: "Do I need photography skills?",
      answer: "Not at all! Simply upload 3-5 casual photos of yourself, and our AI transforms them into professional, influencer-quality content. No expensive photoshoots or editing skills required."
    },
    {
      question: "Can I manage multiple accounts?",
      answer: "Yes! Rundat.net supports multiple social media accounts from a single dashboard. Perfect for managing personal brands, businesses, or client accounts."
    },
    {
      question: "What platforms does Rundat.net support?",
      answer: "We currently support Instagram with full automation features. Twitter/X, TikTok, and other platforms are on our roadmap and coming soon."
    },
    {
      question: "Can I cancel anytime?",
      answer: "Yes, you can cancel your subscription at any time with no questions asked. We believe in earning your business every month."
    }
  ];

  const stats = [
    { value: "10M+", label: "Posts Automated" },
    { value: "500K+", label: "Followers Generated" },
    { value: "98%", label: "Customer Satisfaction" },
    { value: "24/7", label: "Automation Uptime" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-purple-950/20 to-gray-950">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/80 backdrop-blur-lg border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/assets/logo.png" alt="Rundat.net" className="w-10 h-10 object-contain" />
            <span className="text-white font-bold text-xl">Rundat.net</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                Home
              </Button>
            </Link>
            <Link to="/">
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 rounded-full text-purple-300 text-sm mb-6">
            <Sparkles size={16} />
            AI-Powered Social Media Growth
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Transform Into a<br />
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(to right, #a855f7, #ec4899, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Professional Creator
            </span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-10">
            Rundat.net is your AI-powered growth platform that combines content creation, 
            smart automation, and real-time analytics — giving you more reach, more engagement, 
            and more visibility without expensive agencies or years of trial-and-error.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/">
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg">
                Start Growing Today
                <ArrowRight className="ml-2" size={20} />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-purple-500/50 text-white hover:bg-purple-500/20 px-8 py-6 text-lg">
              <Play className="mr-2" size={20} />
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="py-12 border-y border-purple-500/20 bg-purple-500/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div 
                  className="text-3xl md:text-4xl font-bold"
                  style={{ backgroundImage: 'linear-gradient(to right, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}
                >
                  {stat.value}
                </div>
                <div className="text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Is Rundat.net */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                What Is Rundat.net?
              </h2>
              <p className="text-gray-300 text-lg mb-6">
                Rundat.net is an AI-powered social media growth platform that helps everyday users 
                transform into professional-quality online creators and influencers.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Image size={20} className="text-purple-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">AI Content Generation</h4>
                    <p className="text-gray-400">Turn a few photos into polished influencer-style images</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center flex-shrink-0">
                    <Zap size={20} className="text-pink-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Smart Automation</h4>
                    <p className="text-gray-400">Post, engage, and grow your account automatically</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <BarChart3 size={20} className="text-purple-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Real-Time Analytics</h4>
                    <p className="text-gray-400">Track what works, measure growth, and optimize strategy</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-3xl blur-3xl"></div>
              <img 
                src="https://customer-assets.emergentagent.com/job_media-maestro-47/artifacts/rzo95b7n_ChatGPT%20Image%20Dec%2023%2C%202025%2C%2002_24_11%20PM.png" 
                alt="Rundat.net Dashboard" 
                className="relative rounded-2xl shadow-2xl shadow-purple-500/20 w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent via-purple-950/30 to-transparent">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Get started in minutes. No technical skills required.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-6xl font-bold text-purple-500/20 mb-4">{step.step}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
                {index < steps.length - 1 && (
                  <ChevronRight className="hidden md:block absolute top-8 -right-4 text-purple-500/30" size={32} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Core Features
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Everything you need to grow your social media presence, all in one platform.
            </p>
          </div>
          <div className="space-y-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="bg-gray-900/50 border border-purple-500/20 rounded-2xl p-8 hover:border-purple-500/40 transition-all"
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        <Icon size={28} className="text-purple-400" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                      <p className="text-gray-400 mb-4">{feature.description}</p>
                      <div className="grid sm:grid-cols-2 gap-3 mb-4">
                        {feature.details.map((detail, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <Check size={16} className="text-purple-400 flex-shrink-0" />
                            <span className="text-gray-300 text-sm">{detail}</span>
                          </div>
                        ))}
                      </div>
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 rounded-lg">
                        <Star size={16} className="text-purple-400" />
                        <span className="text-purple-300 text-sm font-medium">{feature.benefit}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Users Fail Section */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent via-red-950/10 to-transparent">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Why Most Users Fail to Grow
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Most social media users struggle because they lack:
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mb-12">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
              <Clock size={32} className="text-red-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold">Time to Post Consistently</h4>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
              <Image size={32} className="text-red-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold">High-Quality Content</h4>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
              <Target size={32} className="text-red-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold">Strategy for the Right Audience</h4>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
              <BarChart3 size={32} className="text-red-400 mx-auto mb-3" />
              <h4 className="text-white font-semibold">Insights to Know What Works</h4>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-8 border border-purple-500/30">
            <h3 className="text-2xl font-bold text-white mb-4">
              Rundat.net Solves All of These Problems
            </h3>
            <p className="text-gray-300">
              One platform. AI-powered. Set it up once and watch your audience grow.
            </p>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Rundat.net vs. Traditional Methods
            </h2>
          </div>
          <div className="bg-gray-900/50 rounded-2xl border border-purple-500/20 overflow-hidden">
            <div className="grid grid-cols-2 bg-purple-500/10">
              <div className="p-4 text-center font-semibold text-gray-300">Traditional Approach</div>
              <div className="p-4 text-center font-semibold text-purple-300">Rundat.net Advantage</div>
            </div>
            {comparisons.map((item, index) => (
              <div key={index} className="grid grid-cols-2 border-t border-purple-500/10">
                <div className="p-4 flex items-center gap-3 text-gray-400">
                  <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-red-400 text-xs">✕</span>
                  </div>
                  {item.traditional}
                </div>
                <div className="p-4 flex items-center gap-3 text-white bg-purple-500/5">
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Check size={14} className="text-green-400" />
                  </div>
                  {item.rundat}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent via-purple-950/30 to-transparent">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Who Is Rundat.net For?
            </h2>
            <p className="text-gray-400 text-lg">
              Perfect for anyone ready to level up their social media game
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {audiences.map((audience, index) => {
              const Icon = audience.icon;
              return (
                <div key={index} className="bg-gray-900/50 border border-purple-500/20 rounded-xl p-6 text-center hover:border-purple-500/40 transition-all">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-4">
                    <Icon size={28} className="text-purple-400" />
                  </div>
                  <h4 className="text-white font-semibold mb-2">{audience.title}</h4>
                  <p className="text-gray-400 text-sm">{audience.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index}
                className="bg-gray-900/50 border border-purple-500/20 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-6 flex items-center justify-between text-left"
                >
                  <span className="text-white font-medium pr-4">{faq.question}</span>
                  {openFaq === index ? (
                    <ChevronUp size={20} className="text-purple-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown size={20} className="text-purple-400 flex-shrink-0" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-6">
                    <p className="text-gray-400">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 rounded-3xl p-12 text-center border border-purple-500/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10"></div>
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Social Media?
              </h2>
              <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
                Join thousands of creators who are growing their audience on autopilot. 
                Start your free trial today — no credit card required.
              </p>
              <Link to="/">
                <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-10 py-6 text-lg">
                  Get Started Free
                  <Rocket className="ml-2" size={20} />
                </Button>
              </Link>
              <p className="text-gray-500 text-sm mt-4">
                No credit card required • Cancel anytime • 24/7 Support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-purple-500/20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/assets/logo.png" alt="Rundat.net" className="w-8 h-8 object-contain" />
              <span className="text-white font-bold">Rundat.net</span>
            </div>
            <div className="flex items-center gap-8 text-gray-400 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
            <p className="text-gray-500 text-sm">© 2025 Rundat.net. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LearnMore;
