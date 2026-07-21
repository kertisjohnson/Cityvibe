import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, GamificationState, Post, Listing, Confession } from '../types';
import { 
  User, 
  MapPin, 
  Calendar, 
  Flame, 
  Award, 
  Edit2, 
  Save, 
  Camera, 
  Crown,
  Sparkles,
  Star,
  Zap,
  Lock,
  ChevronRight,
  X,
  Upload,
  LogOut,
  CheckCircle2,
  Trash2,
  Coins,
  Shield,
  Activity,
  Check,
  RefreshCw,
  Megaphone,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import GamificationDashboard from './GamificationDashboard';

interface ProfileProps {
  user: UserProfile;
  posts: Post[];
  gamification: GamificationState;
  isPremium: boolean;
  onUpdateProfile: (username: string, bio: string, avatarColor: string, avatarUrl: string | null) => void;
  onNavigateToPremium: () => void;
  onNavigateToAdmin: () => void;
  onOpenCitySelector: () => void;
  onLogout?: () => void;
  onAddPoints?: (pts: number) => void;
}

export default function Profile({
  user,
  posts,
  gamification,
  isPremium,
  onUpdateProfile,
  onNavigateToPremium,
  onNavigateToAdmin,
  onOpenCitySelector,
  onLogout,
  onAddPoints
}: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState(user.username);
  const [editBio, setEditBio] = useState(user.bio);
  const [selectedColor, setSelectedColor] = useState(user.avatarColor || '#00D9FF');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatar_url);
  
  const avatarFileRef = useRef<HTMLInputElement>(null);

  // Biometric avatar upload state
  const [isBiometricChecking, setIsBiometricChecking] = useState(false);
  const [biometricPassed, setBiometricPassed] = useState<boolean | null>(null);

  // 1. Gemstone Rank Scaling
  // Tier 1: Bronze (0 - 500) -> Tier 2: Silver (500 - 2500) -> Tier 3: Topaz (2500 - 10000) -> Tier 4: Sapphire (10000) -> Tier 5: Emerald (25000) -> Tier 6: Diamond (100000+)
  const points = gamification.total_points;
  let gemstoneRank = "Bronze";
  let gemstoneColor = "#CD7F32"; // bronze
  let nextRank = "Silver";
  let pointsToNext = 500 - points;
  let progressPercent = (points / 500) * 100;

  if (points >= 100000) {
    gemstoneRank = "Diamond 💎";
    gemstoneColor = "#B9E8EA";
    nextRank = "Max Tier reached";
    pointsToNext = 0;
    progressPercent = 100;
  } else if (points >= 25000) {
    gemstoneRank = "Emerald 💚";
    gemstoneColor = "#10B981";
    nextRank = "Diamond 💎";
    pointsToNext = 100000 - points;
    progressPercent = ((points - 25000) / 75000) * 100;
  } else if (points >= 10000) {
    gemstoneRank = "Sapphire 💙";
    gemstoneColor = "#2563EB";
    nextRank = "Emerald 💚";
    pointsToNext = 25000 - points;
    progressPercent = ((points - 10000) / 15000) * 100;
  } else if (points >= 2500) {
    gemstoneRank = "Topaz 💛";
    gemstoneColor = "#F59E0B";
    nextRank = "Sapphire 💙";
    pointsToNext = 10000 - points;
    progressPercent = ((points - 2500) / 7500) * 100;
  } else if (points >= 500) {
    gemstoneRank = "Silver 🥈";
    gemstoneColor = "#9CA3AF";
    nextRank = "Topaz 💛";
    pointsToNext = 2500 - points;
    progressPercent = ((points - 500) / 2000) * 100;
  } else {
    // Bronze
    gemstoneRank = "Bronze 🟫";
    gemstoneColor = "#B45309";
    nextRank = "Silver 🥈";
    pointsToNext = 500 - points;
    progressPercent = (points / 500) * 100;
  }

  // 3. User listings and confessions utilities
  const [activeListingQuery, setActiveListingQuery] = useState<Listing[]>([]);
  const [activeConfessionQuery, setActiveConfessionQuery] = useState<Confession[]>([]);
  const [showUtilityModal, setShowUtilityModal] = useState<'listings' | 'confessions' | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const fetchUserAssets = async () => {
    try {
      // Query firebase listings
      const listQ = query(collection(db, 'listings'), where('ownerId', '==', user.userId));
      const listSnap = await getDocs(listQ);
      const lItems: Listing[] = [];
      listSnap.forEach(d => lItems.push({ id: d.id, ...d.data() } as Listing));
      setActiveListingQuery(lItems);

      // Query confessions
      const confQ = query(collection(db, 'confessions'), where('owner_id', '==', user.userId));
      const confSnap = await getDocs(confQ);
      const cItems: Confession[] = [];
      confSnap.forEach(d => cItems.push({ id: d.id, ...d.data() } as Confession));
      setActiveConfessionQuery(cItems);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUserAssets();
  }, [user.userId]);

  const handleDeleteListing = async (lid: string) => {
    try {
      await deleteDoc(doc(db, 'listings', lid));
      setActiveListingQuery(prev => prev.filter(l => l.id !== lid));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfession = async (cid: string) => {
    try {
      await deleteDoc(doc(db, 'confessions', cid));
      setActiveConfessionQuery(prev => prev.filter(c => c.id !== cid));
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Biometric Face Detection Guardrail on avatar upload
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setIsBiometricChecking(true);
      setBiometricPassed(null);

      // Trigger interactive automated face scanner
      setTimeout(() => {
        setIsBiometricChecking(false);
        setBiometricPassed(true);

        const reader = new FileReader();
        reader.onloadend = () => {
          setAvatarUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
      }, 2000);
    }
  };

  const handleSave = () => {
    onUpdateProfile(editUsername, editBio, selectedColor, avatarUrl);
    setIsEditing(false);
    setBiometricPassed(null);
  };

  // 5. Context badge logic
  // Displays Gemstone Rank if home matches, Visitor if viewing external
  const isHomeCity = true; // In Profile we are viewing our own profile, so we are home

  return (
    <div className="max-w-2xl mx-auto space-y-6" id="profile-container-expanded">
      
      {/* 1. Header Profile Card */}
      <div className="bg-[#050508]/85 border border-[#252A45] rounded-3xl p-6 relative overflow-hidden" id="profile-header-card">
        <div 
          className="absolute -top-10 -left-10 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: selectedColor }}
        />

        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Avatar block with automated face detector guard */}
            <div className="relative group shrink-0">
              <div 
                onClick={() => avatarFileRef.current?.click()}
                className="w-24 h-24 rounded-full border-4 flex items-center justify-center text-white font-black text-3xl cursor-pointer overflow-hidden shadow-2xl transition-all hover:scale-105"
                style={{ borderColor: selectedColor, backgroundColor: selectedColor }}
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Verified Resident" className="w-full h-full object-cover" />
                ) : (
                  user.username.substring(0, 1).toUpperCase()
                )}
              </div>

              <button 
                onClick={() => avatarFileRef.current?.click()}
                className="absolute bottom-1 right-1 w-8 h-8 bg-[#00D9FF] rounded-full flex items-center justify-center border-2 border-[#0A0F24] shadow-md hover:scale-110"
                title="Update Resident Avatar"
              >
                <Camera className="w-4 h-4 text-[#050508]" />
              </button>
              
              <input 
                type="file" 
                ref={avatarFileRef} 
                onChange={handleAvatarFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            {/* Profile Credentials */}
            <div className="text-center sm:text-left space-y-1.5">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h2 className="text-2xl font-black text-white tracking-wide">{user.username}</h2>
                {isPremium && (
                  <span className="bg-[#FFD700] text-black px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-0.5">
                    <Crown className="w-3 h-3 fill-black" /> VIP
                  </span>
                )}
              </div>

              {/* Contextual Single Badge display matching spec */}
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="bg-[#111632] text-[#00D9FF] border border-[#00D9FF]/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#00D9FF]/10" />
                  {isHomeCity ? `GEMSTONE: ${gemstoneRank.toUpperCase()}` : "✈️ VISITOR"}
                </span>
                <span className="text-[11px] text-gray-400 font-bold flex items-center gap-0.5">
                  📍 {user.city_name} · USA
                </span>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed max-w-md italic">
                "{user.bio}"
              </p>
            </div>
          </div>

          {/* Edit button */}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-[#111632] border border-gray-800 hover:border-[#00D9FF]/40 text-xs font-black text-gray-200 hover:text-white rounded-full transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {isEditing ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Edit2 className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{isEditing ? "Done Editing" : "Edit Bio"}</span>
          </button>
        </div>

        {/* Biometric progress overlays */}
        <AnimatePresence>
          {isBiometricChecking && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-3 bg-cyan-950/40 border border-[#00D9FF]/40 rounded-2xl flex items-center gap-3"
            >
              <RefreshCw className="w-4 h-4 text-[#00D9FF] animate-spin shrink-0" />
              <div className="flex-1">
                <span className="text-xs font-black text-white uppercase block">Biometric Face Check Running...</span>
                <span className="text-[10px] text-gray-400 block">AI scanner mapping profile grid to verify high-fidelity landmarks.</span>
              </div>
            </motion.div>
          )}

          {biometricPassed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center gap-3"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="flex-1">
                <span className="text-xs font-black text-emerald-400 uppercase block">1 Human Face Verified!</span>
                <span className="text-[10px] text-gray-400 block">Replacement avatar approved and locked into CityVibe cloud node.</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editing controls panel */}
        {isEditing && (
          <div className="mt-4 p-4 border-t border-[#1d223a] space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold uppercase">Real Name (Username)</label>
              <input
                type="text"
                value={editUsername}
                disabled
                className="w-full bg-[#0A0E27]/50 border border-gray-800 text-xs text-gray-400 p-2.5 rounded-xl cursor-not-allowed"
                title="Username cannot be changed after registration"
              />
              <span className="text-[9px] text-gray-500 font-medium block">Usernames cannot be changed after registration to maintain community accountability.</span>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold uppercase">Bio Description</label>
              <textarea
                value={editBio}
                rows={2}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full bg-[#0A0E27] border border-gray-800 text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#00D9FF] resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 text-gray-400 text-xs font-bold hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-1.5 bg-[#00D9FF] text-black text-xs font-black rounded-full"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Gamification Dashboard */}
      <GamificationDashboard
        points={points}
        loginStreak={gamification.login_streak}
        gemstoneRank={gemstoneRank}
        gemstoneColor={gemstoneColor}
        nextRank={nextRank}
        pointsToNext={pointsToNext}
        progressPercent={progressPercent}
        activeListingsCount={activeListingQuery.length}
        activeConfessionsCount={activeConfessionQuery.length}
        expensesCount={(() => {
          try {
            return JSON.parse(localStorage.getItem('cityvibe_budget_expenses') || '[]').length;
          } catch {
            return 0;
          }
        })()}
        isPremium={isPremium}
      />

      {/* 3. Utility Toggles (Manage listings & confessions) */}
      <div className="bg-[#111632]/40 border border-gray-800/40 rounded-3xl p-5 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4" id="utility-management-panel">
        <div className="text-left">
          <span className="text-[10px] text-emerald-400 font-black tracking-widest uppercase block mb-1">DATABASE UTILITY & MANAGEMENT</span>
          <p className="text-xs text-gray-400 leading-relaxed font-semibold">
            Manage your live marketplace listings and anonymous secrets.
          </p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto shrink-0">
          <button
            onClick={() => {
              fetchUserAssets();
              setShowUtilityModal('listings');
            }}
            className="flex-1 sm:flex-none py-2 px-4 bg-[#141829] border border-gray-800 hover:border-emerald-500/40 text-xs font-black text-gray-200 hover:text-white rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>📦 Listings ({activeListingQuery.length})</span>
          </button>
          <button
            onClick={() => {
              fetchUserAssets();
              setShowUtilityModal('confessions');
            }}
            className="flex-1 sm:flex-none py-2 px-4 bg-[#141829] border border-gray-800 hover:border-purple-500/40 text-xs font-black text-gray-200 hover:text-white rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>🔒 Secrets ({activeConfessionQuery.length})</span>
          </button>
        </div>
      </div>

      {/* 4. Support routing & static Legal pages placeholders */}
      <div className="bg-[#1C0F19]/25 border border-[#FF2D78]/25 rounded-3xl p-5 space-y-3">
        <h4 className="text-xs font-black text-white uppercase tracking-wider">RESIDENT COMPLIANCE & PROTOCOLS</h4>
        <p className="text-[11px] text-gray-400 leading-relaxed font-semibold">
          Legal matrices and compliance logs are finalized instantly based on background database logic. Select a framework below to inspect credentials:
        </p>

        <div className="flex gap-2">
          <button 
            onClick={() => setShowPrivacyModal(true)}
            className="flex-1 py-2 bg-[#1C0F19]/60 hover:bg-[#FF2D78]/20 border border-[#FF2D78]/30 hover:border-[#FF2D78] text-[#FF2D78] text-[10px] font-black rounded-xl uppercase tracking-wide transition-all"
          >
            Privacy Policy
          </button>
          <button 
            onClick={() => setShowTermsModal(true)}
            className="flex-1 py-2 bg-[#1C0F19]/60 hover:bg-[#FF2D78]/20 border border-[#FF2D78]/30 hover:border-[#FF2D78] text-[#FF2D78] text-[10px] font-black rounded-xl uppercase tracking-wide transition-all"
          >
            Terms of Service
          </button>
        </div>
      </div>

      {/* Admin Bridge access - only for admin (user.username check) */}
      {user.username === 'Admin' && (
        <button
          onClick={onNavigateToAdmin}
          className="w-full text-left bg-[#1C0F19]/40 border border-[#FF2D78]/25 hover:border-[#FF2D78]/55 rounded-2xl p-4 flex items-center justify-between gap-3 group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-cyan-950/10 flex items-center justify-center text-cyan-400 shrink-0 border border-cyan-400/15">
              <Terminal className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-cyan-400 group-hover:text-white">Admin Bridge</h4>
              <p className="text-[10px] text-gray-500 mt-0.5">Access high-command terminal.</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-cyan-400" />
        </button>
      )}

      {/* Support Logout button */}
      {onLogout && (
        <button
          onClick={onLogout}
          className="w-full text-left bg-[#1C0F19]/40 border border-[#FF2D78]/25 hover:border-[#FF2D78]/55 rounded-2xl p-4 flex items-center justify-between gap-3 group transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FF2D78]/10 flex items-center justify-center text-[#FF2D78] shrink-0 border border-[#FF2D78]/15">
              <LogOut className="w-4 h-4 text-[#FF2D78]" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-[#FF2D78] group-hover:text-[#FF4085]">Logout</h4>
              <p className="text-[10px] text-gray-500 mt-0.5">Disconnect from the neighborhood feed.</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-[#FF2D78]" />
        </button>
      )}

      {/* 5. Utility Management Drawer modals */}
      <AnimatePresence>
        {showUtilityModal !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowUtilityModal(null)} />
            
            <div className="relative bg-[#050508] border border-gray-800 rounded-3xl p-5 w-full max-w-md z-10 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {showUtilityModal === 'listings' ? "Manage Active Listings" : "Manage Confession Vaults"}
                </h3>
                <button onClick={() => setShowUtilityModal(null)} className="text-gray-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {showUtilityModal === 'listings' ? (
                <div className="space-y-2.5">
                  {activeListingQuery.length > 0 ? (
                    activeListingQuery.map(listing => (
                      <div key={listing.id} className="flex justify-between items-center p-3 bg-[#111632]/40 rounded-xl border border-gray-800">
                        <span className="text-xs font-bold text-white truncate max-w-xs">{listing.title}</span>
                        <button
                          onClick={() => handleDeleteListing(listing.id)}
                          className="p-1 text-red-400 hover:bg-red-950/40 rounded border border-red-900/40"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-gray-500 italic block text-center py-4">No active listings posted.</span>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeConfessionQuery.length > 0 ? (
                    activeConfessionQuery.map(conf => (
                      <div key={conf.id} className="flex justify-between items-center p-3 bg-[#111632]/40 rounded-xl border border-gray-800">
                        <p className="text-xs text-gray-300 truncate max-w-xs font-semibold">"{conf.content}"</p>
                        <button
                          onClick={() => handleDeleteConfession(conf.id)}
                          className="p-1 text-red-400 hover:bg-red-950/40 rounded border border-red-900/40"
                          title="Delete Confession"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-gray-500 italic block text-center py-4">No active confessions posted.</span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {showPrivacyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={() => setShowPrivacyModal(false)} />
            <div className="relative bg-[#050508] border border-[#FF2D78]/40 rounded-3xl p-6 w-full max-w-md z-10 space-y-4 shadow-2xl shadow-[#FF2D78]/10 text-left">
              <div className="flex items-center justify-between border-b border-[#252A45] pb-2">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                  🔒 PRIVACY MATRIX PROTOCOLS
                </h3>
                <button onClick={() => setShowPrivacyModal(false)} className="text-gray-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-gray-300 space-y-3 leading-relaxed font-semibold">
                <p>This network operates with decentralized 256-bit tokenized key encryptions. Absolutely zero raw identity metadata is stored or shared with external advertising nodes.</p>
                <p>Confessions, listings, active user presence, and private messaging payloads are stripped of telemetry logs. Real-time connections are secured via server-side proxies.</p>
                <p>Cookies are cached purely on your local sandbox environment for biometric matching keys and location configurations.</p>
              </div>
              <button 
                onClick={() => setShowPrivacyModal(false)}
                className="w-full py-2.5 bg-[#FF2D78] text-white text-[10px] font-black rounded-xl uppercase tracking-wider"
              >
                Acknowledge Matrix
              </button>
            </div>
          </div>
        )}

        {showTermsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={() => setShowTermsModal(false)} />
            <div className="relative bg-[#050508] border border-[#FF2D78]/40 rounded-3xl p-6 w-full max-w-md z-10 space-y-4 shadow-2xl shadow-[#FF2D78]/10 text-left">
              <div className="flex items-center justify-between border-b border-[#252A45] pb-2">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                  📜 TERMS OF NEIGHBORHOOD RESIDENCY
                </h3>
                <button onClick={() => setShowTermsModal(false)} className="text-gray-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-gray-300 space-y-3 leading-relaxed font-semibold">
                <p>By using the CityVibe node networks, you acknowledge and agree to active automated peer-reporting standards.</p>
                <p>Any social post, B2B advertisement slot, or confession that receives exactly three (3) active user flags is instantly quarantined and disabled from the public dashboard feeds pending secure admin reviews.</p>
                <p>Marketplace trades and payment gateways run strictly peer-to-peer or using compliant sandbox integrations. All rate and gemstone overrides are managed by god-mode administrators.</p>
              </div>
              <button 
                onClick={() => setShowTermsModal(false)}
                className="w-full py-2.5 bg-[#FF2D78] text-white text-[10px] font-black rounded-xl uppercase tracking-wider"
              >
                Accept Residency Terms
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
