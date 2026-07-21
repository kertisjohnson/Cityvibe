import React from 'react';
import { motion } from 'motion/react';
import { X, MapPin, Sparkles, Shield, User, Award, Flame } from 'lucide-react';
import ChatIcon from './ChatIcon';
import { UserProfile, Post } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  username: string;
  currentUser: UserProfile;
  allProfiles: UserProfile[];
  allPosts: Post[];
  onStartDirectChat: (userId: string, username: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export default function UserProfileModal({
  isOpen,
  onClose,
  userId,
  username,
  currentUser,
  allProfiles,
  allPosts,
  onStartDirectChat,
  onNavigateToTab
}: UserProfileModalProps) {
  if (!isOpen) return null;

  // Find targeted user profile or create a default mockup one if not present
  const profile = allProfiles.find(p => p.userId === userId) || {
    userId,
    username,
    bio: "Cruising through local vibes. Fostering a great helpful neighborhood!",
    avatarColor: '#3B82F6',
    avatar_url: null,
    city_name: 'Metro Vibe',
    state: 'CA',
    email: '',
    onboardingComplete: true
  };

  const isCurrentUser = userId === currentUser.userId;

  // Calculate stats based on posts
  const userPostsCount = allPosts.filter(p => p.owner_id === userId).length;
  // Dynamic local karma score
  const likesCount = allPosts
    .filter(p => p.owner_id === userId)
    .reduce((sum, p) => sum + (p.like_count || 0), 0);
  const karmaScore = 100 + (userPostsCount * 15) + (likesCount * 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Dimmer */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />

      {/* Profile Card Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        className="relative w-full max-w-md bg-gradient-to-b from-[#111632] via-[#0D1127] to-[#0A0D1E] border border-cyan-500/20 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,217,255,0.15)] z-10"
        id={`user-profile-card-${userId}`}
      >
        {/* Subtle Neon Accents */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600" />
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-all cursor-pointer z-20"
          title="Close profile card"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Card Header Background */}
        <div className="h-28 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-purple-500/10 border-b border-gray-800/40 relative flex items-end px-6 pb-2">
          {/* Badge indicator */}
          <div className="absolute top-4 left-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-2.5 py-1 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[9px] text-cyan-400 font-black uppercase tracking-wider">
              {isCurrentUser ? 'Resident' : 'Neighbor'}
            </span>
          </div>
        </div>

        {/* Avatar Area (Offset) */}
        <div className="px-6 relative -mt-12 flex justify-between items-end">
          <div 
            className="w-24 h-24 rounded-3xl border-4 border-[#0D1127] flex items-center justify-center font-black text-white text-3xl shadow-xl shrink-0 transition-transform hover:scale-105 duration-300"
            style={{ backgroundColor: profile.avatarColor || '#3B82F6' }}
          >
            {profile.avatar_url ? (
              <img 
                src={profile.avatar_url} 
                alt={profile.username} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-2xl" 
              />
            ) : (
              profile.username.substring(0, 1).toUpperCase()
            )}
          </div>

          {/* Active status indicator */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-xl mb-1 flex items-center gap-1.5 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Active now
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6 space-y-6">
          {/* Name & Username handles */}
          <div className="space-y-1">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              {profile.username}
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h2>
            <div className="flex flex-wrap gap-x-4 gap-y-1 items-center text-xs text-gray-400 font-bold">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gray-500" />
                {profile.city_name || 'Metro Vibe'}, {profile.state || 'CA'}
              </span>
              <span className="text-gray-600">•</span>
              <span className="text-cyan-400 font-black tracking-wider">@{profile.username.toLowerCase().replace(/\s+/g, '')}</span>
            </div>
          </div>

          {/* Bio section */}
          <div className="bg-[#151936] border border-gray-800/80 rounded-2xl p-4 shadow-inner">
            <span className="text-[8px] font-black uppercase text-gray-500 tracking-widest block mb-1">Motto & Status</span>
            <p className="text-xs text-gray-200 leading-relaxed italic">
              "{profile.bio || "No status set yet. Keeping life simple and the neighborhoods connected!"}"
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/2 border border-white/5 rounded-2xl p-3 text-center">
              <span className="block text-gray-500 text-[8px] font-black uppercase tracking-widest">Karma Score</span>
              <div className="flex items-center justify-center gap-1 mt-1 text-cyan-400 font-black text-sm">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {karmaScore}
              </div>
            </div>
            
            <div className="bg-white/2 border border-white/5 rounded-2xl p-3 text-center">
              <span className="block text-gray-500 text-[8px] font-black uppercase tracking-widest">Posts Shared</span>
              <div className="flex items-center justify-center gap-1 mt-1 text-purple-400 font-black text-sm">
                <Award className="w-3.5 h-3.5 shrink-0" />
                {userPostsCount}
              </div>
            </div>

            <div className="bg-white/2 border border-white/5 rounded-2xl p-3 text-center">
              <span className="block text-gray-500 text-[8px] font-black uppercase tracking-widest">Local Rank</span>
              <div className="flex items-center justify-center gap-1 mt-1 text-amber-400 font-black text-sm">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                Lv. {Math.floor(karmaScore / 100)}
              </div>
            </div>
          </div>

          {/* Call to Actions */}
          <div className="pt-2">
            {isCurrentUser ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToTab('profile');
                }}
                className="w-full bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-[#0A0E27] font-black text-xs uppercase tracking-widest py-3.5 rounded-2xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4" />
                Customize My Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartDirectChat(userId, profile.username);
                }}
                className="w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:via-blue-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-widest py-3.5 rounded-2xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ChatIcon className="w-5 h-5" />
                Send Private Message
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
