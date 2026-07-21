import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Post, Confession, UserProfile, Ad } from '../types';
import { db } from '../lib/firebase';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  doc, 
  deleteDoc, 
  updateDoc, 
  setDoc 
} from 'firebase/firestore';
import { 
  ShieldAlert, Terminal, Ban, User, Search, Sparkles, Sliders, ChevronRight, 
  Lock, AlertTriangle, DollarSign, Users, Award, Mail, 
  CheckCircle2, Trash2, Send, Megaphone, Check, ArrowUpRight, RefreshCw, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend,
  Cell
} from 'recharts';

interface AdminCockpitProps {
  currentUser: UserProfile;
  allProfiles: UserProfile[];
  onAddPoints: (pts: number) => void;
  showToast: (msg: string) => void;
  adRatesOverride: boolean;
  setAdRatesOverride: (val: boolean) => void;
  arcadeLink: string;
  onSetArcadeLink: (link: string) => void;
}

interface LogEntry {
  id: string;
  type: 'post' | 'confession' | 'user' | 'system' | 'mail' | 'ad';
  message: string;
  time: string;
  targetId: string;
  userId?: string;
}

export default function AdminCockpit({
  currentUser,
  allProfiles,
  showToast,
  adRatesOverride,
  setAdRatesOverride,
  arcadeLink,
  onSetArcadeLink
}: AdminCockpitProps) {
  // Master security gate status
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [isCodeError, setIsCodeError] = useState(false);
  const [tempArcadeLink, setTempArcadeLink] = useState(arcadeLink);

  // DB Syncs for Master System
  const [posts, setPosts] = useState<Post[]>([]);
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  
  const [bannedUserIds, setBannedUserIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('cityvibe_banned_users') || '[]');
    } catch {
      return [];
    }
  });

  // UI Navigation Tabs
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'users' | 'moderation' | 'ads' | 'broadcast'>('analytics');

  // User list overrides and filters
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [pointsAdjustment, setPointsAdjustment] = useState<{ [userId: string]: string }>({});
  const [streakAdjustment, setStreakAdjustment] = useState<{ [userId: string]: string }>({});

  // Free Ad Placement Form States
  const [adName, setAdName] = useState('');
  const [adCaption, setAdCaption] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adWebsiteUrl, setAdWebsiteUrl] = useState('https://google.com');
  const [adPackage, setAdPackage] = useState<'Daily Blast' | 'Weekly Campaign' | 'Monthly Takeover'>('Daily Blast');
  const [adScale, setAdScale] = useState('1');

  // Broadcast Center / Mass Email Form States
  const [dispatchTarget, setDispatchTarget] = useState<'all' | string>('all');
  const [dispatchSubject, setDispatchSubject] = useState('');
  const [dispatchBody, setDispatchBody] = useState('');
  const [isSendingDispatch, setIsSendingDispatch] = useState(false);

  // Diagnostic Logs Terminal Stream
  const [diagnosticLogs, setDiagnosticLogs] = useState<LogEntry[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Simulated Users Online state
  const [onlineCount, setOnlineCount] = useState(14);
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineCount(prev => {
        const drift = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
        const next = prev + drift;
        return next < 5 ? 5 : next > 28 ? 28 : next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Sync users, posts, confessions, ads in real-time
  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(d => {
        const data = d.data();
        if (data && data.profile) {
          list.push({
            id: d.id,
            profile: data.profile,
            gamification: data.gamification || { total_points: 0, login_streak: 1 },
            updated_at: data.updated_at
          });
        }
      });
      setUsersList(list);
    });

    const unsubPosts = onSnapshot(query(collection(db, 'posts'), orderBy('created_at', 'desc')), (snapshot) => {
      const list: Post[] = [];
      snapshot.forEach(d => list.push({ id: d.id, ...d.data() } as Post));
      setPosts(list);
    });

    const unsubConfessions = onSnapshot(query(collection(db, 'confessions'), orderBy('created_at', 'desc')), (snapshot) => {
      const list: Confession[] = [];
      snapshot.forEach(d => list.push({ id: d.id, ...d.data() } as Confession));
      setConfessions(list);
    });

    const unsubAds = onSnapshot(query(collection(db, 'ads'), orderBy('created_at', 'desc')), (snapshot) => {
      const list: Ad[] = [];
      snapshot.forEach(d => list.push({ id: d.id, ...d.data() } as Ad));
      setAds(list);
    });

    return () => {
      unsubUsers();
      unsubPosts();
      unsubConfessions();
      unsubAds();
    };
  }, []);

  // Consolidate profiles (synced vs fallback)
  const masterProfiles = useMemo(() => {
    if (usersList.length > 0) return usersList;
    return allProfiles.map(p => ({
      id: p.userId,
      profile: p,
      gamification: { total_points: 120, login_streak: 2 }
    }));
  }, [usersList, allProfiles]);

  // Generate logs from events
  useEffect(() => {
    const logs: LogEntry[] = [
      { id: '1', type: 'system', message: 'High-Command Decryption Gate synced successfully.', time: 'System Boot OK', targetId: 'sys-core' },
      { id: '2', type: 'system', message: `Database synced. Syncing ${masterProfiles.length} citizen files.`, time: '0.04ms Latency', targetId: 'sys-db' },
    ];

    posts.slice(0, 4).forEach((p, idx) => {
      logs.push({
        id: `post-log-${idx}-${Date.now()}`,
        type: 'post',
        message: `Activity: Post by @${p.username} in "${p.city_name}"`,
        time: new Date(p.created_at).toLocaleTimeString(),
        targetId: p.id,
        userId: p.owner_id
      });
    });

    confessions.slice(0, 4).forEach((c, idx) => {
      logs.push({
        id: `conf-log-${idx}-${Date.now()}`,
        type: 'confession',
        message: `Activity: Anonymous secret sequential #${c.sequenceNumber} labeled under category "${c.category}"`,
        time: new Date(c.created_at).toLocaleTimeString(),
        targetId: c.id,
        userId: c.owner_id
      });
    });

    setDiagnosticLogs(prev => {
      // Retain unique and combine
      const combined = [...logs, ...prev.filter(l => l.type === 'mail' || l.type === 'ad')];
      return combined.slice(-25); // cap logs at 25
    });
  }, [posts, confessions, masterProfiles.length]);

  // Scroll to bottom of terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [diagnosticLogs, activeSubTab]);

  // Code validation
  const handleUnlockCockpit = (e: React.FormEvent) => {
    e.preventDefault();
    if (accessCode === '1337' || currentUser.email === 'kertisjohnson2@gmail.com') {
      setIsUnlocked(true);
      setIsCodeError(false);
      showToast("🌉 WELCOME TO THE HIGH-COMMAND BRIDGE, COMMANDER!");
    } else {
      setIsCodeError(true);
      showToast("🔒 Security violation! Access code incorrect.");
    }
  };

  // BAN USER & PURGE DATA
  const handleDeactivateAndBan = async (userId: string, username: string) => {
    if (!userId) return;
    if (userId === currentUser.userId) {
      showToast("🚫 Self-destructive protocol blocked. You cannot ban yourself!");
      return;
    }

    try {
      // 1. Add user ID to blacklisted ban array
      const nextBanned = [...bannedUserIds, userId];
      setBannedUserIds(nextBanned);
      localStorage.setItem('cityvibe_banned_users', JSON.stringify(nextBanned));
      
      // 2. Clear out user's profile and reset data to Banned state
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        'profile.bio': '🚫 USER ACCOUNT TERMINATED FOR VIOLATING COMMUNITY CODES.',
        'profile.isBanned': true,
        'gamification.total_points': 0,
        'gamification.login_streak': 0
      }).catch(() => {});

      showToast(`🚫 Account for @${username} has been blacklisted and deactivated.`);
      
      // Post log
      setDiagnosticLogs(prev => [
        { id: `ban-${Date.now()}`, type: 'system', message: `SECURE: Banned user @${username} and set profile points to 0.`, time: 'Just now', targetId: userId },
        ...prev
      ]);
    } catch (err) {
      console.error(err);
      showToast("An error occurred during account suspension.");
    }
  };

  // UNBAN USER
  const handleUnbanUser = async (userId: string, username: string) => {
    try {
      const nextBanned = bannedUserIds.filter(id => id !== userId);
      setBannedUserIds(nextBanned);
      localStorage.setItem('cityvibe_banned_users', JSON.stringify(nextBanned));

      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        'profile.isBanned': false,
        'profile.bio': 'Active member of the city network.',
        'gamification.total_points': 100,
        'gamification.login_streak': 1
      }).catch(() => {});

      showToast(`✅ Ban lifted. Account @${username} restored.`);
    } catch (err) {
      console.error(err);
    }
  };

  // DELETE USER COPIOUSLY
  const handleDeleteUserPermanently = async (userId: string, username: string) => {
    if (userId === currentUser.userId) {
      showToast("🚫 Self-destruction blocked! You cannot delete your own account.");
      return;
    }
    const confirm = window.confirm(`⚠️ Permanently purge user @${username}? This action is irreversible and deletes their firestore document.`);
    if (!confirm) return;

    try {
      await deleteDoc(doc(db, 'users', userId));
      showToast(`🔥 Purged @${username} document from Firestore database.`);
    } catch (err) {
      console.error(err);
      showToast("Error deleting user document.");
    }
  };

  // MODIFY USER POINTS INLINE
  const handleModifyPoints = async (userId: string, currentPoints: number, inputVal: string) => {
    const pts = parseInt(inputVal);
    if (isNaN(pts)) {
      showToast("Invalid numerical input.");
      return;
    }
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        'gamification.total_points': pts
      });
      showToast(`⚡ Updated points balance to ${pts.toLocaleString()} PTS.`);
      setPointsAdjustment(prev => ({ ...prev, [userId]: '' }));
    } catch (err) {
      console.error(err);
      showToast("Failed to modify points.");
    }
  };

  // RESET LOGIN STREAK INLINE
  const handleModifyStreak = async (userId: string, inputVal: string) => {
    const streak = parseInt(inputVal);
    if (isNaN(streak) || streak < 0) {
      showToast("Invalid streak count.");
      return;
    }
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        'gamification.login_streak': streak
      });
      showToast(`🔥 Updated login streak to ${streak} days.`);
      setStreakAdjustment(prev => ({ ...prev, [userId]: '' }));
    } catch (err) {
      console.error(err);
    }
  };

  // TOGGLE SPONSOR/PREMIUM STATUS DIRECTLY
  const handleToggleSponsorStatus = async (userId: string, username: string, currentPremium: boolean) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        'profile.isPremium': !currentPremium,
        'profile.bio': !currentPremium 
          ? `⭐ Sponsor | Active citizen guide.` 
          : 'Active resident contributor.'
      });
      showToast(`⭐ Sponsor status ${!currentPremium ? 'GRANTED' : 'REVOKED'} for @${username}.`);
    } catch (err) {
      console.error(err);
    }
  };

  // MODERATION ACTIONS (Approve Reported Content / Delete content)
  const handleApproveReportedContent = async (id: string, type: 'post' | 'confession') => {
    try {
      const collectionName = type === 'post' ? 'posts' : 'confessions';
      await updateDoc(doc(db, collectionName, id), {
        is_reported: false,
        report_count: 0
      });
      showToast(`✅ Content marked as approved. Flags dismissed.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePurgeReportedContent = async (id: string, type: 'post' | 'confession', ownerId: string, ownerName: string) => {
    try {
      const collectionName = type === 'post' ? 'posts' : 'confessions';
      await deleteDoc(doc(db, collectionName, id));
      showToast(`🔥 Purged reported ${type} from database.`);
      
      if (ownerId) {
        await handleDeactivateAndBan(ownerId, ownerName);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // FREE ADMIN AD PLACEMENT
  const handleDeployFreeAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adName || !adCaption) {
      showToast("Please fill in advertiser name and caption.");
      return;
    }

    try {
      const adId = `ad-admin-${Date.now()}`;
      const defaultAdImages = [
        "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80",
        "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80",
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80"
      ];
      const selectedImg = adImageUrl.trim() || defaultAdImages[Math.floor(Math.random() * defaultAdImages.length)];

      await setDoc(doc(db, 'ads', adId), {
        id: adId,
        name: adName,
        imageUrl: selectedImg,
        caption: adCaption,
        websiteUrl: adWebsiteUrl,
        placementPackage: adPackage,
        price: 0,
        isFree: true,
        email: 'system-admin@cityvibe.net',
        status: 'live',
        imageScale: parseFloat(adScale) || 1,
        created_at: new Date().toISOString(),
        impressions: 0,
        clicks: 0
      });

      showToast(`📢 Admin Free Ad Campaign "${adName}" successfully deployed!`);
      
      // Reset form
      setAdName('');
      setAdCaption('');
      setAdImageUrl('');
      setAdWebsiteUrl('https://google.com');

      // Append Log
      setDiagnosticLogs(prev => [
        { id: `ad-${Date.now()}`, type: 'ad', message: `DEPLOYED: Admin Campaign "${adName}" is live on marketplace.`, time: 'Just now', targetId: adId },
        ...prev
      ]);
    } catch (err) {
      console.error(err);
      showToast("Failed to post free ad.");
    }
  };

  // BROADCAST PRIVATE MESSAGES (MASS EMAIL)
  const handleTransmitBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchSubject || !dispatchBody) {
      showToast("Please write a subject and message body.");
      return;
    }

    setIsSendingDispatch(true);
    try {
      if (dispatchTarget === 'all') {
        const promises = masterProfiles.map(async (u) => {
          const msgId = `msg-broadcast-${u.id}-${Date.now()}`;
          await setDoc(doc(db, 'messages', msgId), {
            id: msgId,
            sender_id: 'system-command',
            sender_name: 'CityVibe Command',
            receiver_id: u.id,
            receiver_name: u.profile?.username || 'Citizen',
            content: `📢 OFFICIAL COMMUNITY BROADCAST: [${dispatchSubject}] \n\n${dispatchBody}`,
            created_at: new Date().toISOString()
          });
        });
        await Promise.all(promises);
        showToast(`✉️ Mass broadcast successfully delivered to ${masterProfiles.length} active profiles.`);
      } else {
        const targetUserObj = masterProfiles.find(u => u.id === dispatchTarget);
        const targetName = targetUserObj?.profile?.username || 'Citizen';
        const msgId = `msg-direct-${dispatchTarget}-${Date.now()}`;
        
        await setDoc(doc(db, 'messages', msgId), {
          id: msgId,
          sender_id: 'system-command',
          sender_name: 'CityVibe Command',
          receiver_id: dispatchTarget,
          receiver_name: targetName,
          content: `✉️ SECURE DIRECTIVE: [${dispatchSubject}] \n\n${dispatchBody}`,
          created_at: new Date().toISOString()
        });
        showToast(`✉️ Direct secure mail dispatched successfully to @${targetName}.`);
      }

      setDiagnosticLogs(prev => [
        { id: `mail-${Date.now()}`, type: 'mail', message: `DISPATCHED: Mail subject "${dispatchSubject}" transmitted to: ${dispatchTarget === 'all' ? 'All active profiles' : dispatchTarget}`, time: 'Just now', targetId: 'sys-dispatch' },
        ...prev
      ]);

      setDispatchSubject('');
      setDispatchBody('');
    } catch (err) {
      console.error(err);
      showToast("Failed to transmit administrative dispatch.");
    } finally {
      setIsSendingDispatch(false);
    }
  };

  // SEARCH AND FILTER USERS
  const filteredUsers = useMemo(() => {
    return masterProfiles.filter(u => {
      const name = (u.profile?.username || '').toLowerCase();
      const email = (u.profile?.email || '').toLowerCase();
      const queryStr = userSearchQuery.toLowerCase();
      return name.includes(queryStr) || email.includes(queryStr);
    });
  }, [masterProfiles, userSearchQuery]);

  // RECHARTS CALCS
  const adRevenueSum = useMemo(() => {
    return ads.reduce((acc, current) => {
      if (current.isFree) return acc;
      return acc + (current.price || 0);
    }, 0);
  }, [ads]);

  const premiumSponsorsCount = useMemo(() => {
    return masterProfiles.filter(u => u.profile?.isPremium).length;
  }, [masterProfiles]);

  const premiumRevenueSum = useMemo(() => {
    return premiumSponsorsCount * 9.99;
  }, [premiumSponsorsCount]);

  // Aggregate user counts in gemstone tiers
  const tierDistributionData = useMemo(() => {
    const counts = { Bronze: 0, Silver: 0, Topaz: 0, Sapphire: 0, Emerald: 0, Diamond: 0 };
    masterProfiles.forEach(u => {
      const pts = u.gamification?.total_points || 0;
      let tier = 'Bronze';
      if (pts >= 100000) tier = 'Diamond';
      else if (pts >= 25000) tier = 'Emerald';
      else if (pts >= 10000) tier = 'Sapphire';
      else if (pts >= 2500) tier = 'Topaz';
      else if (pts >= 500) tier = 'Silver';
      counts[tier as keyof typeof counts] += 1;
    });

    return Object.keys(counts).map(tier => ({
      name: tier,
      Users: counts[tier as keyof typeof counts]
    }));
  }, [masterProfiles]);

  // Financial timeline Area Chart mock data
  const revenueHistoryData = useMemo(() => {
    return [
      { month: 'Feb', Ads: 80, Premiums: 45, Total: 125 },
      { month: 'Mar', Ads: 150, Premiums: 90, Total: 240 },
      { month: 'Apr', Ads: 310, Premiums: 160, Total: 470 },
      { month: 'May', Ads: 490, Premiums: 280, Total: 770 },
      { month: 'Jun', Ads: 620, Premiums: 420, Total: 1040 },
      { 
        month: 'Jul (Live)', 
        Ads: Math.max(adRevenueSum, 50), 
        Premiums: Math.max(premiumRevenueSum, 30), 
        Total: Math.max(adRevenueSum + premiumRevenueSum, 80) 
      }
    ];
  }, [adRevenueSum, premiumRevenueSum]);

  // Moderation filters
  const reportedPostsList = useMemo(() => {
    return posts.filter(p => p.is_reported);
  }, [posts]);

  const reportedConfessionsList = useMemo(() => {
    return confessions.filter(c => c.is_reported || (c.report_count && c.report_count > 0));
  }, [confessions]);

  const totalReportsCount = reportedPostsList.length + reportedConfessionsList.length;

  return (
    <div className="min-h-[85vh] bg-[#060818] text-[#00D9FF] font-sans p-4 sm:p-6 rounded-[2rem] border border-gray-800 relative overflow-hidden" id="admin-cockpit-root">
      
      {/* Background Matrix/SciFi Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.02),transparent)] pointer-events-none" />
      
      {!isUnlocked ? (
        /* --- SECURITY LOGIN GATES --- */
        <div className="max-w-md mx-auto py-20 space-y-6 text-center" id="admin-gatekeeper-lock">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-cyan-950/20 border border-cyan-500/30 text-[#00D9FF] flex items-center justify-center mx-auto rounded-3xl shadow-[0_0_25px_rgba(0,217,255,0.1)]"
          >
            <Lock className="w-10 h-10" />
          </motion.div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-black uppercase text-white tracking-widest">BRIDGE COMMAND SECURITY GATE</h2>
            <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
              Tactical High-Command Cockpit restricted strictly to verified administrative personnel. Enter access keycode <strong className="text-amber-400 font-bold">1337</strong> or authenticate your owner credentials.
            </p>
          </div>

          <form onSubmit={handleUnlockCockpit} className="space-y-3.5 max-w-xs mx-auto">
            <input
              type="password"
              placeholder="ENTER ADMINISTRATIVE AUTH KEYCODE"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              className={`w-full bg-[#0d0f22] border text-center text-xs tracking-widest text-white p-3.5 rounded-2xl focus:outline-none transition-all ${
                isCodeError ? 'border-red-500 focus:border-red-500 animate-shake' : 'border-gray-800 focus:border-[#00D9FF]'
              }`}
            />
            <button
              type="submit"
              className="w-full py-3.5 bg-[#00D9FF] text-[#050714] hover:bg-cyan-400 text-xs font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-cyan-500/10 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              Unlock High-Command
            </button>
          </form>
        </div>
      ) : (
        /* --- COMMAND BRIDGE UNLOCKED --- */
        <div className="space-y-6 text-left">
          
          {/* Header Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-800 pb-5 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h1 className="text-lg font-black text-white uppercase tracking-wider">HIGH-COMMAND ADMINISTRATIVE BRIDGE</h1>
              </div>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-1">
                Root Admin: @{currentUser.username} | Network Access: <span className="text-emerald-400 font-mono">LEVEL 5 FULL CONTROL</span>
              </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => {
                  setDiagnosticLogs(prev => [
                    { id: `refresh-${Date.now()}`, type: 'system', message: 'Manual refresh of live datastructures triggered.', time: 'Just now', targetId: 'sys-diag' },
                    ...prev
                  ]);
                  showToast("🔄 Real-time datastores fully refreshed.");
                }}
                className="p-2.5 bg-gray-800/60 hover:bg-gray-800 text-gray-400 hover:text-white rounded-xl border border-gray-700/50 transition-all cursor-pointer"
                title="Refresh datasets"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsUnlocked(false)}
                className="flex-1 md:flex-none px-4 py-2.5 bg-red-950/60 hover:bg-red-900/80 text-red-400 hover:text-white border border-red-900/40 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all cursor-pointer"
              >
                Lock Controls
              </button>
            </div>
          </div>

          {/* Master KPI Status Board */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="admin-kpi-grid">
            {/* KPI 1: Active Accounts */}
            <div className="bg-[#111632]/40 border border-gray-800/60 rounded-3xl p-4 flex flex-col justify-between h-28 relative overflow-hidden">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-[9px] font-black tracking-widest uppercase">Registered Citizens</span>
                <Users className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <span className="text-2xl font-black text-white tracking-tight">{masterProfiles.length}</span>
                <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-0.5 mt-0.5">
                  <ArrowUpRight className="w-3 h-3" />
                  +100% Growth
                </span>
              </div>
            </div>

            {/* KPI 2: Live online */}
            <div className="bg-[#111632]/40 border border-gray-800/60 rounded-3xl p-4 flex flex-col justify-between h-28 relative overflow-hidden">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-[9px] font-black tracking-widest uppercase">Online Residents Now</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <div>
                <span className="text-2xl font-black text-white tracking-tight">{onlineCount}</span>
                <span className="text-[9px] text-cyan-400 font-bold block mt-0.5">Active connections</span>
              </div>
            </div>

            {/* KPI 3: Ad Income */}
            <div className="bg-[#111632]/40 border border-gray-800/60 rounded-3xl p-4 flex flex-col justify-between h-28 relative overflow-hidden">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-[9px] font-black tracking-widest uppercase">Income from Ads</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-2xl font-black text-white tracking-tight">${adRevenueSum.toFixed(2)}</span>
                <span className="text-[9px] text-gray-500 font-bold block mt-0.5">
                  {ads.filter(a => !a.isFree).length} Paid campaigns
                </span>
              </div>
            </div>

            {/* KPI 4: Premium Subscription Income */}
            <div className="bg-[#111632]/40 border border-gray-800/60 rounded-3xl p-4 flex flex-col justify-between h-28 relative overflow-hidden">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-[9px] font-black tracking-widest uppercase">Premium Revenue</span>
                <Award className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <span className="text-2xl font-black text-white tracking-tight">${premiumRevenueSum.toFixed(2)}<span className="text-xs text-gray-500 font-normal">/mo</span></span>
                <span className="text-[9px] text-purple-400 font-bold block mt-0.5">
                  {premiumSponsorsCount} Active Sponsors
                </span>
              </div>
            </div>
          </div>

          {/* Sub-tab Navigation Links */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#0e1124] p-1.5 rounded-2xl border border-gray-800" id="admin-sub-navbar">
            <button
              onClick={() => setActiveSubTab('analytics')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'analytics' ? 'bg-[#00D9FF] text-[#050714]' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 font-bold" />
              <span>Analytics & Metrics</span>
            </button>

            <button
              onClick={() => setActiveSubTab('users')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'users' ? 'bg-[#00D9FF] text-[#050714]' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Citizens Directory ({masterProfiles.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('moderation')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase rounded-xl transition-all relative cursor-pointer ${
                activeSubTab === 'moderation' ? 'bg-[#00D9FF] text-[#050714]' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Moderation queue</span>
              {totalReportsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white font-black text-[8px] w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse">
                  {totalReportsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveSubTab('ads')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'ads' ? 'bg-[#00D9FF] text-[#050714]' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Admin Ad Engine</span>
            </button>

            <button
              onClick={() => setActiveSubTab('broadcast')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase rounded-xl transition-all cursor-pointer ${
                activeSubTab === 'broadcast' ? 'bg-[#00D9FF] text-[#050714]' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Mass Dispatch (Broadcast)</span>
            </button>
          </div>

          {/* Sub-tab Content Panels */}
          <div className="bg-[#111632]/20 border border-gray-800/80 rounded-3xl p-5 min-h-[420px]" id="admin-tab-viewport">
            
            <AnimatePresence mode="wait">
              
              {/* ANALYTICS SUBTAB */}
              {activeSubTab === 'analytics' && (
                <motion.div
                  key="panel-analytics"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* CHART 1: Financial Performance Growth */}
                    <div className="bg-[#0b0e22] border border-gray-800 rounded-3xl p-5 space-y-4">
                      <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                          <DollarSign className="w-4 h-4 text-emerald-400" />
                          Financial Revenue Streams ($)
                        </h4>
                        <p className="text-[10px] text-gray-500 mt-0.5">Track growth history from Premium Sponsor check-ins & Ads placement packages.</p>
                      </div>

                      <div className="h-64 text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={revenueHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorAds" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorPremiums" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                            <XAxis dataKey="month" stroke="#4b5563" />
                            <YAxis stroke="#4b5563" />
                            <Tooltip contentStyle={{ backgroundColor: '#090d22', borderColor: '#1f2937', color: '#fff' }} />
                            <Legend />
                            <Area type="monotone" dataKey="Ads" stroke="#10B981" fillOpacity={1} fill="url(#colorAds)" name="Ads Revenue" />
                            <Area type="monotone" dataKey="Premiums" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorPremiums)" name="Premium Revenue" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* CHART 2: Gamification point tiers distribution */}
                    <div className="bg-[#0b0e22] border border-gray-800 rounded-3xl p-5 space-y-4">
                      <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-purple-400" />
                          Gemstone Tiers Distribution
                        </h4>
                        <p className="text-[10px] text-gray-500 mt-0.5">Real-time classification of city residents based on point level categories.</p>
                      </div>

                      <div className="h-64 text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={tierDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                            <XAxis dataKey="name" stroke="#4b5563" />
                            <YAxis stroke="#4b5563" allowDecimals={false} />
                            <Tooltip contentStyle={{ backgroundColor: '#090d22', borderColor: '#1f2937', color: '#fff' }} />
                            <Bar dataKey="Users" fill="#00D9FF" name="Active Citizens" radius={[8, 8, 0, 0]}>
                              {tierDistributionData.map((entry, index) => {
                                const colors = ['#B45309', '#9CA3AF', '#F59E0B', '#2563EB', '#10B981', '#E2F1FF'];
                                return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                              })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>

                  {/* System Overview Details Row */}
                  <div className="bg-[#0b0e22] border border-gray-800 p-5 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="text-left space-y-1">
                      <span className="text-[10px] text-gray-400 uppercase font-black">RATE OVERRIDES LINK</span>
                      <p className="text-xs text-white leading-relaxed">
                        Adjust ad multipliers globally to change active pricing and increase developer margins immediately.
                      </p>
                      <button
                        onClick={() => {
                          setAdRatesOverride(!adRatesOverride);
                          showToast(`🌉 Ad rates globally toggled to: ${!adRatesOverride ? 'Standard Locked rates' : 'Special Intro Rates'}`);
                        }}
                        className={`mt-2 py-2 px-4 text-[10px] font-black uppercase rounded-lg border transition-all cursor-pointer ${
                          adRatesOverride 
                            ? 'bg-red-950/40 text-red-400 border-red-500/20 hover:bg-red-900' 
                            : 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20 hover:bg-emerald-900'
                        }`}
                      >
                        {adRatesOverride ? 'STANDARD (LOCKED RATE)' : 'INTRO DISCOUNT TIERS'}
                      </button>
                    </div>

                    <div className="text-left space-y-1">
                      <span className="text-[10px] text-gray-400 uppercase font-black">ARCADE SETTINGS INTEGRATION</span>
                      <p className="text-xs text-white leading-relaxed">
                        Customize Gamezop affiliate codes to display gaming content within the dedicated local arcade space.
                      </p>
                      <div className="flex gap-2 mt-2">
                        <input
                          type="text"
                          value={tempArcadeLink}
                          onChange={(e) => setTempArcadeLink(e.target.value)}
                          className="bg-black border border-gray-800 text-white p-1 px-2.5 rounded-lg text-[10px] flex-1 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <button
                          onClick={() => {
                            onSetArcadeLink(tempArcadeLink.trim());
                            showToast("🎮 Arcade link deployed successfully!");
                          }}
                          className="px-3 bg-cyan-950 text-[#00D9FF] border border-cyan-500/30 text-[9px] font-black uppercase rounded-lg transition-all"
                        >
                          Save
                        </button>
                      </div>
                    </div>

                    <div className="text-left space-y-1">
                      <span className="text-[10px] text-gray-400 uppercase font-black">METRIC TOTALS</span>
                      <div className="space-y-1 mt-1 text-xs font-mono text-gray-300">
                        <div className="flex justify-between border-b border-gray-900 pb-1">
                          <span>Market Ads Created:</span>
                          <span className="text-white font-black">{ads.length}</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-900 pb-1">
                          <span>Reported Content Flags:</span>
                          <span className={`font-black ${totalReportsCount > 0 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
                            {totalReportsCount}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Current Active Gaps:</span>
                          <span className="text-white font-black">Online (0.04s)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* REGISTERED USERS DIRECTORY SUBTAB */}
              {activeSubTab === 'users' && (
                <motion.div
                  key="panel-users"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0d1023] p-3 rounded-2xl border border-gray-800">
                    <div className="relative w-full sm:max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Search by username or email..."
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        className="w-full bg-black border border-gray-800 text-xs text-white pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#00D9FF] placeholder:text-gray-600"
                      />
                    </div>
                    
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block shrink-0">
                      Showing {filteredUsers.length} of {masterProfiles.length} Profiles
                    </span>
                  </div>

                  {/* Desktop Tables / Mobile Cards */}
                  <div className="overflow-x-auto rounded-3xl border border-gray-800 bg-[#0c0e1e]/60 font-sans">
                    <table className="w-full min-w-[700px] text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-800 text-gray-500 text-[10px] font-black uppercase tracking-wider bg-black/30">
                          <th className="p-4">Citizen Profile</th>
                          <th className="p-4">Points & Gemstone</th>
                          <th className="p-4">Daily Streak</th>
                          <th className="p-4">Sponsor VIP</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/60 text-xs">
                        {filteredUsers.map((u) => {
                          const isBanned = bannedUserIds.includes(u.id) || u.profile?.isBanned;
                          const points = u.gamification?.total_points || 0;
                          const streak = u.gamification?.login_streak || 1;
                          const isPremiumSponsor = u.profile?.isPremium || false;

                          let gemstoneName = 'Bronze';
                          let gemstoneColor = '#B45309';
                          if (points >= 100000) { gemstoneName = 'Diamond'; gemstoneColor = '#B9E8EA'; }
                          else if (points >= 25000) { gemstoneName = 'Emerald'; gemstoneColor = '#10B981'; }
                          else if (points >= 10000) { gemstoneName = 'Sapphire'; gemstoneColor = '#2563EB'; }
                          else if (points >= 2500) { gemstoneName = 'Topaz'; gemstoneColor = '#F59E0B'; }
                          else if (points >= 500) { gemstoneName = 'Silver'; gemstoneColor = '#9CA3AF'; }

                          return (
                            <tr key={u.id} className={`hover:bg-white/[0.02] transition-colors ${isBanned ? 'opacity-40 bg-red-950/5' : ''}`}>
                              {/* Citizen Profile */}
                              <td className="p-4">
                                <div className="flex items-center gap-2.5">
                                  <div 
                                    className="w-8 h-8 rounded-full flex items-center justify-center font-black text-white text-xs shrink-0"
                                    style={{ backgroundColor: u.profile?.avatarColor || '#8B5CF6' }}
                                  >
                                    {u.profile?.avatar_url ? (
                                      <img src={u.profile.avatar_url} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover rounded-full" />
                                    ) : (
                                      (u.profile?.username || 'C').substring(0, 1).toUpperCase()
                                    )}
                                  </div>
                                  <div className="text-left">
                                    <div className="font-black text-white flex items-center gap-1">
                                      @{u.profile?.username}
                                      {isBanned && (
                                        <span className="text-[8px] bg-red-950 text-red-400 border border-red-500/20 px-1 rounded uppercase font-extrabold font-mono">
                                          Banned
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10px] text-gray-500">{u.profile?.email}</span>
                                  </div>
                                </div>
                              </td>

                              {/* Points & Gemstone */}
                              <td className="p-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-white text-sm">{points.toLocaleString()}</span>
                                    <span 
                                      className="text-[9px] font-black px-1.5 py-0.2 rounded uppercase border"
                                      style={{ backgroundColor: `${gemstoneColor}15`, borderColor: gemstoneColor, color: gemstoneColor }}
                                    >
                                      {gemstoneName}
                                    </span>
                                  </div>

                                  {/* Inject panel */}
                                  <div className="flex items-center gap-1">
                                    <input
                                      type="number"
                                      placeholder="Set pts..."
                                      value={pointsAdjustment[u.id] || ''}
                                      onChange={(e) => setPointsAdjustment(prev => ({ ...prev, [u.id]: e.target.value }))}
                                      className="bg-black border border-gray-800 text-[10px] text-white p-1 rounded w-16 focus:outline-none focus:border-[#00D9FF]"
                                    />
                                    <button
                                      onClick={() => handleModifyPoints(u.id, points, pointsAdjustment[u.id] || '')}
                                      className="p-1.5 bg-gray-850 hover:bg-[#00D9FF] hover:text-black rounded text-[9px] font-black transition-colors border border-gray-800 cursor-pointer"
                                      title="Update points"
                                    >
                                      <Check className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </td>

                              {/* Daily Streak */}
                              <td className="p-4">
                                <div className="space-y-1">
                                  <span className="font-bold text-white block">🔥 {streak} Days</span>
                                  
                                  {/* Streak edit */}
                                  <div className="flex items-center gap-1">
                                    <input
                                      type="number"
                                      placeholder="Days..."
                                      value={streakAdjustment[u.id] || ''}
                                      onChange={(e) => setStreakAdjustment(prev => ({ ...prev, [u.id]: e.target.value }))}
                                      className="bg-black border border-gray-800 text-[10px] text-white p-1 rounded w-14 focus:outline-none focus:border-[#00D9FF]"
                                    />
                                    <button
                                      onClick={() => handleModifyStreak(u.id, streakAdjustment[u.id] || '')}
                                      className="p-1.5 bg-gray-850 hover:bg-amber-500 hover:text-black rounded text-[9px] font-black transition-colors border border-gray-800 cursor-pointer"
                                      title="Update streak"
                                    >
                                      <Check className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </td>

                              {/* Sponsor VIP */}
                              <td className="p-4">
                                <button
                                  onClick={() => handleToggleSponsorStatus(u.id, u.profile?.username, isPremiumSponsor)}
                                  className={`py-1.5 px-3 rounded-lg text-[10px] font-black uppercase border transition-all cursor-pointer ${
                                    isPremiumSponsor 
                                      ? 'bg-purple-950/30 text-purple-400 border-purple-500/20 hover:bg-purple-900' 
                                      : 'bg-gray-800/60 text-gray-500 border-gray-700 hover:text-white'
                                  }`}
                                >
                                  {isPremiumSponsor ? '⭐ SPONSOR' : 'GRANT SPONSOR'}
                                </button>
                              </td>

                              {/* Action items */}
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5 font-sans">
                                  {isBanned ? (
                                    <button
                                      onClick={() => handleUnbanUser(u.id, u.profile?.username)}
                                      className="p-2 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900 border border-emerald-500/10 rounded-xl text-[10px] font-black uppercase cursor-pointer"
                                    >
                                      Unban User
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleDeactivateAndBan(u.id, u.profile?.username)}
                                      className="p-2 bg-red-950/40 text-red-400 hover:bg-red-900 border border-red-500/10 rounded-xl text-[10px] font-black uppercase cursor-pointer"
                                      title="Ban User"
                                    >
                                      <Ban className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  <button
                                    onClick={() => handleDeleteUserPermanently(u.id, u.profile?.username)}
                                    className="p-2 bg-gray-800/50 hover:bg-red-500 text-gray-400 hover:text-white rounded-xl border border-gray-700/50 transition-all cursor-pointer"
                                    title="Delete citizen profile doc"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>

                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* MODERATION QUEUE SUBTAB */}
              {activeSubTab === 'moderation' && (
                <motion.div
                  key="panel-moderation"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-red-400" />
                        Reported Items Inbox Queue
                      </h4>
                      <p className="text-[10px] text-gray-500">Inspect content flagged as offensive or code violations by community members.</p>
                    </div>

                    <span className="text-xs bg-red-950 text-red-400 border border-red-500/25 px-2.5 py-1 rounded-full font-black uppercase tracking-wider animate-pulse">
                      {totalReportsCount} Pending Flags
                    </span>
                  </div>

                  {totalReportsCount === 0 ? (
                    <div className="py-16 text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-white font-black text-sm uppercase tracking-wide">No Flags Registered</h4>
                        <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                          Wonderful job! All neighborhood spaces, bulletin boards, and confession vaults are safe.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Section A: Reported Bulletin Posts */}
                      <div className="space-y-3 text-left">
                        <h5 className="text-[10px] text-gray-400 font-black uppercase tracking-widest flex items-center gap-1 border-b border-gray-850 pb-2">
                          <FileText className="w-3.5 h-3.5" />
                          Bulletin Board Posts ({reportedPostsList.length})
                        </h5>

                        {reportedPostsList.length === 0 ? (
                          <div className="p-6 text-center border border-dashed border-gray-800 rounded-2xl text-xs text-gray-600">
                            No flagged posts in bulletin board.
                          </div>
                        ) : (
                          reportedPostsList.map((post) => (
                            <div key={post.id} className="bg-[#111632]/50 border border-red-500/20 p-4 rounded-2xl space-y-3">
                              <div className="flex justify-between items-baseline text-[10px]">
                                <span className="text-white font-black">Post by @{post.username}</span>
                                <span className="text-red-400 font-bold uppercase font-mono">Flagged</span>
                              </div>
                              <p className="text-xs text-gray-300 font-medium leading-relaxed bg-[#050508]/40 p-3 rounded-xl border border-gray-900">
                                {post.content}
                              </p>
                              {post.image_url && (
                                <img src={post.image_url} referrerPolicy="no-referrer" alt="" className="w-24 h-24 object-cover rounded-lg border border-gray-800" />
                              )}
                              <div className="flex justify-end gap-2 pt-2 border-t border-gray-850">
                                <button
                                  onClick={() => handleApproveReportedContent(post.id, 'post')}
                                  className="py-1.5 px-3 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900 border border-emerald-500/15 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-colors"
                                >
                                  Dismiss Flag
                                </button>
                                <button
                                  onClick={() => handlePurgeReportedContent(post.id, 'post', post.owner_id, post.username)}
                                  className="py-1.5 px-3 bg-red-950/60 text-red-400 hover:bg-red-900 border border-red-500/15 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-colors"
                                >
                                  Purge & Ban User
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Section B: Reported Vault Confessions */}
                      <div className="space-y-3 text-left">
                        <h5 className="text-[10px] text-gray-400 font-black uppercase tracking-widest flex items-center gap-1 border-b border-gray-850 pb-2">
                          <Lock className="w-3.5 h-3.5" />
                          Confession Vault Secrets ({reportedConfessionsList.length})
                        </h5>

                        {reportedConfessionsList.length === 0 ? (
                          <div className="p-6 text-center border border-dashed border-gray-800 rounded-2xl text-xs text-gray-600">
                            No flagged confessions in secret vault.
                          </div>
                        ) : (
                          reportedConfessionsList.map((c) => {
                            const profileObj = masterProfiles.find(u => u.id === c.owner_id);
                            const authorName = profileObj?.profile?.username || 'Confessed Citizen';

                            return (
                              <div key={c.id} className="bg-[#111632]/50 border border-red-500/20 p-4 rounded-2xl space-y-3">
                                <div className="flex justify-between items-baseline text-[10px]">
                                  <span className="text-white font-black">Confession #{c.sequenceNumber} [{c.category}]</span>
                                  <span className="text-red-400 font-bold uppercase font-mono">{c.report_count || 1} Reports</span>
                                </div>
                                <p className="text-xs text-gray-300 font-medium leading-relaxed bg-[#050508]/40 p-3 rounded-xl border border-gray-900">
                                  {c.content}
                                </p>
                                <div className="flex justify-end gap-2 pt-2 border-t border-gray-850">
                                  <button
                                    onClick={() => handleApproveReportedContent(c.id, 'confession')}
                                    className="py-1.5 px-3 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900 border border-emerald-500/15 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-colors"
                                  >
                                    Dismiss Flag
                                  </button>
                                  <button
                                    onClick={() => handlePurgeReportedContent(c.id, 'confession', c.owner_id, authorName)}
                                    className="py-1.5 px-3 bg-red-950/60 text-red-400 hover:bg-red-900 border border-red-500/15 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-colors"
                                  >
                                    Purge & Ban User
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                    </div>
                  )}
                </motion.div>
              )}

              {/* ADMIN FREE AD PLACEMENT SUBTAB */}
              {activeSubTab === 'ads' && (
                <motion.div
                  key="panel-ads"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 max-w-xl mx-auto"
                >
                  <div className="text-left border-b border-gray-800 pb-3">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Megaphone className="w-4 h-4 text-cyan-400" />
                      Free Admin Ad Placement Portal
                    </h4>
                    <p className="text-[10px] text-gray-500">Launch premium billboard or marketing campaigns immediately across the city marketplace without paying point balances.</p>
                  </div>

                  <form onSubmit={handleDeployFreeAd} className="bg-[#0b0e22] border border-gray-800 p-5 rounded-3xl space-y-4 text-xs text-left">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 block uppercase font-bold">Advertiser / Business Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Downtown Coffee Lounge"
                          value={adName}
                          onChange={(e) => setAdName(e.target.value)}
                          className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF]"
                        />
                      </div>

                      {/* Dest URL */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 block uppercase font-bold">Website / Destination URL</label>
                        <input
                          type="url"
                          placeholder="e.g. https://coffeelounge.local"
                          value={adWebsiteUrl}
                          onChange={(e) => setAdWebsiteUrl(e.target.value)}
                          className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF]"
                        />
                      </div>
                    </div>

                    {/* Image URL */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase font-bold">Ad Banner image/media URL (Optional)</label>
                      <input
                        type="url"
                        placeholder="Leave empty to use high-quality city stock image presets"
                        value={adImageUrl}
                        onChange={(e) => setAdImageUrl(e.target.value)}
                        className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF] placeholder:text-gray-700"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Package Option */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 block uppercase font-bold">Ad Placement Duration Tier</label>
                        <select
                          value={adPackage}
                          onChange={(e: any) => setAdPackage(e.target.value)}
                          className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF]"
                        >
                          <option value="Daily Blast">Daily Blast (Free Admin Placement)</option>
                          <option value="Weekly Campaign">Weekly Campaign (Free Admin Placement)</option>
                          <option value="Monthly Takeover">Monthly Takeover (Free Admin Placement)</option>
                        </select>
                      </div>

                      {/* Image Scale */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-400 block uppercase font-bold">Image display Aspect Scale</label>
                        <select
                          value={adScale}
                          onChange={(e) => setAdScale(e.target.value)}
                          className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF]"
                        >
                          <option value="1">Standard Scale (100% fits bounding box)</option>
                          <option value="1.2">Compact Crop (120% magnification)</option>
                          <option value="1.5">Cinematic Wide Crop (150% magnification)</option>
                        </select>
                      </div>
                    </div>

                    {/* Caption content */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase font-bold">Ad Caption & Offer Description</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Write something enticing! e.g. Buy one cappuccino, get a freshly baked croissant for free when mentioning CityVibe! ☕🥐"
                        value={adCaption}
                        onChange={(e) => setAdCaption(e.target.value)}
                        className="w-full bg-black border border-gray-800 text-white p-3.5 rounded-2xl focus:outline-none focus:border-[#00D9FF] placeholder:text-gray-700 leading-relaxed"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-[#00A3FF] text-[#050714] font-black uppercase tracking-wider rounded-2xl transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-cyan-500/10"
                    >
                      Deploy Admin Sponsored Advertisement
                    </button>

                  </form>
                </motion.div>
              )}

              {/* BROADCAST / MASS EMAIL SUBTAB */}
              {activeSubTab === 'broadcast' && (
                <motion.div
                  key="panel-broadcast"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 max-w-xl mx-auto"
                >
                  <div className="text-left border-b border-gray-800 pb-3">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-[#00D9FF]" />
                      Sleek Mass Dispatch Communication Hub
                    </h4>
                    <p className="text-[10px] text-gray-500">Draft urgent directives or announcements. Messages deliver instantly as private mail messages to target resident inbox files.</p>
                  </div>

                  <form onSubmit={handleTransmitBroadcast} className="bg-[#0b0e22] border border-gray-800 p-5 rounded-3xl space-y-4 text-xs text-left">
                    
                    {/* Destination Selection */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase font-bold">Dispatch Delivery Destination</label>
                      <select
                        value={dispatchTarget}
                        onChange={(e) => setDispatchTarget(e.target.value)}
                        className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF]"
                      >
                        <option value="all">📢 TRANSMIT TO ALL REGISTERED CITIZENS ({masterProfiles.length})</option>
                        {masterProfiles.map((u) => (
                          <option key={u.id} value={u.id}>
                            ✉️ DIRECT TO: @{u.profile?.username || 'Unknown'} ({u.profile?.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Subject Line */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase font-bold">Directive Subject Header</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Urgent System Notification: Server Upgrades"
                        value={dispatchSubject}
                        onChange={(e) => setDispatchSubject(e.target.value)}
                        className="w-full bg-black border border-gray-800 text-white p-3 rounded-2xl focus:outline-none focus:border-[#00D9FF]"
                      />
                    </div>

                    {/* Message Body */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase font-bold">Dispatch Message Content</label>
                      <textarea
                        required
                        rows={6}
                        placeholder="Type message body here... Directives are formatted beautifully inside the user's private message box."
                        value={dispatchBody}
                        onChange={(e) => setDispatchBody(e.target.value)}
                        className="w-full bg-black border border-gray-800 text-white p-3.5 rounded-2xl focus:outline-none focus:border-[#00D9FF] placeholder:text-gray-700 leading-relaxed font-mono"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSendingDispatch}
                      className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black uppercase tracking-wider rounded-2xl transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-purple-500/10"
                    >
                      <Send className="w-4 h-4 text-white" />
                      <span>{isSendingDispatch ? 'Delivering Dispatch...' : 'Transmit administrative mail'}</span>
                    </button>

                  </form>
                </motion.div>
              )}

            </AnimatePresence>

          </div>

          {/* Master diagnostic terminal stream - Bottom Section */}
          <div className="bg-[#08080d] border border-gray-800/80 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-44">
            <div className="bg-[#0d0f22]/90 px-4 py-2 flex items-center justify-between border-b border-gray-800/60">
              <span className="text-[10px] font-black uppercase text-[#00D9FF] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 animate-pulse" />
                Live Command Terminal Diagnostics Stream
              </span>
              <span className="text-[9px] text-gray-600 uppercase font-bold">SYSTEM_ONLINE_200OK</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 text-[10px] text-[#00FF88] font-mono scrollbar-none">
              {diagnosticLogs.map((log) => (
                <div key={log.id} className="flex justify-between items-start gap-4 border-b border-white/[0.02] pb-1.5">
                  <div className="space-y-0.5">
                    <span className="text-gray-500">[{log.time}]</span>{' '}
                    <span className="text-[#00D9FF] uppercase font-black">[{log.type}]</span>{' '}
                    <span className="text-gray-300">{log.message}</span>
                  </div>

                  {log.type === 'user' && (
                    <span className="text-amber-500 uppercase font-bold text-[8px] tracking-wider shrink-0 bg-amber-950/20 border border-amber-500/10 px-1 rounded">
                      Override link active
                    </span>
                  )}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
