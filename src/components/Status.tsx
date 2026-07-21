import React, { useState } from 'react';
import { UserProfile, GamificationState } from '../types';
import { BADGES } from '../data/staticData';
import { 
  Trophy, 
  Flame, 
  Award, 
  Lock, 
  CheckCircle2, 
  Sparkles, 
  TrendingUp,
  Star,
  Users,
  Zap,
  PenTool,
  Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StatusProps {
  user: UserProfile;
  gamification: GamificationState;
  allProfiles: UserProfile[];
  currentCityName?: string;
  showToast: (msg: string) => void;
}

export default function Status({
  user,
  gamification,
  allProfiles,
  currentCityName = "Lawton",
  showToast
}: StatusProps) {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'stats' | 'badges'>('leaderboard');

  // Define static top leaders
  const staticLeaders = [
    { name: "Victoria Queen", points: 10427, streak: 28, badgeText: "Sapphire Status 💙", badgeType: "sapphire", color: "#2563EB", letter: "V", isSelf: false },
    { name: "Clara Pulsipher", points: 5089, streak: 21, badgeText: "Topaz Status 💛", badgeType: "topaz", color: "#8B5CF6", letter: "C", isSelf: false },
    { name: "Lionel Vance", points: 2876, streak: 15, badgeText: "Topaz Status 💛", badgeType: "topaz", color: "#EAB308", letter: "L", isSelf: false },
    { name: "Sage Parker", points: 1654, streak: 12, badgeText: "Silver Status 🥈", badgeType: "silver", color: "#10B981", letter: "S", isSelf: false },
    { name: "Nathan Davis", points: 542, streak: 9, badgeText: "Silver Status 🥈", badgeType: "silver", color: "#06B6D4", letter: "N", isSelf: false },
    { name: "Elena Rostova", points: 398, streak: 7, badgeText: "Bronze Status 🟫", badgeType: "bronze", color: "#F97316", letter: "E", isSelf: false }
  ];

  // Determine current user's representative local badge based on points
  let userBadgeText = "Bronze Status 🟫";
  let userBadgeType = "bronze";
  if (gamification.total_points >= 100000) {
    userBadgeText = "Diamond Status 💎";
    userBadgeType = "diamond";
  } else if (gamification.total_points >= 25000) {
    userBadgeText = "Emerald Status 💚";
    userBadgeType = "emerald";
  } else if (gamification.total_points >= 10000) {
    userBadgeText = "Sapphire Status 💙";
    userBadgeType = "sapphire";
  } else if (gamification.total_points >= 2500) {
    userBadgeText = "Topaz Status 💛";
    userBadgeType = "topaz";
  } else if (gamification.total_points >= 500) {
    userBadgeText = "Silver Status 🥈";
    userBadgeType = "silver";
  }

  const currentUserRow = {
    name: `${user.username} (You)`,
    points: gamification.total_points,
    streak: gamification.login_streak,
    badgeText: userBadgeText,
    badgeType: userBadgeType,
    color: user.avatarColor || "#2563EB",
    letter: user.username.substring(0, 1).toUpperCase(),
    isSelf: true
  };

  // Build sorted list dynamically to insert the active user at their correct mathematical position
  const combinedList = [...staticLeaders];
  const userExistsIndex = combinedList.findIndex(l => l.name.startsWith(user.username));
  if (userExistsIndex === -1) {
    combinedList.push(currentUserRow);
  }
  
  const leaderboard = combinedList
    .sort((a, b) => b.points - a.points)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  // Calculate next badge milestone for Stats tab
  const sortedBadgesByPoints = [...BADGES].sort((a, b) => a.point_threshold - b.point_threshold);
  const nextBadge = sortedBadgesByPoints.find(b => gamification.total_points < b.point_threshold) || null;
  const prevBadge = [...sortedBadgesByPoints].reverse().find(b => gamification.total_points >= b.point_threshold) || sortedBadgesByPoints[0];
  
  const progressToNext = nextBadge 
    ? Math.min(100, Math.max(0, ((gamification.total_points - prevBadge.point_threshold) / (nextBadge.point_threshold - prevBadge.point_threshold)) * 100))
    : 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-left" id="status-dashboard-view">
      
      {/* Immersive Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0c0d1b] to-[#121326] border border-cyan-500/20 rounded-3xl p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#1D223B] border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-widest uppercase flex items-center gap-2">
                City Status Center
              </h2>
              <p className="text-xs text-gray-400 leading-tight mt-1">
                Monitor your contributor stats, milestone achievements, and community rank in <span className="text-cyan-400 font-bold">{currentCityName}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 bg-[#07080f] p-2 border border-gray-800 rounded-2xl">
            <div className="text-right">
              <span className="text-[9px] text-gray-500 font-bold uppercase block">YOUR VIBE BALANCE</span>
              <span className="text-sm font-black text-[#00D9FF]">{gamification.total_points} PTS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs navigation bar */}
      <div className="flex items-center gap-1.5 border-b border-gray-800 pb-2.5 overflow-x-auto scrollbar-none" id="status-tab-selector">
        {(['leaderboard', 'stats', 'badges'] as const).map((tab) => {
          const isActive = activeTab === tab;
          const label = tab === 'leaderboard' ? '🏆 Leaderboard' : tab === 'stats' ? '📊 Vibe Stats' : '🏅 Badges';
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-xs font-black rounded-xl transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20 scale-105'
                  : 'bg-[#121324] border border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Content pane */}
      <div className="min-h-[300px]" id="status-tabs-viewport">
        <AnimatePresence mode="wait">
          {activeTab === 'leaderboard' && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="px-1">
                <span className="text-[10px] text-cyan-400 font-black tracking-wider uppercase block">CITY LEADERS</span>
                <span className="text-xs text-gray-400 font-medium">Top contributors and high-vibe residents in {currentCityName}</span>
              </div>

              <div className="bg-[#0b0c15] border border-[#252A45] rounded-3xl p-3 sm:p-5 space-y-2">
                {leaderboard.map((row) => {
                  const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : null;
                  
                  return (
                    <div
                      key={row.name}
                      className={`flex items-center justify-between p-3.5 rounded-2xl transition-all ${
                        row.isSelf
                          ? 'bg-cyan-950/40 border-2 border-cyan-500/60 shadow-lg shadow-cyan-500/5'
                          : 'bg-[#121324]/50 border border-gray-800/80 hover:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Rank */}
                        <div className="w-8 h-8 flex items-center justify-center font-black text-xs shrink-0">
                          {medal ? (
                            <span className="text-2xl">{medal}</span>
                          ) : (
                            <span className="text-gray-500 font-mono text-sm">#{row.rank}</span>
                          )}
                        </div>

                        {/* Avatar */}
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0 shadow-md border border-white/10"
                          style={{ backgroundColor: row.color }}
                        >
                          {row.letter}
                        </div>

                        {/* Name & Badge */}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-xs font-black tracking-tight ${row.isSelf ? 'text-cyan-300' : 'text-gray-100'}`}>
                              @{row.name.replace(" (You)", "")}
                            </span>
                            {row.isSelf && (
                              <span className="bg-[#00D9FF] text-black text-[8px] px-1.5 py-0.2 rounded-full font-black uppercase tracking-widest animate-pulse">
                                You
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] text-gray-500 font-black uppercase tracking-wider block mt-1">
                            {row.badgeText}
                          </span>
                        </div>
                      </div>

                      {/* Score metrics */}
                      <div className="flex items-center gap-2.5">
                        {/* Daily Streak */}
                        <div className="flex items-center gap-1 bg-amber-950/30 border border-amber-900/40 rounded-lg px-2.5 py-1" title="Daily log-in streak">
                          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span className="text-[10px] font-black text-amber-500">{row.streak}d</span>
                        </div>

                        {/* Total Points */}
                        <div className="flex items-center gap-1 bg-cyan-950/30 border border-cyan-900/40 rounded-lg px-2.5 py-1" title="Total vibe points">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="text-[10px] font-black text-cyan-300">{row.points} pts</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="px-1">
                <span className="text-[10px] text-cyan-400 font-black tracking-wider uppercase block">MY VIBE STATS</span>
                <span className="text-xs text-gray-400 font-medium">Your personal contribution tracker in {currentCityName}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Score Card */}
                <div className="p-5 rounded-3xl bg-[#0b0c15] border border-[#252A45] space-y-4 shadow-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] text-gray-500 font-black uppercase tracking-wider">Total Contribution Score</span>
                      <h4 className="text-3xl font-black text-white mt-1.5">{gamification.total_points}</h4>
                      <p className="text-[10px] text-gray-400 font-semibold mt-1">Earned via feeds, trades, and community check-ins</p>
                    </div>
                    <div className="w-10 h-10 rounded-2xl bg-cyan-950/50 border border-cyan-800/40 flex items-center justify-center text-cyan-400 shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-800/80 grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[8px] text-gray-500 font-black uppercase tracking-wider block">Daily Streak</span>
                      <div className="flex items-center gap-1 mt-1">
                        <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="text-xs font-black text-white">{gamification.login_streak} days</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[8px] text-gray-500 font-black uppercase tracking-wider block">Status Tier</span>
                      <span className="text-[10px] font-black text-cyan-400 block mt-1.5 uppercase tracking-wide">
                        {userBadgeText}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Milestone Card */}
                <div className="p-5 rounded-3xl bg-[#0b0c15] border border-[#252A45] space-y-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] text-gray-500 font-black uppercase tracking-wider">Next Milestone Badge</span>
                        <h4 className="text-sm font-black text-gray-200 mt-1.5">
                          {nextBadge ? `Unlock: ${nextBadge.badge_name}` : 'Highest Milestone Unlocked!'}
                        </h4>
                      </div>
                      <div className="w-10 h-10 rounded-2xl bg-amber-950/50 border border-amber-900/40 flex items-center justify-center text-amber-500 shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                    </div>

                    {nextBadge ? (
                      <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                        Earn <strong className="text-white font-bold">{nextBadge.point_threshold - gamification.total_points}</strong> more points to claim the <strong>{nextBadge.badge_name}</strong> badge.
                      </p>
                    ) : (
                      <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">Superb! You've successfully completed all community reward milestones. 🏆</p>
                    )}
                  </div>

                  {nextBadge && (
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-[8px] text-gray-500 font-black">
                        <span className="uppercase tracking-wider">{prevBadge.badge_name}</span>
                        <span>{Math.round(progressToNext)}%</span>
                        <span className="uppercase tracking-wider">{nextBadge.badge_name}</span>
                      </div>
                      <div className="h-2 bg-gray-950 rounded-full overflow-hidden border border-gray-800">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 transition-all duration-300"
                          style={{ width: `${progressToNext}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Contributor tips */}
              <div className="bg-[#111632]/20 border border-gray-800/80 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
                <p className="text-xs text-gray-400 font-medium leading-relaxed">
                  Contribute to local streams, reports, marketplace listings, or secret confessions to boost your contribution points and climb the city rankings!
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'badges' && (
            <motion.div
              key="badges"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-end px-1">
                <div>
                  <span className="text-[10px] text-cyan-400 font-black tracking-wider uppercase block">COMMUNITY ACHIEVEMENT BADGES</span>
                  <span className="text-xs text-gray-400 font-medium">Unlocked as your contributor level progress threshold increases</span>
                </div>
                <span className="text-[10px] bg-cyan-950/50 border border-cyan-800/40 text-cyan-300 px-3 py-1 rounded-full font-black uppercase tracking-wider shrink-0">
                  Unlocked: {BADGES.filter(b => gamification.total_points >= b.point_threshold).length} / {BADGES.length}
                </span>
              </div>

              {/* Badges Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {BADGES.map((badge) => {
                  const isUnlocked = gamification.total_points >= badge.point_threshold;
                  
                  // Custom Badge Icons
                  const renderBadgeIcon = () => {
                    const iconClass = "w-5 h-5 text-white";
                    switch (badge.icon) {
                      case 'Star': return <Star className={iconClass} />;
                      case 'Shield': return <Shield className={iconClass} />;
                      case 'Zap': return <Zap className={iconClass} />;
                      case 'Award': return <Award className={iconClass} />;
                      case 'Trophy': return <Trophy className={iconClass} />;
                      case 'Sparkles': return <Sparkles className={iconClass} />;
                      default: return <Award className={iconClass} />;
                    }
                  };

                  return (
                    <div
                      key={badge.id}
                      className={`p-5 rounded-2xl border transition-all text-center flex flex-col items-center justify-between gap-4 relative ${
                        isUnlocked
                          ? 'bg-[#0b0c15] border-[#252A45] hover:border-cyan-500/40 shadow-md hover:scale-[1.02]'
                          : 'bg-[#121324]/25 border-gray-800/60 opacity-50'
                      }`}
                    >
                      {/* Badge Icon Coin */}
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg relative"
                        style={{ backgroundColor: isUnlocked ? badge.color : '#4B5563' }}
                      >
                        {renderBadgeIcon()}
                        
                        {!isUnlocked && (
                          <div className="absolute inset-0 bg-[#1F2937]/80 rounded-full flex items-center justify-center">
                            <Lock className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Badge Info */}
                      <div>
                        <h4 className="text-xs font-black text-white tracking-tight">{badge.badge_name}</h4>
                        <p className="text-[10px] text-gray-400 font-medium mt-1 leading-relaxed">{badge.description}</p>
                      </div>

                      {/* Status label */}
                      <div className="w-full">
                        {isUnlocked ? (
                          <span className="text-[8px] bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                            Unlocked ✓
                          </span>
                        ) : (
                          <span className="text-[8px] bg-gray-900 text-gray-500 px-2.5 py-0.5 rounded-full font-mono font-bold border border-gray-800">
                            Locked • {badge.point_threshold} pts
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
