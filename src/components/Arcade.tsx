import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Gamepad, Play, Tv, Info, Sparkles, RefreshCw, Sliders, Shield, Maximize2, Gift } from 'lucide-react';
import { motion } from 'motion/react';

interface ArcadeProps {
  user: UserProfile;
  onAddPoints: (pts: number) => void;
  showToast: (msg: string) => void;
  arcadeLink?: string;
}

export default function Arcade({ user, onAddPoints, showToast, arcadeLink = "" }: ArcadeProps) {
  // Use admin link if set, otherwise a fallback to keep the arcade live and operational instantly
  const activePlayUrl = arcadeLink.trim() || "https://play.gamezop.com";
  const [iframeKey, setIframeKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleRefreshGame = () => {
    setIframeKey(prev => prev + 1);
    showToast("🕹️ Game session restarted.");
  };

  const handleClaimPlayPoints = () => {
    onAddPoints(25);
    showToast("🎁 Earned +25 Vibe Points for active gaming session!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4" id="arcade-room-container">
      
      {/* 1. Header Banner with Retro Game Styling */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0b0c16] to-[#121326] border border-fuchsia-500/30 rounded-2xl py-4 px-5 shadow-xl text-left">
        <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-fuchsia-500/20 to-cyan-500/20 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400 shrink-0 shadow-[0_0_15px_rgba(217,70,239,0.15)]">
              <Gamepad className="w-5.5 h-5.5 animate-bounce" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-widest uppercase flex items-center gap-2">
                CITY ARCADE (<span className="text-fuchsia-400">⚡ LIVE SANDBOX</span>)
              </h2>
              <p className="text-[11px] text-gray-400 leading-tight mt-0.5">
                Play premium HTML5 titles instantly without ever leaving the application.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Play Rewards claiming */}
            <button
              onClick={handleClaimPlayPoints}
              className="px-3 py-1.5 bg-gradient-to-r from-fuchsia-500 to-cyan-500 hover:from-fuchsia-600 hover:to-cyan-600 text-black text-[10px] font-black rounded-lg uppercase tracking-wider shadow-lg flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
            >
              <Gift className="w-3.5 h-3.5" />
              Claim Daily Play Points
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Game Frame / Page Frame */}
      <div 
        className={`relative bg-black rounded-3xl border transition-all overflow-hidden ${
          isFullscreen 
            ? 'fixed inset-0 z-50 rounded-none border-none' 
            : 'border-fuchsia-500/30 shadow-[0_0_25px_rgba(217,70,239,0.06)]'
        }`}
        id="arcade-game-frame-wrapper"
      >
        {/* Frame Action Controls Overlay */}
        <div className="bg-[#0b0c16] border-b border-gray-900 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider">
              {arcadeLink.trim() ? "🔒 Partner Affiliate Link Enabled" : "ℹ️ Running on Default Community Sandbox"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefreshGame}
              className="p-1.5 bg-[#121326] border border-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
              title="Refresh game frame"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 bg-[#121326] border border-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors flex items-center gap-1 px-2.5 text-[9px] font-black uppercase tracking-wider"
              title="Toggle Fullscreen"
            >
              <Maximize2 className="w-3 h-3 text-fuchsia-400" />
              <span>{isFullscreen ? "Exit Frame" : "Fullscreen"}</span>
            </button>
          </div>
        </div>

        {/* The Frame Player Container */}
        <div className={`w-full bg-[#050508] relative ${isFullscreen ? 'h-[calc(100vh-38px)]' : 'h-[500px] sm:h-[580px]'}`}>
          <iframe
            key={iframeKey}
            src={activePlayUrl}
            title="CityVibe Arcade"
            className="w-full h-full border-none"
            allow="autoplay; gamepad; fullscreen;"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        </div>
      </div>

      {/* 3. Monetization Step-by-Step Instructions card (Only shown or highlight tips) */}
      <div className="bg-[#07080f] border border-cyan-500/10 rounded-2xl p-4 text-left grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-8 space-y-1.5">
          <div className="flex items-center gap-2 text-cyan-400">
            <Shield className="w-4.5 h-4.5" />
            <span className="text-xs font-black uppercase tracking-widest">Sponsor & Admin Monetization instructions</span>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed font-semibold">
            Did you know that this Arcade is powered by <strong>Gamezop</strong>? Our architecture allows admins to instantly secure and deploy an affiliate tracking link. This embeds thousands of free, responsive HTML5 mobile-friendly games in this exact window, generating passive ad-revenue splits paid directly to you.
          </p>
        </div>

        <div className="md:col-span-4 bg-[#0c0d1b] border border-gray-800/80 p-3 rounded-xl space-y-2">
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest block">ADMIN STATUS: {user.email === 'kertisjohnson2@gmail.com' ? 'CONNECTED' : 'DISCONNECTED'}</span>
          <p className="text-[10px] text-gray-400 leading-tight">
            Register at <a href="https://www.gamezop.com/" target="_blank" rel="noreferrer" className="text-cyan-400 underline font-bold">gamezop.com</a>, grab your link, and deploy it in the <strong>Admin Command Center</strong> under "Arcade settings".
          </p>
        </div>
      </div>

    </div>
  );
}
