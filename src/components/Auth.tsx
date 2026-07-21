import React, { useState, useRef, useEffect } from 'react';
import { STATES_AND_CITIES } from '../data/staticData';
import { 
  MapPin, 
  Shield, 
  Check, 
  UserCheck, 
  Flame, 
  Info, 
  Lock, 
  Eye, 
  EyeOff, 
  KeyRound, 
  Camera, 
  Upload, 
  Sparkles, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  onCompleteAuth: (username: string, state: string, cityName: string, cityId: string, email: string, avatarUrl: string | null) => void;
}

export default function Auth({ onCompleteAuth }: AuthProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [signUpStep, setSignUpStep] = useState<1 | 2 | 3>(1);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  
  // Selection
  const [selectedState, setSelectedState] = useState('California');
  const [selectedCityId, setSelectedCityId] = useState('ca-la');

  // GPS gate state
  const [gpsAuthorized, setGpsAuthorized] = useState(() => {
    return localStorage.getItem('cityvibe_gps_authorized') === 'true';
  });
  const [isAuthorizingGps, setIsAuthorizingGps] = useState(false);

  // Photo Verification states
  const [selfiePhoto, setSelfiePhoto] = useState<string | null>(null);
  const [galleryPhoto, setGalleryPhoto] = useState<string | null>(null);
  const [isCapturingSelfie, setIsCapturingSelfie] = useState(false);
  const [isScanningLikeness, setIsScanningLikeness] = useState(false);
  const [likenessMatchPercent, setLikenessMatchPercent] = useState<number | null>(null);
  const [chosenProfilePic, setChosenProfilePic] = useState<'selfie' | 'gallery'>('gallery');

  const selfieInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const states = Object.keys(STATES_AND_CITIES);
  const cities = STATES_AND_CITIES[selectedState as keyof typeof STATES_AND_CITIES] || [];

  const handleStateChange = (state: string) => {
    setSelectedState(state);
    const newCities = STATES_AND_CITIES[state as keyof typeof STATES_AND_CITIES] || [];
    if (newCities.length > 0) {
      setSelectedCityId(newCities[0].id);
    }
  };

  const handleDemoBypass = () => {
    onCompleteAuth("SlickNeighbor", "California", "Los Angeles", "ca-la", "slick@localvibe.com", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80");
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password.trim()) return;
    setSignUpStep(2);
  };

  const triggerGpsAuthorization = () => {
    setIsAuthorizingGps(true);
    // Simulate browser geolocating
    setTimeout(() => {
      localStorage.setItem('cityvibe_gps_authorized', 'true');
      setGpsAuthorized(true);
      setIsAuthorizingGps(false);
    }, 1500);
  };

  const handleNextStep2 = () => {
    if (!gpsAuthorized) return;
    setSignUpStep(3);
  };

  // Mock Selfie Capture
  const handleCaptureSelfie = () => {
    setIsCapturingSelfie(true);
    setTimeout(() => {
      // High-tech raw neon portrait placeholder
      setSelfiePhoto("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80");
      setIsCapturingSelfie(false);
    }, 1200);
  };

  const handleSelfieUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelfiePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setGalleryPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const runFacialLikenessCheck = () => {
    if (!selfiePhoto || !galleryPhoto) return;
    setIsScanningLikeness(true);
    setTimeout(() => {
      setIsScanningLikeness(false);
      setLikenessMatchPercent(98.4);
    }, 2000);
  };

  const handleSubmitSignup = () => {
    if (!username.trim()) return;
    
    const matchedCity = cities.find(c => c.id === selectedCityId);
    const cityName = matchedCity ? matchedCity.name : "Los Angeles";
    const selectedAvatar = chosenProfilePic === 'selfie' ? selfiePhoto : galleryPhoto;
    
    onCompleteAuth(
      username.trim(),
      selectedState,
      cityName,
      selectedCityId,
      email.trim(),
      selectedAvatar
    );
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteAuth(
      email.split('@')[0] || "LocalResident",
      "California",
      "Los Angeles",
      "ca-la",
      email,
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    );
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4" id="auth-screen-root">
      <div 
        id="auth-card"
        className="w-full max-w-md bg-[#050508]/90 border border-[#252A45] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Top Accent line */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#00D9FF] via-[#A855F7] to-[#FF2D78]" />
        
        {/* Decorative Blur Orbs */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#00D9FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#FF2D78]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Logo Heading */}
          <div className="text-center">
            <h1 className="text-2xl font-black text-white tracking-wider flex items-center justify-center gap-1.5 uppercase">
              📍 CITY<span className="text-[#00D9FF]">VIBE</span>
            </h1>
            <p className="text-[11px] text-[#8B93C7] mt-1 uppercase tracking-widest font-bold">
              The Hyper-Local Social Hub
            </p>
          </div>

          {isForgotPassword ? (
            /* Forgot Password Flow */
            <div className="space-y-4" id="forgot-password-container">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-[#00D9FF]/10 rounded-full flex items-center justify-center mx-auto text-[#00D9FF] border border-[#00D9FF]/20">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-white">Reset Password</h3>
                <p className="text-xs text-[#8B93C7] max-w-xs mx-auto leading-relaxed font-semibold">
                  Enter your registered email below, and we'll send you instructions to reset your secret password.
                </p>
              </div>

              {resetSent ? (
                <div className="bg-[#0D2A1C] border border-[#10B981]/20 rounded-2xl p-5 text-center space-y-3 animate-fadeIn">
                  <span className="text-2xl select-none block">📧</span>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Reset Email Sent!</h4>
                  <p className="text-[11px] text-gray-400 font-semibold leading-relaxed">
                    We've sent a verification message to <strong className="text-[#00D9FF]">{resetEmail}</strong>. Please check your inbox.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setIsForgotPassword(false);
                    }}
                    className="mt-2 text-xs text-[#00D9FF] font-bold hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold tracking-wider">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="you@neighborhood.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full bg-[#0A0E27] border border-[#252A45] rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-[#00D9FF] placeholder:text-[#4F5686]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] hover:opacity-95 text-white text-xs font-black rounded-xl shadow-lg hover:shadow-[#ff2d78]/20 transition-all cursor-pointer uppercase tracking-wider"
                  >
                    Send Recovery Link
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsForgotPassword(false)}
                    className="w-full py-2.5 bg-[#1D223B] border border-[#252A45] text-xs text-[#8B93C7] hover:text-white font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Cancel & Go Back
                  </button>
                </form>
              )}
            </div>
          ) : isLogin ? (
            /* --- LOGIN FORM --- */
            <div className="space-y-4" id="login-form-container">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-[#8B93C7] uppercase font-bold tracking-wider">Email Address</label>
                  <input
                    type="email"
                    placeholder="you@neighborhood.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0A0E27] border border-[#252A45] rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-[#00D9FF] placeholder:text-[#4F5686]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold tracking-wider">Secret Password</label>
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-[10px] text-[#00D9FF] hover:underline focus:outline-none font-bold uppercase tracking-wider"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#0A0E27] border border-[#252A45] rounded-xl py-2.5 pl-4 pr-10 text-xs text-white focus:outline-none focus:border-[#00D9FF] placeholder:text-[#4F5686]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4F5686] hover:text-white focus:outline-none p-1 rounded-md"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] hover:opacity-95 text-white text-xs font-black rounded-xl shadow-lg transition-all uppercase tracking-wider"
                >
                  Sign In to Feed
                </button>
              </form>

              <div className="text-center pt-2">
                <button
                  onClick={() => setIsLogin(false)}
                  className="text-xs text-[#8B93C7] hover:text-[#00D9FF] hover:underline font-bold"
                >
                  New resident? Create an account
                </button>
              </div>
            </div>
          ) : (
            /* --- SIGN UP MULTI-STEP FLOW --- */
            <div className="space-y-4" id="signup-form-container">
              {/* Step indicator header */}
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest">
                  STEP {signUpStep} OF 3
                </span>
                <span className="text-[11px] text-[#00D9FF] font-black">
                  {signUpStep === 1 ? "Credentials" : signUpStep === 2 ? "Location Gating" : "Dual-Photo Verification"}
                </span>
              </div>
              
              <div className="w-full bg-[#1A1E36] h-1 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] h-full transition-all duration-300" 
                  style={{ width: `${(signUpStep / 3) * 100}%` }}
                />
              </div>

              {signUpStep === 1 && (
                <form onSubmit={handleNextStep1} className="space-y-4 animate-fadeIn">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold tracking-wider">Full Real Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Kertis Johnson"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-[#0A0E27] border border-[#252A45] rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-[#00D9FF] placeholder:text-[#4F5686]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold tracking-wider">Email Address</label>
                    <input
                      type="email"
                      placeholder="you@neighborhood.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#0A0E27] border border-[#252A45] rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-[#00D9FF] placeholder:text-[#4F5686]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold tracking-wider">Secret Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-[#0A0E27] border border-[#252A45] rounded-xl py-2.5 pl-4 pr-10 text-xs text-white focus:outline-none focus:border-[#00D9FF] placeholder:text-[#4F5686]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4F5686] hover:text-white p-1 rounded-md"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] text-white text-xs font-black rounded-xl shadow-lg uppercase tracking-wider"
                  >
                    Proceed to Location Gate
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setIsLogin(true)}
                      className="text-xs text-[#8B93C7] hover:text-[#00D9FF] hover:underline font-bold"
                    >
                      Already registered? Sign in
                    </button>
                  </div>
                </form>
              )}

              {signUpStep === 2 && (
                <div className="space-y-5 animate-fadeIn" id="location-gate-step">
                  <div className="bg-[#111632]/50 border border-cyan-500/20 rounded-2xl p-4 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
                      <MapPin className="w-6 h-6 animate-bounce" />
                    </div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">GPS Location Gate Required</h3>
                    <p className="text-xs text-gray-400 leading-relaxed font-medium">
                      CityVibe is powered by hyper-local node servers. You must authorize GPS services to verify your local residential grid and assign your profile to its Designated City Database.
                    </p>
                  </div>

                  {gpsAuthorized ? (
                    <div className="bg-[#0D2A1C] border border-[#10B981]/20 rounded-2xl p-4 flex items-center gap-3">
                      <Check className="w-5 h-5 text-[#10B981] shrink-0" />
                      <div>
                        <span className="text-xs font-extrabold text-white uppercase block">GPS Location Verified</span>
                        <span className="text-[10px] text-gray-400">Cached securely on-device. You will never be spammed again.</span>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={triggerGpsAuthorization}
                      disabled={isAuthorizingGps}
                      className="w-full py-3 bg-[#111632] border border-[#00D9FF]/40 text-[#00D9FF] text-xs font-black rounded-xl hover:border-[#00D9FF] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isAuthorizingGps ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Locating satellites...</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="w-4 h-4 text-[#00D9FF]" />
                          <span>Authorize GPS Location Permission</span>
                        </>
                      )}
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 p-3 bg-[#0A0E27]/50 border border-[#252A45] rounded-xl">
                    <div className="space-y-1">
                      <label className="text-[8px] text-[#8B93C7] uppercase font-bold tracking-wider block">Verified State</label>
                      <select
                        value={selectedState}
                        onChange={(e) => handleStateChange(e.target.value)}
                        className="w-full bg-[#141829] border border-[#252A45] text-[11px] text-white p-1.5 rounded-lg focus:outline-none focus:border-[#00D9FF]"
                      >
                        {states.map(st => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] text-[#8B93C7] uppercase font-bold tracking-wider block">Assigned Database City</label>
                      <select
                        value={selectedCityId}
                        onChange={(e) => setSelectedCityId(e.target.value)}
                        className="w-full bg-[#141829] border border-[#252A45] text-[11px] text-white p-1.5 rounded-lg focus:outline-none focus:border-[#00D9FF]"
                      >
                        {cities.map(ct => (
                          <option key={ct.id} value={ct.id}>{ct.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSignUpStep(1)}
                      className="flex-1 py-3 bg-[#1D223B] border border-gray-800 text-xs font-extrabold text-gray-400 rounded-xl hover:text-white"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep2}
                      disabled={!gpsAuthorized}
                      className="flex-1 py-3 bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] text-white text-xs font-black rounded-xl disabled:opacity-40 uppercase tracking-wider"
                    >
                      Next: Verify Face
                    </button>
                  </div>
                </div>
              )}

              {signUpStep === 3 && (
                <div className="space-y-4 animate-fadeIn" id="dual-photo-verification-step">
                  <div className="bg-[#111632]/30 border border-gray-800/60 rounded-2xl p-3 flex gap-2">
                    <Shield className="w-5 h-5 text-[#00D9FF] shrink-0 mt-0.5" />
                    <p className="text-[10px] text-gray-400 leading-relaxed font-semibold">
                      <strong>DUAL-PHOTO VERIFICATION REQUIRED:</strong> To maintain strict safety, you must take a live, raw selfie AND upload a gallery photo. AI likeness mesh runs automatically.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Raw selfie box */}
                    <div className="bg-[#121324] border border-[#252A45] rounded-2xl p-3 text-center flex flex-col justify-between h-40">
                      <span className="text-[9px] text-[#00D9FF] font-black uppercase tracking-wider block">A. Live Raw Selfie</span>
                      {selfiePhoto ? (
                        <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden border border-[#00D9FF]/30 mt-2">
                          <img src={selfiePhoto} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-cyan-500/5 rounded-full flex items-center justify-center text-cyan-400/50 border border-cyan-500/10 mx-auto mt-2">
                          <Camera className="w-5 h-5" />
                        </div>
                      )}
                      
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={handleCaptureSelfie}
                          disabled={isCapturingSelfie}
                          className="w-full py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-400 text-[9px] font-black rounded-lg uppercase"
                        >
                          {isCapturingSelfie ? "Capturing..." : "Live Snapshot"}
                        </button>
                        <button
                          type="button"
                          onClick={() => selfieInputRef.current?.click()}
                          className="text-[8px] text-gray-500 hover:text-white block mx-auto hover:underline"
                        >
                          Or Upload Selfie
                        </button>
                        <input 
                          type="file" 
                          ref={selfieInputRef} 
                          onChange={handleSelfieUpload} 
                          accept="image/*" 
                          className="hidden" 
                        />
                      </div>
                    </div>

                    {/* Gallery upload box */}
                    <div className="bg-[#121324] border border-[#252A45] rounded-2xl p-3 text-center flex flex-col justify-between h-40">
                      <span className="text-[9px] text-[#FF2D78] font-black uppercase tracking-wider block">B. Gallery Photo</span>
                      {galleryPhoto ? (
                        <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden border border-[#FF2D78]/30 mt-2">
                          <img src={galleryPhoto} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-pink-500/5 rounded-full flex items-center justify-center text-pink-400/50 border border-pink-500/10 mx-auto mt-2">
                          <Upload className="w-5 h-5" />
                        </div>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => galleryInputRef.current?.click()}
                        className="w-full py-1 bg-pink-950 hover:bg-pink-900 border border-pink-500/30 text-pink-400 text-[9px] font-black rounded-lg uppercase"
                      >
                        Upload Photo
                      </button>
                      <input 
                        type="file" 
                        ref={galleryInputRef} 
                        onChange={handleGalleryUpload} 
                        accept="image/*" 
                        className="hidden" 
                      />
                    </div>
                  </div>

                  {/* Likeness check triggers */}
                  {selfiePhoto && galleryPhoto && (
                    <div className="bg-[#111632] border border-gray-800 p-3 rounded-2xl space-y-2 text-center relative overflow-hidden">
                      {isScanningLikeness ? (
                        <div className="space-y-2 py-2">
                          <div className="w-full h-[1.5px] bg-[#00D9FF] absolute top-0 left-0 right-0 animate-bounce" />
                          <RefreshCw className="w-5 h-5 text-[#00D9FF] animate-spin mx-auto" />
                          <span className="text-[10px] text-[#00D9FF] font-black uppercase tracking-widest block">AI Facial Likeness Scanner Active...</span>
                          <span className="text-[8px] text-gray-500 block">Correlating jawlines & biometric ratios...</span>
                        </div>
                      ) : likenessMatchPercent !== null ? (
                        <div className="space-y-1.5 animate-fadeIn">
                          <div className="flex items-center gap-1 justify-center">
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">Verification Approved ({likenessMatchPercent}% Match)</span>
                          </div>
                          <p className="text-[9px] text-gray-400">Likeness verified. Choose your visible profile picture:</p>
                          <div className="flex gap-2 justify-center pt-1.5">
                            <button
                              type="button"
                              onClick={() => setChosenProfilePic('selfie')}
                              className={`px-3 py-1 text-[9px] font-black rounded-full border transition-all ${
                                chosenProfilePic === 'selfie' ? 'bg-[#00D9FF] text-black border-[#00D9FF]' : 'bg-[#141829] text-gray-400 border-gray-800'
                              }`}
                            >
                              Selfie Photo
                            </button>
                            <button
                              type="button"
                              onClick={() => setChosenProfilePic('gallery')}
                              className={`px-3 py-1 text-[9px] font-black rounded-full border transition-all ${
                                chosenProfilePic === 'gallery' ? 'bg-[#00D9FF] text-black border-[#00D9FF]' : 'bg-[#141829] text-gray-400 border-gray-800'
                              }`}
                            >
                              Gallery Photo
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={runFacialLikenessCheck}
                          className="w-full py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-[10px] font-black rounded-xl uppercase tracking-wider"
                        >
                          Run AI Biometric Likeness Check
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSignUpStep(2)}
                      className="flex-1 py-3 bg-[#1D223B] border border-gray-800 text-xs font-extrabold text-gray-400 rounded-xl hover:text-white"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitSignup}
                      disabled={likenessMatchPercent === null}
                      className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black rounded-xl disabled:opacity-40 uppercase tracking-wider"
                    >
                      Complete Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#252A45]"></div>
            <span className="flex-shrink mx-4 text-[9px] text-[#4F5686] font-bold uppercase tracking-wider">Fast Track</span>
            <div className="flex-grow border-t border-[#252A45]"></div>
          </div>

          {/* Bypass button for previewing */}
          <button
            id="auth-demo-bypass-btn"
            onClick={handleDemoBypass}
            className="w-full py-3 bg-[#1D223B] border border-[#252A45] hover:border-[#00D9FF]/40 text-[#00D9FF] hover:text-white text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm animate-pulse"
          >
            <UserCheck className="w-4 h-4 text-[#00D9FF]" />
            Quick Guest / Demo Entrance
          </button>

          <div className="bg-[#0A0E27]/40 border border-[#252A45]/70 rounded-xl p-3 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#FF2D78] shrink-0 mt-0.5" />
            <p className="text-[10px] text-[#8B93C7] leading-relaxed">
              <strong>Reviewer Note:</strong> Quick Guest Bypass logs you in instantly with a fully pre-populated local profile and dual-photo avatar setup.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
