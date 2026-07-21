import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  Flame, 
  Sparkles, 
  Lock, 
  Megaphone,
  Coins,
  Shield,
  Zap,
  Star,
  Users,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Gem
} from 'lucide-react';

interface GamificationDashboardProps {
  points: number;
  loginStreak: number;
  gemstoneRank: string;
  gemstoneColor: string;
  nextRank: string;
  pointsToNext: number;
  progressPercent: number;
  activeListingsCount: number;
  activeConfessionsCount: number;
  expensesCount: number;
  isPremium: boolean;
}

export default function GamificationDashboard({
  points,
  loginStreak,
  gemstoneRank,
  gemstoneColor,
  nextRank,
  pointsToNext,
  progressPercent,
  activeListingsCount,
  activeConfessionsCount,
  expensesCount,
  isPremium
}: GamificationDashboardProps) {
  const [activeCategory, setActiveCategory] = useState<'milestones' | 'gemstones'>('milestones');

  // Define action-based milestone badges
  const milestoneBadges = [
    { 
      id: 'm1', 
      title: 'Local Master', 
      desc: 'Earn 200+ points',
      icon: '👑', 
      unlocked: points >= 200, 
      color: 'from-amber-400 to-yellow-600',
      requirement: 'Earn 200 points in the city matrix'
    },
    { 
      id: 'm2', 
      title: 'Secret-Keeper', 
      desc: 'Post an anonymous confession',
      icon: '🤫', 
      unlocked: activeConfessionsCount > 0, 
      color: 'from-purple-500 to-indigo-700',
      requirement: 'Share an anonymous secret on the feed'
    },
    { 
      id: 'm3', 
      title: 'Barterer', 
      desc: 'List an item on Marketplace',
      icon: '🤝', 
      unlocked: activeListingsCount > 0, 
      color: 'from-emerald-400 to-teal-600',
      requirement: 'Create a local marketplace listing'
    },
    { 
      id: 'm4', 
      title: 'Sponsor VIP', 
      desc: 'Support the city network',
      icon: '💎', 
      unlocked: isPremium, 
      color: 'from-[#00D9FF] to-blue-600',
      requirement: 'Unlock Sponsor status'
    },
    { 
      id: 'm5', 
      title: 'Verified Citizen', 
      desc: 'Passed biometrics scan',
      icon: '🛡️', 
      unlocked: true, 
      color: 'from-cyan-400 to-[#FF2D78]',
      requirement: 'Maintain profile face verification'
    },
    { 
      id: 'm6', 
      title: 'Budget Guardian', 
      desc: 'Track local city spend',
      icon: '💵', 
      unlocked: expensesCount > 0, 
      color: 'from-pink-500 to-rose-600',
      requirement: 'Log a neighborhood expense item'
    }
  ];

  // Define points-based Gemstone progression ranks
  const gemstoneRanks = [
    { name: 'Bronze', threshold: 0, color: '#B45309', icon: '🟫', desc: 'Starting citizen level' },
    { name: 'Silver', threshold: 500, color: '#9CA3AF', icon: '🥈', desc: 'Active local contributor' },
    { name: 'Topaz', threshold: 2500, color: '#F59E0B', icon: '💛', desc: 'Prominent citizen guide' },
    { name: 'Sapphire', threshold: 10000, color: '#2563EB', icon: '💙', desc: 'Distinguished neighborhood legend' },
    { name: 'Emerald', threshold: 25000, color: '#10B981', icon: '💚', desc: 'High-command status' },
    { name: 'Diamond', threshold: 100000, color: '#B9E8EA', icon: '💎', desc: 'Ultimate city VIP master' }
  ];

  const totalBadgesUnlocked = milestoneBadges.filter(b => b.unlocked).length + gemstoneRanks.filter(g => points >= g.threshold).length;
  const totalBadgesCount = milestoneBadges.length + gemstoneRanks.length;

  return (
    <div className="space-y-6" id="gamification-dashboard-root">
      
      {/* Dynamic Header Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Total Points & Gemstone Rank Progress Bar */}
        <div 
          id="g-dashboard-pts-card"
          className="bg-[#111632]/50 border border-gray-800/60 rounded-3xl p-5 flex flex-col justify-between h-48 relative overflow-hidden backdrop-blur-md shadow-lg"
        >
          {/* Subtle neon glowing accent background */}
          <div 
            className="absolute -right-10 -bottom-10 w-24 h-24 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ backgroundColor: gemstoneColor }}
          />

          <div className="flex items-center justify-between">
            <span className="text-[10px] text-cyan-400 font-extrabold tracking-widest uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              CITY WALLET & GEMSTONE
            </span>
            <span className="text-[10px] bg-cyan-950/40 text-[#00D9FF] border border-cyan-500/25 px-2.5 py-0.5 rounded-full font-black">
              LIVE MULTIPLIER
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-black text-white tracking-tight">{points.toLocaleString()}</span>
              <span className="text-xs text-gray-500 font-black uppercase tracking-wider">PTS</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs text-gray-400 font-bold">Gemstone Level:</span>
              <span className="text-xs font-black px-2 py-0.5 rounded-md text-white border" style={{ backgroundColor: `${gemstoneColor}25`, borderColor: gemstoneColor, color: gemstoneColor }}>
                {gemstoneRank}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[9px] text-gray-400 font-bold uppercase tracking-wider">
              <span>Next Milestone: {nextRank}</span>
              <span className="font-mono text-[#00D9FF]">
                {pointsToNext > 0 ? `${pointsToNext.toLocaleString()} PTS TO GO` : 'MAX RANK'}
              </span>
            </div>
            <div className="w-full bg-[#050508]/80 h-2.5 rounded-full overflow-hidden border border-gray-800/80 p-[1px]">
              <motion.div 
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{ backgroundColor: gemstoneColor }}
              />
            </div>
          </div>
        </div>

        {/* Check-In Streak & Multiplier Status */}
        <div 
          id="g-dashboard-streak-card"
          className="bg-[#111632]/50 border border-gray-800/60 rounded-3xl p-5 flex flex-col justify-between h-48 relative overflow-hidden backdrop-blur-md shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-amber-500 font-extrabold tracking-widest uppercase flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 fill-amber-500/10" />
              RESIDENT STREAK ENGAGEMENT
            </span>
            <span className="text-[10px] bg-amber-950/40 text-amber-500 border border-amber-500/25 px-2.5 py-0.5 rounded-full font-black animate-pulse">
              ACTIVE
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-2xl shadow-md shadow-amber-500/10">
              🔥
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-white tracking-tight">{loginStreak}</span>
                <span className="text-xs text-gray-500 font-black uppercase">Days</span>
              </div>
              <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider mt-0.5">Consecutive City Log-ins</span>
            </div>
          </div>

          <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
            Daily logs and check-ins safeguard your streak matrix. Log an expense or post down in the feeds tomorrow to add multiplier gains!
          </p>
        </div>

      </div>

      {/* Badges Display Area Header */}
      <div className="bg-[#111632]/30 border border-gray-800/50 rounded-3xl p-6 space-y-6 shadow-inner" id="g-dashboard-badges-section">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-800/60 pb-4">
          <div className="text-left">
            <h3 className="text-sm font-black text-white tracking-wider uppercase flex items-center gap-1.5">
              <Award className="w-4 h-4 text-purple-400" />
              CITIZENSHIP VERIFICATION VAULT
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Unlock prestige level badges based on points and live city activities.</p>
          </div>

          {/* Sub-Tabs Selector */}
          <div className="flex items-center bg-[#050508]/60 p-1 rounded-xl border border-gray-800/60" id="badge-type-tabs">
            <button
              onClick={() => setActiveCategory('milestones')}
              className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all ${
                activeCategory === 'milestones'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Milestones ({milestoneBadges.filter(b => b.unlocked).length})
            </button>
            <button
              onClick={() => setActiveCategory('gemstones')}
              className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all ${
                activeCategory === 'gemstones'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Tiers ({gemstoneRanks.filter(g => points >= g.threshold).length})
            </button>
          </div>
        </div>

        {/* Dynamic Display Grid */}
        <AnimatePresence mode="wait">
          {activeCategory === 'milestones' ? (
            <motion.div
              key="milestones-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left"
              id="milestones-badges-grid"
            >
              {milestoneBadges.map((badge) => (
                <div 
                  key={badge.id}
                  className={`p-4 rounded-2xl border transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] ${
                    badge.unlocked 
                      ? 'bg-gradient-to-b from-[#111632]/60 to-[#0c0f24]/80 border-purple-500/35 hover:border-purple-500/60 shadow-md hover:shadow-purple-500/5' 
                      : 'bg-[#050508]/40 border-gray-900 text-gray-600 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`text-2xl filter ${badge.unlocked ? 'drop-shadow-lg' : 'grayscale brightness-50'}`}>
                      {badge.icon}
                    </span>
                    {badge.unlocked ? (
                      <span className="text-[8px] bg-purple-950/40 text-purple-400 border border-purple-500/25 px-1.5 py-0.2 rounded-md font-black uppercase tracking-wider">
                        Active
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-gray-700" />
                    )}
                  </div>

                  <div className="mt-2 space-y-0.5">
                    <h4 className={`text-xs font-black uppercase tracking-wide truncate ${badge.unlocked ? 'text-white' : 'text-gray-500'}`}>
                      {badge.title}
                    </h4>
                    <p className={`text-[9px] font-semibold leading-tight line-clamp-2 ${badge.unlocked ? 'text-gray-400' : 'text-gray-600'}`}>
                      {badge.desc}
                    </p>
                  </div>

                  {/* Micro Tooltip Info */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#050508] border border-gray-800 text-[9px] font-bold text-gray-300 p-2 rounded-xl whitespace-nowrap z-40 shadow-xl transition-all">
                    {badge.unlocked ? `✅ Unlocked: ${badge.requirement}` : `🔒 Unlock: ${badge.requirement}`}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="gemstones-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left"
              id="gemstones-badges-grid"
            >
              {gemstoneRanks.map((rank) => {
                const isRankUnlocked = points >= rank.threshold;
                return (
                  <div 
                    key={rank.name}
                    className={`p-4 rounded-2xl border transition-all duration-300 relative group flex flex-col justify-between min-h-[110px] ${
                      isRankUnlocked 
                        ? 'bg-gradient-to-b from-[#111632]/60 to-[#0c0f24]/80 border-cyan-500/35 hover:border-cyan-500/60 shadow-md hover:shadow-cyan-500/5' 
                        : 'bg-[#050508]/40 border-gray-900 text-gray-600 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-xl">
                        {rank.icon}
                      </span>
                      {isRankUnlocked ? (
                        <span 
                          className="text-[8px] border px-1.5 py-0.2 rounded-md font-black uppercase tracking-wider"
                          style={{ backgroundColor: `${rank.color}15`, borderColor: rank.color, color: rank.color }}
                        >
                          Unlocked
                        </span>
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-gray-700" />
                      )}
                    </div>

                    <div className="mt-2 space-y-0.5">
                      <h4 className={`text-xs font-black uppercase tracking-wide truncate ${isRankUnlocked ? 'text-white' : 'text-gray-500'}`}>
                        {rank.name} Tier
                      </h4>
                      <p className={`text-[9px] font-semibold leading-tight line-clamp-2 ${isRankUnlocked ? 'text-gray-400' : 'text-gray-600'}`}>
                        {rank.desc}
                      </p>
                    </div>

                    {/* Micro Tooltip Info */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#050508] border border-gray-800 text-[9px] font-bold text-gray-300 p-2 rounded-xl whitespace-nowrap z-40 shadow-xl transition-all">
                      {isRankUnlocked ? `✅ Achieved: ${rank.threshold.toLocaleString()} PTS threshold met!` : `🔒 Requires ${rank.threshold.toLocaleString()} PTS`}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Progress Insights bar */}
        <div className="pt-2 border-t border-gray-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[10px] text-gray-400">
          <div className="flex items-center gap-1.5 font-semibold text-left">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Unlocked <strong className="text-white font-black">{totalBadgesUnlocked} / {totalBadgesCount}</strong> total prestige items across the network.</span>
          </div>
          <span className="text-gray-500 font-bold uppercase tracking-wider block text-left sm:text-right">
            Level Multiplier Level: {(1 + (totalBadgesUnlocked * 0.1)).toFixed(1)}x
          </span>
        </div>
      </div>

    </div>
  );
}
