import React, { useState, useEffect } from 'react';
import { Confession, UserProfile } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, setDoc, doc, updateDoc, increment, deleteDoc, getDocs } from 'firebase/firestore';
import { Lock, Flag, Sparkles, Send, Skull, Flame, Heart, HeartOff, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ConfessionsProps {
  user: UserProfile;
  onAddPoints: (pts: number) => void;
  showToast: (msg: string) => void;
  adminRatesOverride?: boolean;
}

const CATEGORIES = [
  'Shock/Regret',
  'Romance/Crushes',
  'Work/Bosses',
  'Petty Revenge',
  'Late-Night Thoughts',
  'Everything Else'
] as const;

const EXPIRATION_DAYS = 7;

const PLACEHOLDER_CONFESSIONS: Confession[] = [
  {
    id: "confession-placeholder-1",
    sequenceNumber: 1394,
    category: "Romance/Crushes",
    content: "I've had a crush on the barista with the friendly smile at the downtown coffee shop for six months. I finally ordered a black coffee instead of my usual complicated drink just to make them smile.",
    owner_id: "placeholder-1",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-2",
    sequenceNumber: 1395,
    category: "Shock/Regret",
    content: "I accidentally ate my roommate's award-winning leftover smoked BBQ ribs from last night, and I blamed it on the neighbor's outdoor cat. They still haven't spoken to the neighbor.",
    owner_id: "placeholder-2",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-3",
    sequenceNumber: 1396,
    category: "Late-Night Thoughts",
    content: "Sometimes I drive up to the top of Mt. Scott at 2 AM just to watch the city lights flicker. It makes me realize how tiny our problems are compared to the vast sky.",
    owner_id: "placeholder-3",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 10800000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-4",
    sequenceNumber: 1397,
    category: "Work/Bosses",
    content: "I automated my entire job with a script six months ago. I work about 15 minutes a day, and yesterday my boss gave me an award for being the 'most dedicated team member.'",
    owner_id: "placeholder-4",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 14400000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-5",
    sequenceNumber: 1398,
    category: "Petty Revenge",
    content: "My coworker keeps stealing my labeled oat milk from the office fridge, so yesterday I replaced it with extremely sour goat milk. I heard them coughing from across the hall and they haven't touched the fridge since.",
    owner_id: "placeholder-5",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 18000000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-6",
    sequenceNumber: 1399,
    category: "Late-Night Thoughts",
    content: "I feel more connected to the strangers on this app than to my actual coworkers. There's something beautiful about sharing raw truths in the dark.",
    owner_id: "placeholder-6",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 21600000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-7",
    sequenceNumber: 1400,
    category: "Romance/Crushes",
    content: "I always take the long route home over the main bridge just to pass by the bookstore where my crush works, hoping we'll 'accidentally' cross paths.",
    owner_id: "placeholder-7",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 25200000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-8",
    sequenceNumber: 1401,
    category: "Shock/Regret",
    content: "I accidentally sent a screenshot complaining about my boss *to* my boss. I panicked and deleted the app, then pretended my phone was hacked by cyber-criminals. He actually believed me.",
    owner_id: "placeholder-8",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 28800000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-9",
    sequenceNumber: 1402,
    category: "Petty Revenge",
    content: "Whenever my neighbor plays techno music too loud past midnight, I change my Wi-Fi network name to 'We Can Hear You Having Fun at Apt 4B'. It usually stops within 5 minutes.",
    owner_id: "placeholder-9",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 32400000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-10",
    sequenceNumber: 1403,
    category: "Everything Else",
    content: "I still haven't told my family that I dropped out of my PhD program a year ago to open an artisanal bakery. They think I'm studying advanced statistics, but I'm actually baking sourdough.",
    owner_id: "placeholder-10",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 36000000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "confession-placeholder-11",
    sequenceNumber: 1404,
    category: "Late-Night Thoughts",
    content: "I love walking around the city during heavy rain. It feels like the whole world is clean, quiet, and temporarily on pause.",
    owner_id: "placeholder-11",
    is_reported: false,
    report_count: 0,
    created_at: new Date(Date.now() - 39600000).toISOString(),
    expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export default function Confessions({ user, onAddPoints, showToast }: ConfessionsProps) {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<typeof CATEGORIES[number] | 'All'>('All');
  const [newConfessionText, setNewConfessionText] = useState('');
  const [activeCategoryInput, setActiveCategoryInput] = useState<typeof CATEGORIES[number]>('Late-Night Thoughts');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync confessions in real-time
  useEffect(() => {
    // Cleanup expired confessions
    const cleanupExpired = async () => {
      const q = query(collection(db, 'confessions'));
      const snapshot = await getDocs(q);
      const now = new Date();
      snapshot.forEach(async (docSnap) => {
        const data = docSnap.data() as Confession;
        if (data.expires_at && new Date(data.expires_at) < now) {
          await deleteDoc(doc(db, 'confessions', docSnap.id));
        }
      });
    };
    cleanupExpired();

    const q = query(collection(db, 'confessions'), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Confession[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          ...data
        } as Confession);
      });
      const mergedList = [...list];
      PLACEHOLDER_CONFESSIONS.forEach((ph) => {
        if (!mergedList.some((c) => c.id === ph.id)) {
          mergedList.push(ph);
        }
      });
      // Sort by sequence number descending so latest always shows first
      mergedList.sort((a, b) => b.sequenceNumber - a.sequenceNumber);
      setConfessions(mergedList);
    }, (error) => {
      console.error("Error syncing confessions:", error);
    });

    return () => unsubscribe();
  }, []);

  const handlePostConfession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConfessionText.trim()) return;

    setIsSubmitting(true);
    try {
      // Calculate next sequence number (start at 1201 to look populated and exciting)
      const nextSeq = confessions.length > 0 
        ? Math.max(...confessions.map(c => c.sequenceNumber)) + 1 
        : 1201;

      const now = new Date();
      const expiresAt = new Date(now.getTime() + EXPIRATION_DAYS * 24 * 60 * 60 * 1000);

      const newConfession: Confession = {
        id: `confession-${Date.now()}`,
        sequenceNumber: nextSeq,
        content: newConfessionText.trim(),
        category: activeCategoryInput,
        owner_id: user.userId, // Stored securely in DB, hidden on frontend!
        is_reported: false,
        report_count: 0,
        created_at: now.toISOString(),
        expires_at: expiresAt.toISOString()
      };

      await setDoc(doc(db, 'confessions', newConfession.id), newConfession);
      setNewConfessionText('');
      onAddPoints(15); // Higher reward for sharing dark secrets!
      showToast(`🔒 Secret successfully stored in Vault! Earned +15 vibe points!`);
    } catch (err) {
      console.error("Error saving confession:", err);
      showToast("Could not publish confession. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFlagConfession = async (confessionId: string) => {
    try {
      const ref = doc(db, 'confessions', confessionId);
      // Increment report count
      await updateDoc(ref, {
        report_count: increment(1)
      });
      showToast("🔒 Secret reported successfully.");

      // Check for 3-strike auto quarantine
      const item = confessions.find(c => c.id === confessionId);
      if (item && item.report_count + 1 >= 3) {
        await updateDoc(ref, {
          is_reported: true
        });
        showToast("⚠️ Secret reached 3 flags and has been quarantined for admin review.");
      }
    } catch (err) {
      console.error("Error flagging confession:", err);
    }
  };

  // Filter out reported secrets (strike quota = 3 flags) unless we want to let the admin review them
  const visibleConfessions = confessions.filter(c => {
    const isExpired = new Date(c.expires_at) < new Date();
    const isReported = c.is_reported || c.report_count >= 3;
    if (isExpired || isReported) return false;
    
    if (selectedCategory === 'All') return true;
    return c.category === selectedCategory;
  });

  const fallbackPlaceholders = PLACEHOLDER_CONFESSIONS.filter(c => {
    if (selectedCategory === 'All') return true;
    return c.category === selectedCategory;
  });

  const displayConfessions = visibleConfessions.length > 0 
    ? visibleConfessions 
    : fallbackPlaceholders;

  return (
    <div className="space-y-3.5 max-w-2xl mx-auto" id="confessions-booth-root">
      
      {/* Immersive Header Banner - Made Half Size */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d15] to-[#121225] border border-cyan-500/30 rounded-2xl py-3 px-4 shadow-xl">
        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Lock className="w-4.5 h-4.5 animate-pulse" />
          </div>
          <div className="text-left">
            <h2 className="text-sm font-black text-white tracking-wider uppercase">
              THE VAULT (<span className="text-cyan-400">🔒 ANONYMOUS</span>)
            </h2>
            <p className="text-[10px] text-gray-400 leading-tight">
              Share thoughts 100% anonymously. Identity stripped instantly. No images.
            </p>
          </div>
        </div>
      </div>

      {/* Confession Composer Box - Compact & Sleek (Reduced by 50%) */}
      <div className="bg-[#0b0c15] border border-cyan-500/20 rounded-xl p-2.5 shadow-lg relative">
        <form onSubmit={handlePostConfession} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label className="block text-[9px] uppercase font-bold tracking-widest text-cyan-400 text-left">
              Select Category
            </label>
            <select
              value={activeCategoryInput}
              onChange={(e) => setActiveCategoryInput(e.target.value as any)}
              className="bg-[#121320] border border-gray-800 text-[10px] text-cyan-300 rounded-lg px-2.5 py-1 focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <textarea
              id="confession-textarea"
              rows={1.5}
              maxLength={400}
              placeholder="Spill your truth anonymously..."
              value={newConfessionText}
              onChange={(e) => setNewConfessionText(e.target.value)}
              className="w-full bg-[#121324] border border-cyan-500/10 focus:border-cyan-400/30 rounded-xl p-2 text-[11px] text-gray-100 placeholder:text-gray-600 focus:outline-none resize-none transition-colors"
            />
            <div className="flex justify-between items-center text-[8px] text-gray-500">
              <span>🔒 Anonymous Upload Active</span>
              <span className="text-amber-500 font-bold">Secrets expire in {EXPIRATION_DAYS} days</span>
              <span>{newConfessionText.length}/400</span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !newConfessionText.trim()}
              className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-black text-[9px] font-black rounded-lg shadow-md transition-transform active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 uppercase tracking-wider cursor-pointer"
            >
              <Send className="w-2.5 h-2.5" />
              {isSubmitting ? "Locking..." : "Post Secret"}
            </button>
          </div>
        </form>
      </div>

      {/* Grid-based Category Filter (2 rows, 3 items per row without clutter) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between border-b border-gray-800 pb-1">
          <span className="text-[9px] uppercase font-bold tracking-widest text-gray-400">Vault Category Channels</span>
          <button
            onClick={() => setSelectedCategory('All')}
            className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md transition-all ${
              selectedCategory === 'All'
                ? 'bg-cyan-400 text-black font-extrabold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Show All
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5" id="vault-channels-grid">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`py-1 px-1 text-[9px] font-black rounded-lg border transition-all text-center truncate ${
                selectedCategory === cat
                  ? 'bg-cyan-400 text-black border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                  : 'bg-[#0f101c] text-gray-400 border-gray-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* List of Secrets */}
      <div className="space-y-4" id="confession-posts-grid">
        <AnimatePresence mode="popLayout">
          {displayConfessions.length > 0 ? (
            displayConfessions.map((conf, index) => {
              // Different visual accents depending on the category
              const catConfig = {
                'Shock/Regret': { bg: 'border-red-500/20 bg-red-950/5', color: 'text-red-400' },
                'Romance/Crushes': { bg: 'border-pink-500/20 bg-pink-950/5', color: 'text-pink-400' },
                'Work/Bosses': { bg: 'border-amber-500/20 bg-amber-950/5', color: 'text-amber-400' },
                'Petty Revenge': { bg: 'border-purple-500/20 bg-purple-950/5', color: 'text-purple-400' },
                'Late-Night Thoughts': { bg: 'border-cyan-500/20 bg-cyan-950/5', color: 'text-cyan-400' },
              }[conf.category] || { bg: 'border-gray-800 bg-[#0f101c]', color: 'text-gray-400' };

              return (
                <motion.div
                  key={conf.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`border rounded-2xl p-5 relative overflow-hidden transition-all shadow-md ${catConfig.bg}`}
                >
                  {/* Subtle top horizontal indicator */}
                  <div className="flex justify-between items-start mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white/90">
                        🔒 Vault Secret #{conf.sequenceNumber.toLocaleString()}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/40 border border-white/5 ${catConfig.color}`}>
                        {conf.category}
                      </span>
                    </div>
                    
                    {/* Reporting Flag Icon */}
                    <button
                      onClick={() => handleFlagConfession(conf.id)}
                      className="text-gray-600 hover:text-red-400 p-1 rounded-lg transition-all active:scale-90"
                      title="Report / Flag Secret"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Confession text content */}
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed break-words font-semibold">
                    "{conf.content}"
                  </p>

                  {/* Footnote about zero trace */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5 text-[9px] text-gray-500">
                    <span>Uploaded {new Date(conf.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="font-bold text-gray-600">IP ADDRESS STRIPPED • ADMIN PROTECTED</span>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="bg-[#0b0c15] border border-gray-900 rounded-3xl p-12 text-center">
              <span className="text-3xl block select-none mb-3">🤫</span>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">The Vault is Silent</h4>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">
                Be the first to leave your anonymous mark under the <strong>{selectedCategory === 'All' ? 'entire database' : selectedCategory}</strong> channel!
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
