import React, { useState, useEffect, useMemo } from 'react';
import { Notification, UserProfile } from '../types';
import { 
  Heart, 
  MessageSquare, 
  Flame, 
  Award, 
  Sparkles, 
  Trash2, 
  Bell,
  ChevronRight,
  Trophy,
  X,
  BellRing,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationsProps {
  notifications: Notification[];
  onClearAll: () => void;
  onRemoveNotification: (id: string) => void;
  onAddComment?: (postId: string, content: string, replyToId: string | null, imageUrl: string | null) => Promise<void>;
  posts?: any[];
  user?: any;
  onNavigateToPost?: (postId: string) => void;
  allProfiles?: UserProfile[];
  onViewUserProfile?: (userId: string, username: string) => void;
}

export default function Notifications({
  notifications,
  onClearAll,
  onRemoveNotification,
  onAddComment,
  posts,
  user,
  onNavigateToPost,
  allProfiles,
  onViewUserProfile
}: NotificationsProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [replies, setReplies] = useState<{ [notifId: string]: string }>({});
  const [submitting, setSubmitting] = useState<{ [notifId: string]: boolean }>({});
  const [replySuccess, setReplySuccess] = useState<{ [notifId: string]: boolean }>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'mentions' | 'likes' | 'system'>('all');

  const [reactedNotifIds, setReactedNotifIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('cityvibe_reacted_notif_ids');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const handleReactNotif = (notifId: string) => {
    if (!reactedNotifIds.includes(notifId)) {
      const updated = [...reactedNotifIds, notifId];
      setReactedNotifIds(updated);
      localStorage.setItem('cityvibe_reacted_notif_ids', JSON.stringify(updated));
    }
  };

  const [notifTimestamps, setNotifTimestamps] = useState<Record<string, number>>({});
  const [now, setNow] = useState<number>(Date.now());

  // Assign a stable absolute timestamp when a notification is first seen
  useEffect(() => {
    setNotifTimestamps(prev => {
      const next = { ...prev };
      let changed = false;
      notifications.forEach(notif => {
        if (next[notif.id] !== undefined) return;

        changed = true;
        // 1. Try parsing numerical timestamp from id (e.g. notif-claim-1721453213000)
        const idParts = notif.id.split('-');
        const lastPart = idParts[idParts.length - 1];
        if (lastPart && /^\d+$/.test(lastPart)) {
          const parsed = parseInt(lastPart, 10);
          if (parsed > 1500000000000 && parsed < 2500000000000) {
            next[notif.id] = parsed;
            return;
          }
        }

        // 2. Try parsing notif.time as ISO date string or similar parseable date
        if (notif.time && !isNaN(Date.parse(notif.time))) {
          next[notif.id] = Date.parse(notif.time);
          return;
        }

        // 3. Parse hardcoded mockup relative time string (like "2m ago", "1h ago")
        const timeStr = notif.time.toLowerCase().trim();
        if (timeStr === 'just now') {
          next[notif.id] = Date.now();
          return;
        }

        const minMatch = timeStr.match(/^(\d+)\s*m(\s*ago)?$/);
        if (minMatch) {
          const mins = parseInt(minMatch[1], 10);
          next[notif.id] = Date.now() - mins * 60 * 1000;
          return;
        }

        const hrMatch = timeStr.match(/^(\d+)\s*h(\s*ago)?$/);
        if (hrMatch) {
          const hrs = parseInt(hrMatch[1], 10);
          next[notif.id] = Date.now() - hrs * 60 * 60 * 1000;
          return;
        }

        const dayMatch = timeStr.match(/^(\d+)\s*d(\s*ago)?$/);
        if (dayMatch) {
          const days = parseInt(dayMatch[1], 10);
          next[notif.id] = Date.now() - days * 24 * 60 * 60 * 1000;
          return;
        }

        // Fallback for unrecognized formats
        next[notif.id] = Date.now() - 5 * 60 * 1000;
      });
      return changed ? next : prev;
    });
  }, [notifications]);

  // Periodic interval to trigger updates for relative times
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 10000); // refresh every 10 seconds to keep them snappy
    return () => clearInterval(timer);
  }, []);

  const formatRelativeTime = (timestamp: number): string => {
    const diff = now - timestamp;
    if (diff < 0) return 'just now';

    const secs = Math.floor(diff / 1000);
    if (secs < 60) return 'just now';

    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins}m`;

    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;

    const days = Math.floor(hrs / 24);
    return `${days}d`;
  };

  const cleanNicknames = (str: string): string => {
    return str
      .replace(/Sarah\s+Fog/gi, "Sarah Higgins")
      .replace(/Rebecca\s+Rain/gi, "Rebecca Reynolds")
      .replace(/Nathan\s+Nomad/gi, "Nathan Davis")
      .replace(/Sage\s+Street/gi, "Sage Parker");
  };

  const renderClickableText = (rawText: string) => {
    const text = cleanNicknames(rawText);
    if (!allProfiles || !onViewUserProfile) return <span>{text}</span>;

    const sortedProfiles = [...allProfiles].sort((a, b) => b.username.length - a.username.length);
    
    let foundProfile: UserProfile | null = null;
    let matchIndex = -1;
    let matchLength = 0;

    for (const prof of sortedProfiles) {
      const username = prof.username;
      const idx = text.indexOf(username);
      if (idx !== -1) {
        const charBefore = idx > 0 ? text[idx - 1] : '';
        const charAfter = idx + username.length < text.length ? text[idx + username.length] : '';
        const isBeforeBoundary = charBefore === '' || charBefore === '@' || /\s|[.,\/#!$%\^&\*;:{}=\-_`~()]/.test(charBefore);
        const isAfterBoundary = charAfter === '' || /\s|[.,\/#!$%\^&\*;:{}=\-_`~()]/.test(charAfter);
        
        if (isBeforeBoundary && isAfterBoundary) {
          foundProfile = prof;
          matchIndex = idx;
          matchLength = username.length;
          if (charBefore === '@') {
            matchIndex = idx - 1;
            matchLength = username.length + 1;
          }
          break;
        }
      }
    }

    if (foundProfile && matchIndex !== -1) {
      const beforeText = text.substring(0, matchIndex);
      const matchedText = text.substring(matchIndex, matchIndex + matchLength);
      const afterText = text.substring(matchIndex + matchLength);
      return (
        <span>
          {beforeText}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewUserProfile?.(foundProfile!.userId, foundProfile!.username);
            }}
            className="font-black text-[#00D9FF] hover:underline cursor-pointer bg-transparent border-none p-0 inline-block align-baseline"
          >
            {matchedText}
          </button>
          {afterText}
        </span>
      );
    }

    return <span>{text}</span>;
  };

  const filteredNotifications = notifications.filter(notif => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'mentions') return notif.type === 'comment';
    if (activeFilter === 'likes') return notif.type === 'like';
    if (activeFilter === 'system') return ['streak', 'badge', 'challenge'].includes(notif.type);
    return true;
  });

  const getCount = (filter: 'all' | 'mentions' | 'likes' | 'system') => {
    return notifications.filter(notif => {
      if (filter === 'all') return true;
      if (filter === 'mentions') return notif.type === 'comment';
      if (filter === 'likes') return notif.type === 'like';
      if (filter === 'system') return ['streak', 'badge', 'challenge'].includes(notif.type);
      return true;
    }).length;
  };

  const handleEnableNotifications = () => {
    setNotificationsEnabled(true);
  };

  const handleSendReply = async (notif: Notification) => {
    const text = replies[notif.id]?.trim();
    if (!text || !onAddComment) return;

    // Find postId
    let targetPostId = notif.postId;
    if (!targetPostId && posts && posts.length > 0) {
      // Fallback: try to find user's post or first post in list
      const userPosts = posts.filter(p => p.owner_id === user?.userId);
      if (userPosts.length > 0) {
        targetPostId = userPosts[0].id;
      } else {
        targetPostId = posts[0].id;
      }
    }

    if (!targetPostId) {
      console.error("No post ID found to reply to");
      return;
    }

    setSubmitting(prev => ({ ...prev, [notif.id]: true }));
    try {
      await onAddComment(targetPostId, text, null, null);
      
      // Clear reply text and show success state
      setReplies(prev => ({ ...prev, [notif.id]: '' }));
      setReplySuccess(prev => ({ ...prev, [notif.id]: true }));
      
      // Clear success state after 2.5 seconds
      setTimeout(() => {
        setReplySuccess(prev => ({ ...prev, [notif.id]: false }));
      }, 2500);
    } catch (err) {
      console.error("Error replying to notification:", err);
    } finally {
      setSubmitting(prev => ({ ...prev, [notif.id]: false }));
    }
  };

  // Helper to map mockup/system icon names to Lucide icons with custom circle style
  const renderNotificationItem = (notif: Notification) => {
    let iconEl = <Sparkles className="w-4 h-4 text-white" />;
    let circleBg = "bg-indigo-500/20";
    let iconColor = "text-indigo-400";

    // Matching mockup colors and icons exactly
    if (notif.type === 'like' || notif.text.includes('liked')) {
      iconEl = <Heart className="w-4 h-4 text-[#FF2D78] fill-[#FF2D78]" />;
      circleBg = "bg-[#FF2D78]/10";
      iconColor = "text-[#FF2D78]";
    } else if (notif.type === 'comment' || notif.text.includes('commented') || notif.text.includes('replied')) {
      iconEl = <MessageSquare className="w-4 h-4 text-[#00D9FF] fill-[#00D9FF]/10" />;
      circleBg = "bg-[#00D9FF]/10";
      iconColor = "text-[#00D9FF]";
    } else if (notif.type === 'streak' || notif.text.includes('streak')) {
      iconEl = <Flame className="w-4 h-4 text-[#FFB800] fill-[#FFB800]/10" />;
      circleBg = "bg-[#FFB800]/10";
      iconColor = "text-[#FFB800]";
    } else if (notif.type === 'badge' || notif.text.includes('badge')) {
      iconEl = <Award className="w-4 h-4 text-[#A855F7]" />;
      circleBg = "bg-[#A855F7]/10";
      iconColor = "text-[#A855F7]";
    } else if (notif.type === 'challenge' || notif.text.includes('Challenge')) {
      iconEl = <Trophy className="w-4 h-4 text-[#10B981]" />;
      circleBg = "bg-[#10B981]/10";
      iconColor = "text-[#10B981]";
    }

    const isComment = notif.type === 'comment' || notif.text.includes('commented') || notif.text.includes('replied');

    return (
      <motion.div
        key={notif.id}
        id={`notif-row-${notif.id}`}
        layout
        initial={{ opacity: 0, x: -30, scale: 0.95 }}
        animate={{ opacity: reactedNotifIds.includes(notif.id) ? 0.35 : 1, x: 0, scale: reactedNotifIds.includes(notif.id) ? 0.98 : 1 }}
        exit={{ opacity: 0, x: 120, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        onClick={() => {
          handleReactNotif(notif.id);
          if (notif.postId && onNavigateToPost) {
            onNavigateToPost(notif.postId);
          }
        }}
        className={`flex items-start justify-between py-4 border-b border-gray-800/30 group px-3 rounded-2xl transition-all duration-500 select-none ${
          reactedNotifIds.includes(notif.id)
            ? 'bg-[#070913]/10 border-l-2 border-l-gray-800/20 grayscale-[40%]'
            : notif.postId && onNavigateToPost 
              ? 'cursor-pointer hover:bg-[#00D9FF]/5 active:scale-[0.99] border-l-2 border-l-cyan-400 bg-cyan-950/10' 
              : 'hover:bg-white/2 cursor-pointer'
        }`}
      >
        <div className="flex items-start gap-4 min-w-0 flex-1">
          {/* Circular avatar wrapper for icons */}
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${circleBg} border border-white/5 mt-0.5`}>
            {iconEl}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm text-gray-200 font-semibold leading-relaxed pr-2 text-left font-sans">
              {renderClickableText(notif.text)}
              {notif.postId && onNavigateToPost && (
                <span className="inline-block ml-1.5 text-[8px] text-[#00D9FF] font-black uppercase tracking-wider bg-[#00D9FF]/15 px-1.5 py-0.5 rounded border border-[#00D9FF]/20">View Post</span>
              )}
            </p>
            <span className="text-[10px] text-gray-500 font-bold mt-1 block tracking-wide text-left font-mono">
              {notifTimestamps[notif.id] ? formatRelativeTime(notifTimestamps[notif.id]) : notif.time}
            </span>

            {/* Back link to the source post */}
            {notif.postId && onNavigateToPost && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleReactNotif(notif.id);
                  onNavigateToPost(notif.postId);
                }}
                className="mt-2 text-[9px] text-[#00D9FF] font-black flex items-center gap-1 hover:underline hover:text-cyan-300 transition-colors uppercase tracking-widest bg-[#00D9FF]/10 px-2.5 py-1 rounded-lg border border-[#00D9FF]/25 w-fit"
              >
                <span>🔗</span> Click back to respond
              </button>
            )}
          </div>
        </div>

        {/* Small silent X button to clear individual notification */}
        <button
          id={`dismiss-notif-${notif.id}`}
          onClick={(e) => {
            e.stopPropagation(); // Stop click bubbling
            onRemoveNotification(notif.id);
          }}
          className="text-gray-600 hover:text-gray-300 transition-colors p-1 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none shrink-0"
          title="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    );
  };

  const getEmptyStateContent = () => {
    switch (activeFilter) {
      case 'mentions':
        return {
          title: "No Mentions",
          description: "When neighbors comment or reply on your posts, they'll pop up right here!"
        };
      case 'likes':
        return {
          title: "No Likes",
          description: "When neighbors react or like your posts, they'll show up right here!"
        };
      case 'system':
        return {
          title: "No System Activity",
          description: "When you earn badges, maintain streaks, or complete challenges, they'll show up here!"
        };
      default:
        return {
          title: "No Notifications",
          description: "When neighbors comment or like your posts, they will pop up right here!"
        };
    }
  };

  return (
    <div className="space-y-4" id="notifications-view-container">
      {/* Page Title Header (matching mockup perfectly with ACTIVITY small tag and Notifications bold header) */}
      <div className="px-1 py-1 flex items-center justify-between shrink-0">
        <div>
          <span className="text-[10px] text-gray-500 font-black tracking-widest uppercase block">Activity</span>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide mt-0.5">Notifications</h2>
        </div>

        {notifications.length > 0 && (
          <button
            id="clear-all-notifs-btn"
            onClick={onClearAll}
            className="text-[10px] text-gray-500 hover:text-[#FF2D78] font-black uppercase tracking-wider transition-colors hover:underline flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Blue "Enable Notifications" Promo Card (exactly like screenshot) */}
      <div 
        id="enable-notifications-banner"
        onClick={handleEnableNotifications}
        className={`w-full text-left rounded-2xl p-4 border transition-all flex items-center justify-between gap-4 cursor-pointer ${
          notificationsEnabled 
            ? 'bg-[#10B981]/5 border-[#10B981]/20'
            : 'bg-[#1E293B]/30 border-blue-900/40 hover:bg-[#1E293B]/50 hover:border-blue-800/60 shadow-lg'
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            notificationsEnabled ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[#00D9FF]/10 text-[#00D9FF]'
          }`}>
            <Bell className="w-5 h-5 shrink-0" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-white">
              {notificationsEnabled ? 'Notifications Enabled' : 'Enable Notifications'}
            </h4>
            <p className="text-[11px] text-gray-400 font-medium leading-relaxed mt-0.5">
              {notificationsEnabled 
                ? 'You are all set to receive direct replies and system challenges!' 
                : 'Get notified about likes, comments & city activity'}
            </p>
          </div>
        </div>

        {!notificationsEnabled && (
          <ChevronRight className="w-4 h-4 text-gray-500 shrink-0" />
        )}
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" id="notifications-filter-tabs">
        {[
          { id: 'all', label: 'All', icon: <Bell className="w-3 h-3" /> },
          { id: 'mentions', label: 'Mentions', icon: <MessageSquare className="w-3 h-3" /> },
          { id: 'likes', label: 'Likes', icon: <Heart className="w-3 h-3" /> },
          { id: 'system', label: 'System', icon: <Sparkles className="w-3 h-3" /> },
        ].map((tab) => {
          const isActive = activeFilter === tab.id;
          const count = getCount(tab.id as any);
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300'
                  : 'bg-[#0b0c15] border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {count > 0 && (
                <span className={`text-[9px] px-1.5 py-0.2 rounded-md font-black leading-none ${
                  isActive ? 'bg-[#00D9FF]/25 text-[#00D9FF]' : 'bg-white/10 text-gray-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* List of Notifications */}
      <div className="bg-[#111632]/20 border border-gray-800/30 rounded-3xl p-5 min-h-[300px]">
        <div className="divide-y divide-gray-800/30">
          <AnimatePresence mode="popLayout">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((notif) => renderNotificationItem(notif))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 text-gray-500 flex flex-col items-center justify-center"
              >
                <div className="w-12 h-12 rounded-full bg-[#1A1F3C]/50 border border-gray-800 flex items-center justify-center mb-3 text-gray-600">
                  <Bell className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-gray-300">
                  {getEmptyStateContent().title}
                </p>
                <p className="text-[10px] text-gray-500 mt-1 max-w-xs mx-auto leading-relaxed">
                  {getEmptyStateContent().description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
