import React from 'react';
import { 
  Zap, 
  ChevronRight, 
  X, 
  Sparkles,
  Trophy,
  Award,
  ShieldAlert,
  ArrowUp,
  Ban
} from 'lucide-react';
import { motion } from 'motion/react';

interface PaywallProps {
  isPremium: boolean;
  onUpgrade: () => void;
  onClose: () => void;
}

export default function Paywall({
  isPremium,
  onUpgrade,
  onClose
}: PaywallProps) {

  const benefits = [
    {
      text: "Ad-free experience",
      icon: <span className="text-base select-none">🚫</span>
    },
    {
      text: "Exclusive Premium badges",
      icon: <span className="text-base select-none">🏅</span>
    },
    {
      text: "Custom city themes",
      icon: <span className="text-base select-none">✨</span>
    },
    {
      text: "Double daily reward points",
      icon: <span className="text-base select-none">⚡</span>
    },
    {
      text: "Priority support",
      icon: <span className="text-base select-none">🔝</span>
    }
  ];

  return (
    <div className="max-w-md mx-auto space-y-5" id="premium-paywall-container">
      
      {/* 1. Header Area with Close Cross */}
      <div className="flex items-center justify-end px-1 shrink-0">
        <button
          id="close-premium-header-btn"
          onClick={onClose}
          className="p-2 bg-[#111632]/50 hover:bg-[#111632]/80 border border-gray-800/80 rounded-full text-gray-400 hover:text-white transition-all active:scale-90"
          title="Go back"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Main Title & Identity */}
      <div className="flex flex-col items-center text-center px-4">
        {isPremium ? (
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-400/20 select-none relative z-10">
              <Award className="w-10 h-10 stroke-[2.5]" />
            </div>
            <div className="absolute inset-0 rounded-full bg-amber-400/30 blur-xl animate-pulse" />
          </div>
        ) : (
          <div className="w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-400/80 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/5 animate-pulse select-none">
            <Zap className="w-9 h-9 fill-amber-400/20" />
          </div>
        )}

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-4" id="premium-main-headline">
          {isPremium ? "Premium VIP Member" : "Go Premium"}
        </h2>
        <p className="text-xs sm:text-sm text-gray-400 mt-2 max-w-sm leading-relaxed font-semibold">
          {isPremium 
            ? "Thank you for supporting CityVibe! You have unlocked all elite features." 
            : "Unlock the full CityVibe experience and dominate your local leaderboard."}
        </p>
      </div>

      {/* 3. Premium Status Indicator Banner */}
      {isPremium && (
        <div className="bg-gradient-to-r from-emerald-950 to-teal-900 border border-emerald-500/30 rounded-3xl p-5 text-center shadow-lg">
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-black px-3 py-1 rounded-full border border-emerald-500/20 tracking-wider uppercase mb-2">
            <Sparkles className="w-3 h-3 text-emerald-400 animate-spin duration-3000" />
            <span>Active Subscription</span>
          </div>
          <h3 className="text-sm font-extrabold text-white">You are currently a Premium Member!</h3>
          <p className="text-[11px] text-gray-400 font-medium leading-relaxed mt-1">
            Enjoy your doubled reward points, ad-free experience, unique status styles, and premium community badges. Keep showing off that vibe status!
          </p>
        </div>
      )}

      {/* 4. Benefits Group Box (Visible to both Free and Premium users as a reminder) */}
      <div className="bg-[#111632]/40 border border-gray-800/40 rounded-3xl p-5" id="premium-benefits-box">
        <h4 className="text-[10px] text-[#00D9FF] font-black tracking-widest uppercase mb-4">
          {isPremium ? "ALL THE BENEFITS YOU ARE CURRENTLY ENJOYING:" : "PREMIUM MEMBERSHIP BENEFITS:"}
        </h4>
        <ul className="space-y-4">
          {benefits.map((b, idx) => (
            <li key={idx} className="flex items-center justify-between gap-3 text-xs sm:text-sm text-white font-bold">
              <div className="flex items-center gap-3.5">
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  {b.icon}
                </div>
                <span>{b.text}</span>
              </div>
              {isPremium ? (
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Active
                </span>
              ) : (
                <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  VIP
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* 5. Upgrade Pricing Controls or Back to Feed button */}
      {!isPremium ? (
        <>
          {/* Pricing Buttons Grid */}
          <div className="space-y-3 pt-1" id="premium-options-selection">
            
            {/* Pro Monthly Button */}
            <button
              id="upgrade-monthly-card-btn"
              onClick={onUpgrade}
              className="w-full text-left bg-[#111632]/70 border border-gray-800 hover:border-[#00D9FF]/40 rounded-3xl p-5 flex items-center justify-between gap-4 transition-all active:scale-98 group cursor-pointer"
            >
              <div className="space-y-1 min-w-0">
                <span className="text-sm font-black text-white group-hover:text-[#00D9FF] transition-colors block">
                  Pro Monthly
                </span>
                <p className="text-[10px] text-gray-400 font-semibold leading-none">
                  Unlock Pro features, billed monthly.
                </p>
                <span className="text-[9px] text-gray-500 font-bold block pt-0.5">
                  (Preview only — no real charge.)
                </span>
              </div>
              <div className="shrink-0 text-right">
                <span className="text-base sm:text-lg font-black text-[#00D9FF]">
                  $4.99
                </span>
              </div>
            </button>

            {/* Pro Yearly Button (BEST VALUE - Solid Cyan color and Dark text) */}
            <button
              id="upgrade-yearly-card-btn"
              onClick={onUpgrade}
              className="w-full text-left bg-[#00D9FF] hover:bg-[#00D9FF]/90 rounded-3xl p-5 flex items-center justify-between gap-4 transition-all active:scale-98 shadow-xl shadow-[#00D9FF]/10 group cursor-pointer"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-black text-[#0A0F24] block">
                    Pro Yearly
                  </span>
                  <span className="bg-[#FF2D78] text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    Best Value
                  </span>
                </div>
                <p className="text-[10px] text-[#0A0F24]/80 font-semibold leading-none">
                  Unlock Pro features, billed yearly.
                </p>
                <span className="text-[9px] text-[#0A0F24]/60 font-bold block pt-0.5">
                  (Preview only — no real charge.)
                </span>
              </div>
              <div className="shrink-0 text-right">
                <span className="text-base sm:text-lg font-black text-[#0A0F24]">
                  $39.99
                </span>
              </div>
            </button>

          </div>

          {/* Simple back link */}
          <div className="text-center pt-2">
            <button
              id="cancel-paywall-footer-link"
              onClick={onClose}
              className="text-[10px] text-gray-500 hover:text-white font-black uppercase tracking-wider transition-colors"
            >
              Not now, keep basic version
            </button>
          </div>
        </>
      ) : (
        <div className="text-center pt-4">
          <button
            onClick={onClose}
            className="w-full bg-[#111632] hover:bg-gray-800 text-white font-black text-xs uppercase tracking-widest py-4 rounded-3xl transition-all border border-gray-800/80 hover:border-gray-700 hover:scale-[1.01] active:scale-[0.99] shadow-md"
          >
            Back to City Feed
          </button>
        </div>
      )}

    </div>
  );
}
