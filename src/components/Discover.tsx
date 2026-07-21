import React, { useState, useEffect } from 'react';
import { GamificationState, UserProfile } from '../types';
import { 
  CheckCircle2, 
  Sparkles, 
  TrendingUp,
  MapPin,
  ThumbsUp,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CityFinding {
  id: string;
  category: 'Spotlight' | 'Alert' | 'Trivia';
  title: string;
  description: string;
  votes: number;
  reporter: string;
  time: string;
  distance?: string;
  address?: string;
}

const getSeededFindings = (cityName: string): CityFinding[] => {
  const norm = (cityName || 'Lawton').toLowerCase();
  
  if (norm.includes('lawton')) {
    return [
      { id: '1', category: 'Spotlight', title: 'Medicine Park & Bath Lake', description: 'Beautiful cobblestone resort town north of Lawton with natural swimming pools and gorgeous historic scenery.', votes: 24, reporter: 'Sarah Jenkins', time: '2h ago', distance: '12.4 mi', address: 'Medicine Park Town Center' },
      { id: '2', category: 'Alert', title: 'Speed Trap on Cache Road', description: 'Be careful driving east past Sheridan Rd. Police active near the high school crossing.', votes: 19, reporter: 'Marcus Vance', time: '4h ago', distance: '1.2 mi', address: 'Cache Rd & Sheridan Rd' },
      { id: '3', category: 'Trivia', title: 'Apache Land Lottery Origin', description: 'Lawton was founded in 1901 via a land lottery, drawing over 25,000 residents within just its first week!', votes: 12, reporter: 'Bobby Miller', time: '1d ago', distance: '0.5 mi', address: 'Lawton City Hall Archive' },
      { id: '4', category: 'Spotlight', title: 'Elmer Thomas Park Geese (Hidden Gems)', description: 'Great place to jog, but watch out near the lake shore, there is a large flock of friendly but very hungry geese today.', votes: 8, reporter: 'Elena Rostova', time: '1d ago', distance: '0.8 mi', address: 'Elmer Thomas Park Lake' },
    ];
  }
  
  if (norm.includes('austin')) {
    return [
      { id: '1', category: 'Spotlight', title: 'Barton Springs Hidden Cave', description: 'Located just past the bypass fence, there is a beautiful, quiet limestone spring alcove where the water is always 68°F.', votes: 42, reporter: 'Elena Taylor', time: '1h ago', distance: '1.4 mi', address: 'Barton Springs Rd Bypass' },
      { id: '2', category: 'Alert', title: 'I-35 North Construction Block', description: 'Left lane completely shut down near the lower deck split. Expect an extra 20 minute delay.', votes: 31, reporter: 'Elena Taylor', time: '3h ago', distance: '3.2 mi', address: 'I-35 near 15th St exit' },
      { id: '3', category: 'Trivia', title: 'Original Name: Waterloo', description: 'Austin was originally incorporated as Waterloo in 1839 before being renamed in honor of Stephen F. Austin.', votes: 25, reporter: 'Lionel Vance', time: '1d ago', distance: '0.2 mi', address: 'Waterloo Park' },
      { id: '4', category: 'Spotlight', title: 'Zilker Park Frisbee Meetup (Hidden Gems)', description: 'Over 50 residents playing casual ultimate frisbee near the great lawn. Free entry, bring snacks!', votes: 18, reporter: 'Nathan Davis', time: '2d ago', distance: '1.8 mi', address: 'Zilker Great Lawn' },
    ];
  }
  
  if (norm.includes('miami')) {
    return [
      { id: '1', category: 'Spotlight', title: 'Key Biscayne Secret Sunset Point', description: 'Head down to the third dirt path after the main bridge. Best unobstructed view of the skyline in the entire city.', votes: 56, reporter: 'Carlos Soler', time: '30m ago', distance: '4.5 mi', address: 'Key Biscayne Trail Head' },
      { id: '2', category: 'Alert', title: 'Brickell High Tide Flooding', description: 'Slight saltwater pooling on the streets near SE 12th St due to king tide conditions. Drive carefully.', votes: 44, reporter: 'Carlos Soler', time: '2h ago', distance: '0.3 mi', address: 'SE 12th St & Brickell Ave' },
      { id: '3', category: 'Trivia', title: 'Founded by a Woman', description: 'Miami is the only major American city conceived and founded by a woman—Julia Tuttle, "the Mother of Miami".', votes: 39, reporter: 'Carlos Soler', time: '1d ago', distance: '1.1 mi', address: 'Julia Tuttle Plaza' },
      { id: '4', category: 'Spotlight', title: 'Wynwood Walls Free Art Walk (Hidden Gems)', description: 'Local artists are hosting a live spray-painting showcase tonight in the alley behind NW 2nd Ave. Highly recommended!', votes: 27, reporter: 'Victoria Queen', time: '1d ago', distance: '2.1 mi', address: 'Wynwood Alley NW 2nd Ave' },
    ];
  }
  
  if (norm.includes('seattle')) {
    return [
      { id: '1', category: 'Spotlight', title: 'Waterfall Garden Park', description: 'A gorgeous, quiet 22-foot artificial waterfall hidden in the middle of Pioneer Square. Perfect place to read a book.', votes: 38, reporter: 'Rebecca Reynolds', time: '2h ago', distance: '0.4 mi', address: 'Pioneer Square Main Courtyard' },
      { id: '2', category: 'Alert', title: 'Slippery Cobblestones near Denny', description: 'Morning drizzle has made the steep bricks on Pike and Denny extremely slick. Watch your footing!', votes: 29, reporter: 'Rebecca Reynolds', time: '4h ago', distance: '1.5 mi', address: 'Pike St & Denny Way' },
      { id: '3', category: 'Trivia', title: 'Bertha Landes Pioneer', description: 'Seattle was the first major city in the United States to elect a female mayor, Bertha Landes, in 1926.', votes: 21, reporter: 'Rebecca Reynolds', time: '1d ago', distance: '0.1 mi', address: 'Seattle City Hall Portal' },
      { id: '4', category: 'Spotlight', title: 'Fremont Sunday Market (Hidden Gems)', description: 'Dozens of local vendors showing handmade clothing, antique furniture, and international street food today.', votes: 15, reporter: 'Nathan Davis', time: '2d ago', distance: '3.6 mi', address: 'Fremont Canal Park' },
    ];
  }
  
  if (norm.includes('new york') || norm.includes('nyc')) {
    return [
      { id: '1', category: 'Spotlight', title: 'Greenacre Park Waterfall', description: 'A stunning, lush pocket park on 51st St featuring a real 25-foot waterfall that completely drowns out city street noise.', votes: 65, reporter: 'Kertis Johnson', time: '1h ago', distance: '0.6 mi', address: '217 E 51st St' },
      { id: '2', category: 'Alert', title: 'L Train Delays Scheduled', description: 'L train running every 15 minutes due to track maintenance between 8th Ave and Lorimer St. Plan ahead.', votes: 48, reporter: 'Lisa Vance', time: '3h ago', distance: '1.9 mi', address: '14th St - Union Square Station' },
      { id: '3', category: 'Trivia', title: 'Longacre Square', description: 'Times Square was known as Longacre Square until 1904, when it was renamed after the New York Times moved its headquarters there.', votes: 33, reporter: 'Astrid Gazer', time: '1d ago', distance: '0.8 mi', address: '42nd St & Broadway' },
      { id: '4', category: 'Spotlight', title: 'Washington Square Park Jazz (Hidden Gems)', description: 'Local quartet playing incredible live bebop near the fountain. Large crowd gathered, high vibes!', votes: 22, reporter: 'Clara Pulsipher', time: '2d ago', distance: '2.4 mi', address: 'Washington Square Fountain' },
    ];
  }
  
  if (norm.includes('los angeles') || norm.includes('la ')) {
    return [
      { id: '1', category: 'Spotlight', title: "Amir's Garden in Griffith Park", description: 'A beautiful, volunteer-maintained shade garden oasis with picnic tables, hidden deep in the hills of Griffith Park.', votes: 47, reporter: 'John Beach', time: '2h ago', distance: '5.2 mi', address: 'Griffith Park Trail Post 4' },
      { id: '2', category: 'Alert', title: '405 South Congestion Alert', description: 'Debris in the carpool lane causing massive backups starting from the Getty Center exit. Avoid if possible.', votes: 35, reporter: 'Alex Driver', time: '4h ago', distance: '8.4 mi', address: 'I-405 Southbound near Getty exit' },
      { id: '3', category: 'Trivia', title: 'Los Pobladores Founders', description: 'Los Angeles was originally founded in 1781 by a group of 11 diverse families known as Los Pobladores.', votes: 28, reporter: 'John Beach', time: '1d ago', distance: '2.0 mi', address: 'El Pueblo de Los Angeles Monument' },
      { id: '4', category: 'Spotlight', title: 'Santa Monica Pier Twilight Concert (Hidden Gems)', description: 'Free live indie music right on the wooden deck starting at 7 PM. Bring a beach blanket!', votes: 19, reporter: 'Sarah Higgins', time: '2d ago', distance: '11.5 mi', address: 'Santa Monica Wooden Pier Deck' },
    ];
  }
  
  if (norm.includes('san francisco') || norm.includes('sf')) {
    return [
      { id: '1', category: 'Spotlight', title: '16th Avenue Tiled Steps', description: '163 stunning mosaic-tiled steps in Golden Gate Heights. Clamber up to the top for a breathtaking 360° view of the ocean.', votes: 52, reporter: 'Sarah Higgins', time: '1h ago', distance: '4.8 mi', address: 'Moraga St & 16th Ave' },
      { id: '2', category: 'Alert', title: 'Thick Karl the Fog on Bridge', description: 'Extremely dense fog rolling in over the Golden Gate Bridge. Visibility is down to under 50 feet, turn on headlights.', votes: 41, reporter: 'Sarah Higgins', time: '3h ago', distance: '6.2 mi', address: 'US-101 Golden Gate Crossing' },
      { id: '3', category: 'Trivia', title: 'Cable Cars Landmark', description: 'San Francisco\'s cable cars are the only national historic monument that can move!', votes: 30, reporter: 'Lionel Vance', time: '1d ago', distance: '1.4 mi', address: 'Powell & Market Turntable' },
      { id: '4', category: 'Spotlight', title: 'Presidio Picnic Food Trucks (Hidden Gems)', description: 'Over 15 gourmet food trucks gathered on the main lawn today. Try the garlic noodles and matcha ice cream!', votes: 24, reporter: 'Thomas Baker', time: '2d ago', distance: '5.5 mi', address: 'Presidio Main Parade Lawn' },
    ];
  }
  
  return [
    { id: '1', category: 'Spotlight', title: 'Scenic Downtown Overlook', description: 'Excellent little bench with view of the town skyline. Perfect for sunset or quiet reading.', votes: 12, reporter: 'Nathan Davis', time: '4h ago', distance: '1.2 mi', address: 'Summit Way Park Lookout' },
    { id: '2', category: 'Alert', title: 'Main Street Lane Closure', description: 'Right lane blocked for construction between 4th and 5th avenues. Slight morning delays.', votes: 9, reporter: 'Marcus Vance', time: '5h ago', distance: '0.5 mi', address: 'Main St & 4th Ave' },
    { id: '3', category: 'Trivia', title: 'Historic Founder History', description: 'The town was originally incorporated in the late 19th century and served as an active railway trade hub.', votes: 7, reporter: 'Sarah Jenkins', time: '1d ago', distance: '0.3 mi', address: 'Old Town Train Depot Square' },
  ];
};

interface DiscoverProps {
  user: UserProfile;
  gamification: GamificationState;
  isPremium: boolean;
  onClaimDaily: () => void;
  currentCityName?: string;
}

export default function Discover({
  user,
  gamification,
  isPremium,
  onClaimDaily,
  currentCityName = "Lawton"
}: DiscoverProps) {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'All' | 'Spotlight' | 'Alert' | 'Trivia'>('All');
  const [navigationFinding, setNavigationFinding] = useState<CityFinding | null>(null);
  const [cityFindings, setCityFindings] = useState<CityFinding[]>(() => getSeededFindings(currentCityName));
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState<'Spotlight' | 'Alert' | 'Trivia'>('Spotlight');
  const [newAddress, setNewAddress] = useState('');

  // Sync findings when city changes
  useEffect(() => {
    setCityFindings(getSeededFindings(currentCityName));
  }, [currentCityName]);

  const handleAddFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    const added: CityFinding = {
      id: `finding-${Date.now()}`,
      category: newCat,
      title: newTitle.trim(),
      description: newDesc.trim(),
      votes: 1,
      reporter: user.username,
      time: 'Just now',
      distance: '0.1 mi',
      address: newAddress.trim() || 'Near current location'
    };

    setCityFindings(prev => [added, ...prev]);
    setNewTitle('');
    setNewDesc('');
    setNewAddress('');
    setShowAddForm(false);
  };

  const handleUpvote = (id: string) => {
    setCityFindings(prev => prev.map(f => f.id === id ? { ...f, votes: f.votes + 1 } : f));
  };

  return (
    <div className="bg-white rounded-[2rem] p-5 sm:p-6 border border-gray-100 shadow-xl space-y-4" id="discover-container">
      
      {/* 1. Header Row (Exactly matching the white card background + gold reward pill) */}
      <div className="flex items-center justify-between gap-3 pb-1" id="discover-header-row">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 font-black tracking-widest uppercase block">DISCOVER</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="font-extrabold text-lg text-gray-900 tracking-tight">Your City: <span className="text-cyan-600">{currentCityName}</span></span>
          </div>
        </div>

        {/* Daily Reward Capsule */}
        <button
          id="discover-claim-reward-pill"
          onClick={gamification.daily_reward_claimed ? undefined : onClaimDaily}
          disabled={gamification.daily_reward_claimed}
          className={`px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-all border shrink-0 ${
            gamification.daily_reward_claimed
              ? 'bg-amber-50 border-amber-200 text-amber-500/60 cursor-default opacity-80'
              : 'bg-[#FEF9C3] border-[#FBBF24]/80 text-[#B45309] hover:bg-[#FEF9C3]/80 active:scale-95 cursor-pointer shadow-sm animate-pulse'
          }`}
        >
          <span className="text-xs select-none">🎁</span>
          <span>{gamification.daily_reward_claimed ? 'Claimed' : 'Daily Reward'}</span>
        </button>
      </div>

      {/* 2. Main Intel Content */}
      <div className="min-h-[280px]" id="discover-content-router">
        <div className="space-y-4" id="discover-findings-tab">
          {/* Discover Header and Form Trigger */}
          <div className="flex items-center justify-between px-1">
            <div className="text-left">
              <span className="text-[10px] text-cyan-600 font-black tracking-wider uppercase block">LOCAL DISCOVERIES & INTEL</span>
              <span className="text-[11px] text-gray-500 font-medium">Authentic citizen reports, hazards & local finds</span>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-extrabold rounded-lg flex items-center gap-1 uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Report Finding
            </button>
          </div>

          {/* Collapsible Add Form */}
          <AnimatePresence>
            {showAddForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddFinding}
                className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-left space-y-3 overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Category</label>
                    <select
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value as any)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Spotlight">⭐ Spotlight (Hidden Gem)</option>
                      <option value="Alert">🚨 Alert (Safety/Traffic)</option>
                      <option value="Trivia">🎓 Trivia (History)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Finding Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Secret Rooftop Bench"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-cyan-500"
                      maxLength={50}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Location / Address</label>
                    <input
                      type="text"
                      placeholder="e.g. 5th Ave & Main St"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-cyan-500"
                      maxLength={60}
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <span className="text-[10px] text-gray-400 italic mb-2">Distance will be calculated automatically based on city center.</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">Finding Description</label>
                  <textarea
                    placeholder="Share exact directions or details..."
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:border-cyan-500 resize-none"
                    maxLength={180}
                    required
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1 bg-gray-200 text-gray-700 text-[10px] font-black rounded-lg uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1 bg-[#111632] hover:bg-slate-800 text-white text-[10px] font-black rounded-lg uppercase tracking-wider shadow-sm cursor-pointer"
                  >
                    Submit finding (+10 pts)
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Quick Category Filters */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none" id="findings-category-pills">
            {(['All', 'Spotlight', 'Alert', 'Trivia'] as const).map((cat) => {
              const label = cat === 'All' ? '🌐 All' : cat === 'Spotlight' ? '⭐ Hidden Gems' : cat === 'Alert' ? '🚨 Safety' : '🎓 Trivia';
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={`px-3 py-1 text-[10px] font-black uppercase rounded-full border transition-all shrink-0 cursor-pointer ${
                    activeCategoryFilter === cat
                      ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm shadow-cyan-600/20'
                      : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Findings Feed */}
          <div className="space-y-3">
            {cityFindings
              .filter(f => activeCategoryFilter === 'All' || f.category === activeCategoryFilter)
              .map((finding) => {
                // Determine styling based on category
                const catStyles = {
                  Spotlight: { bg: 'bg-emerald-50 border-emerald-100 text-emerald-700', label: '⭐ Hidden Gem' },
                  Alert: { bg: 'bg-rose-50 border-rose-100 text-rose-700', label: '🚨 Safety Alert' },
                  Trivia: { bg: 'bg-purple-50 border-purple-100 text-purple-700', label: '🎓 City Trivia' }
                }[finding.category] || { bg: 'bg-gray-50 border-gray-100 text-gray-700', label: 'Finding' };

                return (
                  <div
                    key={finding.id}
                    className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-start justify-between gap-4 text-left transition-all hover:border-gray-200 hover:shadow"
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border ${catStyles.bg}`}>
                          {catStyles.label}
                        </span>
                        <span className="text-[9px] text-gray-400 font-semibold">
                          Reported by <span className="font-bold text-gray-600">@{finding.reporter}</span> • {finding.time}
                        </span>
                        {finding.votes >= 15 && (
                          <span className="bg-cyan-50 text-cyan-700 border border-cyan-100 text-[8px] font-black px-1.5 py-0.2 rounded-md uppercase tracking-widest">Verified ✓</span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-black text-gray-900 tracking-tight leading-snug">
                          {finding.title}
                        </h4>
                        {finding.address && (
                          <div className="flex items-center gap-1 text-[10px] text-gray-500 font-bold mt-0.5">
                            <MapPin className="w-3 h-3 text-cyan-600 shrink-0" />
                            <span>{finding.address}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-gray-600 font-medium leading-relaxed">
                        {finding.description}
                      </p>

                      <div className="pt-1 flex items-center gap-2">
                        <button
                          onClick={() => setNavigationFinding(finding)}
                          className="px-3 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-[9px] font-black uppercase tracking-wider rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border border-cyan-200/50"
                        >
                          <span>🧭</span> Get Route {finding.distance && `(${finding.distance})`}
                        </button>
                      </div>
                    </div>

                    {/* Interactive Vote Action */}
                    <div className="shrink-0 flex flex-col items-center justify-center gap-1 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2">
                      <button
                        onClick={() => handleUpvote(finding.id)}
                        className="text-gray-400 hover:text-cyan-600 transition-colors active:scale-95 cursor-pointer"
                        title="Upvote finding"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 fill-current" />
                      </button>
                      <span className="text-xs font-black text-gray-800 leading-none">
                        {finding.votes}
                      </span>
                      <span className="text-[7px] text-gray-400 font-black uppercase tracking-wider">Votes</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Global GPS Navigation Simulator Modal */}
        <AnimatePresence>
          {navigationFinding && (
            <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-[#0A0D28] text-white border border-cyan-500/30 rounded-3xl p-6 w-full max-w-md shadow-2xl relative overflow-hidden text-left"
              >
                {/* Glowing Accent Lines */}
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                
                <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🧭</span>
                    <div>
                      <h3 className="text-sm font-black text-white tracking-wide uppercase">VIBE GPS HUD</h3>
                      <p className="text-[10px] text-[#00D9FF] font-mono leading-none">Calculating optimal walking route...</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setNavigationFinding(null)}
                    className="text-gray-400 hover:text-white text-xs font-bold bg-white/5 hover:bg-white/10 px-2 py-1 rounded-md"
                  >
                    Exit
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Address / Destination Info Card */}
                  <div className="bg-[#11153E] border border-[#00D9FF]/10 rounded-2xl p-4">
                    <span className="text-[8px] text-[#00D9FF] font-black uppercase tracking-wider block">DESTINATION</span>
                    <h4 className="text-sm font-black text-white mt-1">{navigationFinding.title}</h4>
                    <p className="text-xs text-gray-400 mt-1">{navigationFinding.address || "Near Town Center"}</p>
                    
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/5 text-center">
                      <div>
                        <span className="text-[9px] text-gray-500 font-extrabold block uppercase">Distance</span>
                        <span className="text-xs font-black text-[#00D9FF]">{navigationFinding.distance || "0.4 mi"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 font-extrabold block uppercase">Est. Time</span>
                        <span className="text-xs font-black text-[#00D9FF]">~ 6 mins</span>
                      </div>
                    </div>
                  </div>

                  {/* Step-by-Step Directions */}
                  <div className="space-y-2.5">
                    <span className="text-[9px] text-gray-500 font-black uppercase tracking-wider block">NAVIGATION STEPS</span>
                    
                    <div className="space-y-2 font-mono text-xs text-gray-300">
                      <div className="flex gap-2 items-start bg-cyan-950/20 p-2 border border-cyan-900/40 rounded-xl">
                        <span className="text-cyan-400 shrink-0">📍</span>
                        <span>Head north on current street toward nearest crosswalk (0.1 mi)</span>
                      </div>
                      <div className="flex gap-2 items-start p-2 hover:bg-white/2 rounded-xl">
                        <span className="text-gray-500 shrink-0">↗️</span>
                        <span>Turn right onto Cache Road or corresponding main boulevard (0.2 mi)</span>
                      </div>
                      <div className="flex gap-2 items-start p-2 hover:bg-white/2 rounded-xl">
                        <span className="text-gray-500 shrink-0">🏁</span>
                        <span>Destination is on your right. Follow signs to <strong>{navigationFinding.title}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Path Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[8px] text-gray-500 font-black">
                      <span>YOUR GPS COORDS</span>
                      <span>SIGNAL EXCELLENT</span>
                    </div>
                    <div className="h-1 bg-[#1A204C] rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-400 animate-pulse w-full" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Help notice block (White-compatible style) */}
      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-3 flex items-center gap-2.5 shadow-inner text-left">
        <TrendingUp className="w-4 h-4 text-cyan-500 shrink-0" />
        <span className="text-[10px] text-gray-500 font-semibold leading-relaxed">
          Report road hazards, local coffee pop-ups, historical trivia notes, and community hotspots to keep your city up to date!
        </span>
      </div>

    </div>
  );
}
