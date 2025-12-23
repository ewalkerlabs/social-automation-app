import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { X, Loader2, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const LandingPage = ({ onLogin, API }) => {
  const [activeVideo, setActiveVideo] = useState(0);
  const [nextVideo, setNextVideo] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirm, setRegisterConfirm] = useState('');

  const videoRefs = useRef([]);
  
  const videos = [
    'https://customer-assets.emergentagent.com/job_media-maestro-47/artifacts/0mrx3lbu_d6c8cb70-04af-440a-9ad2-d6b33fe3fe3f.mp4',
    'https://customer-assets.emergentagent.com/job_media-maestro-47/artifacts/oc2vw43g_afe40520-f1b3-4557-8ac9-701d0a781dc5.mp4',
    'https://customer-assets.emergentagent.com/job_media-maestro-47/artifacts/lt036j59_e27bef58-c341-4f4f-9bba-977f58ad22de.mp4',
    'https://customer-assets.emergentagent.com/job_media-maestro-47/artifacts/mw4yapme_1befef8c-c402-4fcc-b7aa-7018745ec0bc.mp4',
    'https://customer-assets.emergentagent.com/job_media-maestro-47/artifacts/7s1em668_27f230e8-9b32-4854-8330-27a36b7c8d3e.mp4',
  ];

  useEffect(() => {
    // Start playing the first video
    if (videoRefs.current[0]) {
      videoRefs.current[0].play().catch(e => console.log('Autoplay prevented:', e));
    }
  }, []);

  const handleVideoEnd = (index) => {
    if (index === activeVideo) {
      const next = (activeVideo + 1) % videos.length;
      setNextVideo(next);
      setIsTransitioning(true);
      
      // Start playing next video
      if (videoRefs.current[next]) {
        videoRefs.current[next].currentTime = 0;
        videoRefs.current[next].play().catch(e => console.log('Play prevented:', e));
      }
      
      // After transition, update active video
      setTimeout(() => {
        setActiveVideo(next);
        setIsTransitioning(false);
      }, 600); // Match transition duration
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, {
        email: loginEmail,
        password: loginPassword
      });
      toast.success('Welcome back!');
      onLogin(response.data.access_token);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!registerEmail || !registerPassword || !registerConfirm) {
      toast.error('Please fill in all fields');
      return;
    }
    if (registerPassword !== registerConfirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (registerPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);
    try {
      await axios.post(`${API}/auth/register`, {
        email: registerEmail,
        password: registerPassword
      });
      toast.success('Account created! Please login.');
      setShowRegisterModal(false);
      setShowLoginModal(true);
      setLoginEmail(registerEmail);
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterConfirm('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const switchToRegister = () => {
    setShowLoginModal(false);
    setShowRegisterModal(true);
  };

  const switchToLogin = () => {
    setShowRegisterModal(false);
    setShowLoginModal(true);
  };

  const closeModals = () => {
    setShowLoginModal(false);
    setShowRegisterModal(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      {/* Video Background Container */}
      <div className="absolute inset-0 w-full h-full">
        {videos.map((video, index) => (
          <video
            key={index}
            ref={el => videoRefs.current[index] = el}
            src={video}
            muted
            playsInline
            onEnded={() => handleVideoEnd(index)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[600ms] ease-in-out ${
              index === activeVideo 
                ? 'opacity-100 z-10' 
                : index === nextVideo && isTransitioning 
                  ? 'opacity-100 z-20' 
                  : 'opacity-0 z-0'
            }`}
          />
        ))}
        
        {/* Purple Gradient Overlay */}
        <div className="absolute inset-0 z-30 bg-gradient-to-br from-purple-900/70 via-violet-900/50 to-fuchsia-900/60" />
        
        {/* Bottom Wave Overlay */}
        <div className="absolute bottom-0 left-0 right-0 z-30 h-32">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" preserveAspectRatio="none">
            <path d="M0 120L48 110C96 100 192 80 288 70C384 60 480 60 576 65C672 70 768 80 864 85C960 90 1056 90 1152 85C1248 80 1344 70 1392 65L1440 60V120H1392C1344 120 1248 120 1152 120C1056 120 960 120 864 120C768 120 672 120 576 120C480 120 384 120 288 120C192 120 96 120 48 120H0Z" fill="url(#wave-gradient)" fillOpacity="0.3"/>
            <defs>
              <linearGradient id="wave-gradient" x1="0" y1="0" x2="1440" y2="0">
                <stop stopColor="#7C3AED" />
                <stop offset="0.5" stopColor="#A855F7" />
                <stop offset="1" stopColor="#EC4899" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-40 min-h-screen flex flex-col">
        {/* Navigation */}
        <nav className="flex items-center justify-between px-6 md:px-12 py-6">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <span className="text-white font-bold text-xl">R</span>
            </div>
            <span className="text-white font-bold text-xl md:text-2xl tracking-tight">Rundat.net</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              className="text-white hover:bg-white/10"
              onClick={() => setShowLoginModal(true)}
            >
              Login
            </Button>
            <Button 
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0"
              onClick={() => setShowRegisterModal(true)}
            >
              Get Started
            </Button>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 tracking-tight">
            Rundat.net
          </h1>
          <p className="text-xl md:text-2xl lg:text-3xl text-purple-200 font-light mb-8 tracking-wide">
            Automate. Grow. Analyze.
          </p>
          <p className="text-base md:text-lg text-white/70 max-w-2xl mb-10">
            The ultimate social media automation platform. Grow your audience, engage your followers, and analyze your performance - all on autopilot.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg"
              onClick={() => setShowRegisterModal(true)}
            >
              Get Started Free
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg"
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="py-6 text-center">
          <p className="text-white/50 text-sm">© 2025 Rundat.net. All rights reserved.</p>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModals} />
          <div className="relative bg-gray-900/95 border border-purple-500/30 rounded-2xl p-8 w-full max-w-md shadow-2xl shadow-purple-500/20">
            <button 
              onClick={closeModals}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-2xl">R</span>
              </div>
              <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
              <p className="text-gray-400 mt-1">Sign in to your account</p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <Label htmlFor="login-email" className="text-gray-300">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>
              <div>
                <Label htmlFor="login-password" className="text-gray-300">Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-5"
              >
                {isLoading ? <Loader2 className="animate-spin" /> : 'Sign In'}
              </Button>
            </form>
            
            <p className="text-center text-gray-400 mt-6">
              Don't have an account?{' '}
              <button onClick={switchToRegister} className="text-purple-400 hover:text-purple-300 font-medium">
                Sign up
              </button>
            </p>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModals} />
          <div className="relative bg-gray-900/95 border border-purple-500/30 rounded-2xl p-8 w-full max-w-md shadow-2xl shadow-purple-500/20">
            <button 
              onClick={closeModals}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-2xl">R</span>
              </div>
              <h2 className="text-2xl font-bold text-white">Create Account</h2>
              <p className="text-gray-400 mt-1">Start your automation journey</p>
            </div>
            
            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <Label htmlFor="register-email" className="text-gray-300">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>
              <div>
                <Label htmlFor="register-password" className="text-gray-300">Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <Label htmlFor="register-confirm" className="text-gray-300">Confirm Password</Label>
                <Input
                  id="register-confirm"
                  type="password"
                  value={registerConfirm}
                  onChange={(e) => setRegisterConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
                />
              </div>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-5"
              >
                {isLoading ? <Loader2 className="animate-spin" /> : 'Create Account'}
              </Button>
            </form>
            
            <p className="text-center text-gray-400 mt-6">
              Already have an account?{' '}
              <button onClick={switchToLogin} className="text-purple-400 hover:text-purple-300 font-medium">
                Sign in
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
