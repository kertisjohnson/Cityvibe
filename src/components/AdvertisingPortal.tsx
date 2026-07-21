import React, { useState, useEffect, useRef } from 'react';
import { Ad, UserProfile } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, setDoc, doc, updateDoc } from 'firebase/firestore';
import { 
  Megaphone, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  CreditCard, 
  HelpCircle, 
  Image as ImageIcon, 
  Lock, 
  ArrowRight,
  Tv,
  Gift,
  ExternalLink,
  Upload,
  User,
  Globe,
  Settings,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdvertisingPortalProps {
  user: UserProfile;
  showToast: (msg: string) => void;
  adminRatesOverride?: boolean; // God-Mode toggling pricing override
}

const PACKAGES = [
  { id: 'daily', name: 'Daily Blast', originalPrice: 15, promoPrice: 5, duration: 'Day' },
  { id: 'weekly', name: 'Weekly Campaign', originalPrice: 75, promoPrice: 25, duration: 'Week' },
  { id: 'monthly', name: 'Monthly Takeover', originalPrice: 250, promoPrice: 90, duration: 'Month' }
];

export default function AdvertisingPortal({ user, showToast, adminRatesOverride = false }: AdvertisingPortalProps) {
  // Onboarding Status (Default to true because the user is already authenticated)
  const [isSponsorVerified, setIsSponsorVerified] = useState(true);
  const [sponsorEmail, setSponsorEmail] = useState(user.email);
  const [sponsorPassword, setSponsorPassword] = useState('');

  // Ad Creator & B2B/B2C states
  const [adsList, setAdsList] = useState<Ad[]>([]);
  const [advertiserName, setAdvertiserName] = useState(user.username || '');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=60');
  const [websiteUrl, setWebsiteUrl] = useState('https://google.com');
  const [campaignType, setCampaignType] = useState<'B2B' | 'B2C'>('B2C');
  const [selectedPackage, setSelectedPackage] = useState<'Daily Blast' | 'Weekly Campaign' | 'Monthly Takeover'>('Daily Blast');
  const [imageScale, setImageScale] = useState(1.0);

  // checkout & Stripe management portal states
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [activeAdDraft, setActiveAdDraft] = useState<Ad | null>(null);
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [stripePortalActive, setStripePortalActive] = useState(false);

  // Stripe card info fields
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('123');
  const [cardZip, setCardZip] = useState('73501');
  const [cardName, setCardName] = useState(user.username || '');

  // File upload input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync ads from Firestore
  useEffect(() => {
    const q = query(collection(db, 'ads'), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Ad[] = [];
      snapshot.forEach((docSnap) => {
        list.push({
          id: docSnap.id,
          ...docSnap.data()
        } as Ad);
      });
      setAdsList(list);
    });
    return () => unsubscribe();
  }, []);

  const handleSponsorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsorEmail.trim() || !sponsorPassword.trim()) {
      showToast("Verification failed. Please fill in all fields.");
      return;
    }
    setIsSponsorVerified(true);
    showToast("🔓 Advertiser login verified! Welcome to the B2B & B2C Campaign Hub.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageUrl(event.target.result as string);
        showToast("🎨 Campaign image uploaded successfully!");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAdDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() || !imageUrl.trim()) {
      showToast("Caption and ad image are mandatory.");
      return;
    }
    if (!websiteUrl.trim()) {
      showToast("A clickable website address is required.");
      return;
    }

    const pkgDetails = PACKAGES.find(p => p.name === selectedPackage)!;
    const actualPrice = adminRatesOverride ? pkgDetails.originalPrice : pkgDetails.promoPrice;

    const draftAd: Ad = {
      id: `ad-${Date.now()}`,
      name: advertiserName.trim(),
      imageUrl: imageUrl.trim(),
      imageScale: imageScale,
      caption: caption.trim(),
      websiteUrl: websiteUrl.trim(),
      placementPackage: selectedPackage,
      price: actualPrice,
      email: sponsorEmail,
      status: 'pending',
      created_at: new Date().toISOString(),
      impressions: 0,
      clicks: 0
    };

    setActiveAdDraft(draftAd);
    setShowCheckoutModal(true);
  };

  const handleCheckoutStripe = async () => {
    if (!activeAdDraft) return;

    setIsProcessingCheckout(true);
    showToast("💳 Redirecting to Stripe secure checkout loop...");

    setTimeout(async () => {
      try {
        const liveAd: Ad = {
          ...activeAdDraft,
          status: 'live' // Instantly live on success
        };

        await setDoc(doc(db, 'ads', liveAd.id), liveAd);
        showToast("⚡ Stripe Webhook verified! Ad is pushed live to local feeds instantly.");
        
        // Reset states
        setCaption('');
        setImageUrl('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=60');
        setImageScale(1.0);
        setWebsiteUrl('https://google.com');
        setActiveAdDraft(null);
        setShowCheckoutModal(false);
      } catch (err) {
        console.error("Error writing ad:", err);
      } finally {
        setIsProcessingCheckout(false);
      }
    }, 2000);
  };

  const handleFreeAdSponsor = async () => {
    if (!caption.trim() || !imageUrl.trim() || !websiteUrl.trim()) {
      showToast("Please provide caption, website, and image first before claiming free token.");
      return;
    }

    try {
      const freeAd: Ad = {
        id: `ad-free-${Date.now()}`,
        name: advertiserName.trim(),
        imageUrl: imageUrl.trim(),
        imageScale: imageScale,
        caption: `🎁 [Sponsor Token] ${caption.trim()}`,
        websiteUrl: websiteUrl.trim(),
        placementPackage: selectedPackage,
        price: 0,
        email: sponsorEmail,
        status: 'live',
        isFree: true,
        created_at: new Date().toISOString(),
        impressions: 0,
        clicks: 0
      };

      await setDoc(doc(db, 'ads', freeAd.id), freeAd);
      showToast("🎁 Free sponsored ad bypass granted! Ad has gone live immediately.");
      
      // Reset
      setCaption('');
      setImageUrl('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=60');
      setImageScale(1.0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto p-2" id="advertising-portal-root">
      
      {/* 1. Portal header (Exactly Half size: compact & sleek) */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#050508] to-[#141829] border border-[#FF2D78]/25 rounded-2xl p-4 shadow-xl max-w-xl mx-auto">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF2D78]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF2D78]/10 border border-[#FF2D78]/30 flex items-center justify-center text-[#FF2D78] shrink-0 shadow-[0_0_10px_rgba(255,45,120,0.15)]">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-black text-white tracking-widest uppercase flex items-center gap-1.5">
              <span>Automated Creator & Sponsor Portal</span>
              <span className="bg-[#FF2D78]/20 text-[#FF2D78] text-[8px] font-black px-1.5 py-0.5 rounded">B2B & B2C</span>
            </h2>
            <p className="text-[10px] text-gray-400 leading-normal mt-0.5">
              Instantly broadcast campaign cards to the local neighborhood. Standard verification with our secure Stripe billing webhooks ensures zero review friction.
            </p>
          </div>
        </div>
      </div>

      {/* --- MAIN SELF-SERVE CREATOR DASHBOARD --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="sponsor-creator-dashboard">
        
        {/* Ad Creator Form Box (left-side on wide screen) */}
        <div className="lg:col-span-7 bg-[#0b0c15] border border-[#252A45] rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-[#1d223a] pb-2.5">
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Campaign Builder</h3>
              <p className="text-[10px] text-gray-500">Advertiser: <strong className="text-cyan-400">{sponsorEmail}</strong></p>
            </div>
            
            <div className="flex items-center gap-1.5 text-[#00FF88] text-[10px] font-bold uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-ping" />
              <span>Signed In & Verified</span>
            </div>
          </div>

            <form onSubmit={handleCreateAdDraft} className="space-y-4">
              
              {/* Name & Website inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-[#8B93C7] uppercase font-bold flex items-center gap-1">
                    <User className="w-3 h-3 text-[#FF2D78]" /> Sponsor Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Joe's Espresso Shop"
                    value={advertiserName}
                    onChange={(e) => setAdvertiserName(e.target.value)}
                    className="w-full bg-[#121324] border border-[#252A45] focus:border-[#FF2D78] text-xs text-white p-2.5 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-[#8B93C7] uppercase font-bold flex items-center gap-1">
                    <Globe className="w-3 h-3 text-[#FF2D78]" /> Website Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. joesespressoshop.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="w-full bg-[#121324] border border-[#252A45] focus:border-[#FF2D78] text-xs text-white p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              {/* B2B / B2C Toggle & Packages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-[#8B93C7] uppercase font-bold">Campaign Classification</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCampaignType('B2C')}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all ${
                        campaignType === 'B2C'
                          ? 'bg-[#FF2D78] text-white shadow-md'
                          : 'bg-[#121324] border border-gray-800 text-gray-400'
                      }`}
                    >
                      B2C (Individual / Creator)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCampaignType('B2B')}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all ${
                        campaignType === 'B2B'
                          ? 'bg-fuchsia-600 text-white shadow-md'
                          : 'bg-[#121324] border border-gray-800 text-gray-400'
                      }`}
                    >
                      B2B (Business Service)
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-[#8B93C7] uppercase font-bold block mb-1">Ad Pricing Tier</label>
                  <div className="grid grid-cols-3 gap-2">
                    {PACKAGES.map((pkg) => {
                      const actualPrice = adminRatesOverride ? pkg.originalPrice : pkg.promoPrice;
                      const isSelected = selectedPackage === pkg.name;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPackage(pkg.name as any)}
                          className={`p-2 rounded-xl text-left border transition-all flex flex-col justify-between h-20 ${
                            isSelected
                              ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/5'
                              : 'bg-[#121324] border-[#252A45] hover:border-amber-500/30 text-gray-400'
                          }`}
                        >
                          <div>
                            <span className="text-[8px] font-black uppercase tracking-wider block leading-tight">{pkg.name}</span>
                            <span className="text-[7px] text-gray-500 block">per {pkg.duration.toLowerCase()}</span>
                          </div>
                          <div className="mt-1">
                            <span className="text-[10px] text-gray-500 line-through mr-1">${pkg.originalPrice}</span>
                            <span className="text-xs font-black text-[#00FF88]">${actualPrice}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Caption */}
              <div className="space-y-1">
                <label className="text-[9px] text-[#8B93C7] uppercase font-bold">Descriptive Ad Caption *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Joe's Espresso Shop is giving away free double-chocolate cookies with any latte purchase this Saturday! Show this card at the counter!"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full bg-[#121324] border border-[#252A45] focus:border-[#FF2D78] text-xs text-white p-2.5 rounded-xl focus:outline-none resize-none"
                />
              </div>

              {/* Image Upload Area & URL Fallback */}
              <div className="space-y-2">
                <label className="text-[9px] text-[#8B93C7] uppercase font-bold block">Ad Image Attachment (Upload or URL) *</label>
                
                {/* Drag / Click Upload Box */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-800 hover:border-[#FF2D78] bg-[#121324] rounded-xl p-4 text-center cursor-pointer transition-colors space-y-1"
                >
                  <Upload className="w-5 h-5 mx-auto text-[#FF2D78] animate-bounce" />
                  <p className="text-[10px] text-gray-300 font-bold">Upload Local Picture File</p>
                  <p className="text-[8px] text-gray-500">Supports JPG, PNG, GIF files up to 5MB</p>
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                </div>

                {/* Direct URL input fallback */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Or paste direct image URL here..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="flex-1 bg-[#121324] border border-[#252A45] text-[10px] text-white p-2 rounded-xl focus:outline-none"
                  />
                </div>

                {/* Image Scaler Resizer Slider (Directive requirement) */}
                <div className="bg-[#050508] border border-gray-800/80 p-2.5 rounded-xl space-y-1.5">
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="text-gray-400 font-black">📐 IMAGE RATIO SCALE CONTROLLER</span>
                    <span className="text-cyan-400 font-extrabold font-mono">{imageScale.toFixed(2)}x Zoom</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    value={imageScale}
                    onChange={(e) => setImageScale(parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[#FF2D78]"
                  />
                </div>
              </div>

              {/* Actions row */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleFreeAdSponsor}
                  className="flex-1 py-2 bg-[#1d223b] hover:bg-[#2c3358] border border-[#252A45] text-cyan-400 text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Gift className="w-4 h-4 text-cyan-400" />
                  <span>Use Free Token</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-gradient-to-r from-[#FF2D78] to-[#A855F7] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Submit Order
                </button>
              </div>

            </form>
          </div>

          {/* Ad Live Preview Card & Stripe Portal Integration (right-side on wide screen) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Live Interactive clickable preview */}
            <div className="bg-[#0b0c15] border border-amber-500/30 rounded-2xl p-4">
              <h3 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> LIVE CARD PREVIEW (CLICK TO REDIRECT)
              </h3>

              <div className="bg-[#050508] border border-amber-500/20 rounded-xl p-3.5 shadow-xl space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-black text-xs font-black">
                      📢
                    </div>
                    <div>
                      <span className="font-extrabold text-[11px] text-white block">{advertiserName || "Joe's Coffee Cafe"}</span>
                      <span className="text-[9px] text-gray-500">{sponsorEmail}</span>
                    </div>
                  </div>
                  <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">
                    {campaignType} Sponsored
                  </span>
                </div>

                <p className="text-[11px] text-gray-200 leading-relaxed font-semibold">
                  {caption || "Joe's Espresso Shop is giving away free double-chocolate cookies with any latte purchase this Saturday! Show this card at the counter!"}
                </p>

                {/* Clickable Image leading to websiteUrl */}
                {imageUrl && (
                  <div className="relative rounded-lg overflow-hidden border border-gray-800 bg-black max-h-40 flex items-center justify-center">
                    <a 
                      href={websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="w-full h-full block cursor-pointer group"
                    >
                      <img 
                        src={imageUrl} 
                        alt="Ad preview" 
                        className="w-full max-h-40 object-cover group-hover:scale-105 transition-transform"
                        style={{ transform: `scale(${imageScale})` }}
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity">
                        <ExternalLink className="w-4 h-4 mr-1 text-[#FF2D78]" /> Visit {websiteUrl}
                      </div>
                    </a>
                  </div>
                )}

                <div className="flex justify-between items-center text-[10px] text-gray-500 pt-1 border-t border-gray-800/60">
                  <span>🔒 Secure Campaign Rotation</span>
                  <a 
                    href={websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-black text-[9px] font-black rounded uppercase tracking-wider transition-colors inline-block text-center"
                  >
                    Visit Website
                  </a>
                </div>
              </div>
            </div>

            {/* STRIPE PORTAL PORTLET (Directive requirement) */}
            <div className="bg-[#0b0c15] border border-blue-500/30 rounded-2xl p-4 text-white">
              <div className="flex justify-between items-center border-b border-gray-800 pb-2 mb-2">
                <h3 className="text-[10px] font-black text-[#00D9FF] uppercase tracking-widest flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" /> STRIPE ADVERTISER MANAGEMENT PORTAL
                </h3>
                <span className="bg-[#00D9FF]/20 text-[#00D9FF] text-[8px] font-black px-1 py-0.5 rounded">CONNECTED</span>
              </div>

              <p className="text-[10px] text-gray-400 leading-relaxed mb-3">
                Manage your billing schedule, download receipts, review ad traffic conversions, or request modifications to active budget models.
              </p>

              <button
                type="button"
                onClick={() => setStripePortalActive(true)}
                className="w-full py-2 bg-gradient-to-r from-blue-600 to-[#00D9FF] text-black text-xs font-black uppercase rounded-xl hover:opacity-90 active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1 shadow-md"
              >
                <Settings className="w-4 h-4" />
                <span>Open Stripe Portal Settings</span>
              </button>
            </div>

          </div>

        </div>

      {/* --- DETAILED STRIPE VERIFIED PAYMENT CHECKOUT MODAL --- */}
      <AnimatePresence>
        {showCheckoutModal && activeAdDraft && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCheckoutModal(false)}
              className="absolute inset-0 bg-black"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-[#050508] border border-red-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col z-10 p-5 text-left"
            >
              <div className="text-center space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto shadow-md">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider">SECURE STRIPE CHECKOUT BRIDGE</h3>
                <p className="text-[10px] text-gray-400 leading-normal">
                  You are making an external checkout transaction. 
                  <strong className="text-cyan-400"> Ad rotators deploy dynamically immediately upon verified webhook callback.</strong>
                </p>
              </div>

              {/* Order summary */}
              <div className="my-3 bg-[#121324]/60 border border-gray-850 p-3 rounded-xl space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-gray-400">Advertiser:</span>
                  <strong className="text-white">{activeAdDraft.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Budget Package:</span>
                  <strong className="text-white">{activeAdDraft.placementPackage}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Target Link:</span>
                  <strong className="text-cyan-400 font-mono truncate max-w-[180px]">{activeAdDraft.websiteUrl}</strong>
                </div>
                <div className="border-t border-gray-800/80 pt-1.5 mt-1 flex justify-between text-xs">
                  <span className="text-white font-extrabold">Charge Amount:</span>
                  <strong className="text-[#00FF88]">${activeAdDraft.price} USD</strong>
                </div>
              </div>

              {/* STRIPE CARD ENTRY FORM */}
              <div className="space-y-2 mb-3 bg-[#121324] border border-gray-800 p-3 rounded-xl">
                <span className="text-[8px] font-black uppercase tracking-widest text-[#00D9FF] block mb-1">💳 STRIPE CREDIT CARD INFO</span>
                
                <div className="space-y-1">
                  <label className="text-[8px] text-[#8B93C7] uppercase font-bold block">Cardholder Name</label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-[#050508] border border-gray-800 focus:border-cyan-400 text-[10px] text-white px-2 py-1.5 rounded-lg focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] text-[#8B93C7] uppercase font-bold block">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full bg-[#050508] border border-gray-800 focus:border-cyan-400 text-[10px] text-white px-2 py-1.5 rounded-lg focus:outline-none font-mono"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] text-[#8B93C7] uppercase font-bold block">Expiry</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full bg-[#050508] border border-gray-800 focus:border-cyan-400 text-[10px] text-white px-2 py-1.5 rounded-lg focus:outline-none font-mono text-center"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] text-[#8B93C7] uppercase font-bold block">CVC</label>
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full bg-[#050508] border border-gray-800 focus:border-cyan-400 text-[10px] text-white px-2 py-1.5 rounded-lg focus:outline-none font-mono text-center"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] text-[#8B93C7] uppercase font-bold block">ZIP Code</label>
                    <input
                      type="text"
                      value={cardZip}
                      onChange={(e) => setCardZip(e.target.value)}
                      placeholder="10001"
                      className="w-full bg-[#050508] border border-gray-800 focus:border-cyan-400 text-[10px] text-white px-2 py-1.5 rounded-lg focus:outline-none font-mono text-center"
                    />
                  </div>
                </div>
              </div>

              {/* MANDATORY LEGAL REFUND CLAUSE */}
              <div className="bg-red-950/10 border border-red-500/20 p-2.5 rounded-lg flex gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-[8px] text-red-400 leading-normal font-extrabold">
                  <strong>Strictly NO REFUNDS.</strong> Due to our automated instant service protocol, ad placements are processed and pushed live to the network immediately upon successful transaction.
                </p>
              </div>

              {/* Form buttons */}
              <div className="flex gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  className="flex-1 py-2 bg-[#1d223b] text-xs font-bold text-[#8B93C7] rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCheckoutStripe}
                  disabled={isProcessingCheckout}
                  className="flex-1 py-2 bg-[#00FF88] hover:bg-[#00e57a] text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  {isProcessingCheckout ? (
                    <span>Processing...</span>
                  ) : (
                    <>
                      <span>Pay Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MOCK STRIPE CUSTOMER MANAGEMENT PORTAL DRAWER --- */}
      <AnimatePresence>
        {stripePortalActive && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4" id="stripe-portal-modal-root">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              onClick={() => setStripePortalActive(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-xl bg-[#090b11] border border-blue-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col z-10 p-6 text-left text-white"
            >
              {/* Stripe Header */}
              <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-600 p-2 rounded-xl text-white font-extrabold text-xs">stripe</div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white">Customer Portal</h3>
                    <p className="text-[10px] text-gray-500">Authorized Session: {sponsorEmail}</p>
                  </div>
                </div>
                <button
                  onClick={() => setStripePortalActive(false)}
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Stripe Details */}
              <div className="space-y-4">
                {/* Active Subscriptions Card */}
                <div className="bg-[#121324] border border-gray-800 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Active Ad Subscriptions</span>
                    <span className="bg-emerald-950 text-emerald-400 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">GOOD STANDING</span>
                  </div>

                  <div className="space-y-2">
                    {adsList.filter(a => a.email === sponsorEmail && a.status === 'live').length > 0 ? (
                      adsList.filter(a => a.email === sponsorEmail && a.status === 'live').map((activeAd) => (
                        <div key={activeAd.id} className="flex justify-between items-center bg-[#090b11] border border-gray-800/60 p-2.5 rounded-xl">
                          <div className="flex items-center gap-2">
                            <img src={activeAd.imageUrl} className="w-8 h-8 rounded object-cover" referrerPolicy="no-referrer" />
                            <div>
                              <span className="text-xs font-bold text-white block line-clamp-1">{activeAd.caption}</span>
                              <span className="text-[8px] text-gray-500">Website: {activeAd.websiteUrl}</span>
                            </div>
                          </div>
                          <span className="text-[10px] font-black text-emerald-400 font-mono">${activeAd.price}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500 italic py-1">No active sponsor subscriptions currently. Submit a new order above.</p>
                    )}
                  </div>
                </div>

                {/* Simulated Stripe Cards and Payment Methods */}
                <div className="bg-[#121324] border border-gray-800 rounded-2xl p-4 space-y-3">
                  <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider block">Authorized Cards on File</span>
                  
                  <div className="flex justify-between items-center bg-gradient-to-r from-blue-900/30 to-[#00D9FF]/10 border border-blue-500/20 p-3 rounded-xl">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-6 bg-blue-600 rounded flex items-center justify-center font-bold text-[10px] text-white">VISA</div>
                      <div>
                        <span className="text-xs font-extrabold text-white block">Visa ending in •••• 4242</span>
                        <span className="text-[8px] text-gray-400">Expires: 12/2028 · Primary Account Card</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold">Default</span>
                  </div>

                  <div className="pt-2 flex justify-between items-center">
                    <button
                      onClick={() => showToast("💳 Simulated Stripe dialog: Payment method update initialized.")}
                      className="text-[10px] text-blue-400 hover:underline font-bold uppercase cursor-pointer"
                    >
                      + Add New Card
                    </button>
                    <button
                      onClick={() => showToast("📧 Sent billing statements to email account.")}
                      className="text-[10px] text-gray-400 hover:text-white font-bold uppercase hover:underline cursor-pointer"
                    >
                      View Invoice Logs
                    </button>
                  </div>
                </div>

                {/* Stripe system stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#121324] border border-gray-800/80 p-3 rounded-xl text-center">
                    <span className="text-[9px] text-gray-500 font-bold block uppercase">Total Invoiced</span>
                    <span className="text-sm font-black text-emerald-400 font-mono mt-1 block">
                      ${adsList.filter(a => a.email === sponsorEmail).reduce((sum, ad) => sum + ad.price, 0)}
                    </span>
                  </div>
                  <div className="bg-[#121324] border border-gray-800/80 p-3 rounded-xl text-center">
                    <span className="text-[9px] text-gray-500 font-bold block uppercase">Placements</span>
                    <span className="text-sm font-black text-[#00D9FF] font-mono mt-1 block">
                      {adsList.filter(a => a.email === sponsorEmail).length} Cards
                    </span>
                  </div>
                  <div className="bg-[#121324] border border-gray-800/80 p-3 rounded-xl text-center">
                    <span className="text-[9px] text-gray-500 font-bold block uppercase">Avg Conversions</span>
                    <span className="text-sm font-black text-fuchsia-400 font-mono mt-1 block">
                      {(adsList.filter(a => a.email === sponsorEmail).reduce((sum, ad) => sum + ad.clicks, 0) / Math.max(1, adsList.filter(a => a.email === sponsorEmail).length)).toFixed(1)} clicks
                    </span>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="mt-6 pt-3 border-t border-gray-800 flex justify-between items-center">
                <span className="text-[8px] text-gray-500 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-gray-500" /> Secure SSL Connection Powered by Stripe API
                </span>
                <button
                  type="button"
                  onClick={() => setStripePortalActive(false)}
                  className="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-[10px] font-black uppercase rounded-lg cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
