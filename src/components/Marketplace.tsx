import React, { useState, useEffect } from 'react';
import { Listing, TradeOffer, UserProfile, Message } from '../types';
import { db, sendMessageToDb } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, setDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { 
  ShoppingBag, 
  Tag, 
  Search, 
  SlidersHorizontal, 
  Plus, 
  ChevronRight, 
  X, 
  Image as ImageIcon, 
  Clock, 
  Coins, 
  Heart, 
  ArrowRightLeft, 
  User, 
  BadgeAlert,
  Archive,
  Flag,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MarketplaceProps {
  user: UserProfile;
  onAddPoints: (pts: number) => void;
  showToast: (msg: string) => void;
}

const CATEGORIES = [
  { name: 'Electronics', icon: '💻' },
  { name: 'Vehicles', icon: '🚗' },
  { name: 'Apparel', icon: '👕' },
  { name: 'Home Goods', icon: '🏡' },
  { name: 'Services', icon: '🛠️' },
  { name: 'Collectibles', icon: '🎟️' },
  { name: 'Books & Media', icon: '📚' },
  { name: 'Sports & Outdoors', icon: '⚽' },
  { name: 'Beauty & Health', icon: '💄' },
  { name: 'Garden & Patio', icon: '🌻' },
  { name: 'Toys & Hobbies', icon: '🧸' },
  { name: 'Music Gear', icon: '🎸' },
  { name: 'Real Estate', icon: '🏢' },
  { name: 'Jobs & Gigs', icon: '💼' },
  { name: 'Free Stuff', icon: '🎁' },
  { name: 'Tickets & Passes', icon: '🎫' },
  { name: 'Pets & Animals', icon: '🐱' },
  { name: 'Food & Drinks', icon: '🍔' },
  { name: 'Other', icon: '📦' }
];

export default function Marketplace({ user, onAddPoints, showToast }: MarketplaceProps) {
  const [listings, setListlistings] = useState<Listing[]>([]);
  const [tradeOffers, setTradeOffers] = useState<TradeOffer[]>([]);
  
  const [activeMarketTab, setActiveMarketTab] = useState<'browse' | 'garage'>('browse');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filters
  const [filterCashOnly, setFilterCashOnly] = useState(false);
  const [filterOpenToTrades, setFilterOpenToTrades] = useState(false);

  // Listing creation form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isCashOnly, setIsCashOnly] = useState(false);
  const [isOpenToTrades, setIsOpenToTrades] = useState(true);
  const [listingCategory, setListingCategory] = useState('Electronics');

  // Active Selected item for sliding action window
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showActionWindow, setShowActionWindow] = useState(false);

  // Negotiation offer builder
  const [showOfferForm, setShowOfferForm] = useState<'cash' | 'trade' | 'hybrid' | null>(null);
  const [offerCashAmount, setOfferCashAmount] = useState('');
  const [offerTradeDesc, setOfferTradeDesc] = useState('');
  const [offerPointsAmount, setOfferPointsAmount] = useState('');

  // 1. Sync Listings in real-time from Firestore
  useEffect(() => {
    const q = query(collection(db, 'listings'), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Listing[] = [];
      snapshot.forEach((docSnap) => {
        list.push({
          id: docSnap.id,
          ...docSnap.data()
        } as Listing);
      });
      setListlistings(list);
    });
    return () => unsubscribe();
  }, []);

  // 2. Sync Incoming/Outgoing Trade Offers in real-time from Firestore
  useEffect(() => {
    const q = query(collection(db, 'trade_offers'), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: TradeOffer[] = [];
      snapshot.forEach((docSnap) => {
        list.push({
          id: docSnap.id,
          ...docSnap.data()
        } as TradeOffer);
      });
      setTradeOffers(list);
    });
    return () => unsubscribe();
  }, []);

  // Create Listing
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !description.trim()) {
      showToast("Please fill in all mandatory fields.");
      return;
    }

    if (images.length === 0) {
      images.push("https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80"); // fallback
    }

    try {
      const newListing: Listing = {
        id: `listing-${Date.now()}`,
        title: title.trim(),
        price: parseFloat(price),
        description: description.trim(),
        images: images,
        isCashOnly,
        isOpenToTrades,
        ownerId: user.userId,
        ownerName: user.username,
        ownerAvatarColor: user.avatarColor || '#00D9FF',
        cityId: user.city_id,
        category: listingCategory,
        created_at: new Date().toISOString()
      };

      await setDoc(doc(db, 'listings', newListing.id), newListing);
      onAddPoints(20);
      showToast(`📦 Product listing "${title}" posted live! Earned +20 points.`);
      
      // Reset form
      setTitle('');
      setPrice('');
      setDescription('');
      setImages([]);
      setIsCashOnly(false);
      setIsOpenToTrades(true);
      setShowCreateModal(false);
    } catch (err) {
      console.error(err);
      showToast("Error creating product listing.");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages = [...images];
    
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          newImages.push(reader.result);
          setImages([...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Submit Trade Offer
  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;

    if (showOfferForm === 'cash' && !offerCashAmount) return;
    if (showOfferForm === 'trade' && !offerTradeDesc) return;
    if (showOfferForm === 'hybrid' && (!offerCashAmount || !offerPointsAmount)) return;

    try {
      const newOffer: TradeOffer = {
        id: `offer-${Date.now()}`,
        listingId: selectedListing.id,
        listingTitle: selectedListing.title,
        offerType: showOfferForm!,
        cashOffer: offerCashAmount ? parseFloat(offerCashAmount) : undefined,
        tradeItemDescription: offerTradeDesc ? offerTradeDesc.trim() : undefined,
        pointsOffer: offerPointsAmount ? parseInt(offerPointsAmount) : undefined,
        bidderId: user.userId,
        bidderName: user.username,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      await setDoc(doc(db, 'trade_offers', newOffer.id), newOffer);
      
      // Send message to seller
      const message: Message = {
        id: `msg-${Date.now()}`,
        sender_id: user.userId,
        sender_name: user.username,
        receiver_id: selectedListing.ownerId,
        receiver_name: selectedListing.ownerName,
        content: `I've sent a barter proposal for your item: ${selectedListing.title}. Please check your trade offers!`,
        created_at: new Date().toISOString()
      };
      await sendMessageToDb(message);

      showToast(`🤝 Negotiation offer submitted to @${selectedListing.ownerName}!`);
      
      // Reset offer form states
      setOfferCashAmount('');
      setOfferTradeDesc('');
      setOfferPointsAmount('');
      setShowOfferForm(null);
      setShowActionWindow(false);
      setSelectedListing(null);
    } catch (err) {
      console.error(err);
      showToast("Could not submit bartering offer.");
    }
  };

  const handleAcceptOffer = async (offer: TradeOffer) => {
    try {
      await updateDoc(doc(db, 'trade_offers', offer.id), { status: 'accepted' });
      // If hybrid points are involved, mock transferring points to level up
      if (offer.pointsOffer) {
        onAddPoints(offer.pointsOffer);
        showToast(`⚡ Deal Accepted! Standard +${offer.pointsOffer} app points injected directly into your tier!`);
      } else {
        showToast("Deal Accepted! Standard chat channel unlocked to arrange swap.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeclineOffer = async (offer: TradeOffer) => {
    try {
      await updateDoc(doc(db, 'trade_offers', offer.id), { status: 'declined' });
      showToast("Offer declined successfully.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    try {
      await deleteDoc(doc(db, 'listings', listingId));
      showToast("Listing deleted from your Garage.");
    } catch (err) {
      console.error(err);
    }
  };

  // Filters
  const filteredListings = listings.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // City bounds
    const matchesCity = item.cityId === user.city_id;
    
    if (!matchesSearch || !matchesCity) return false;

    if (filterCashOnly && !item.isCashOnly) return false;
    if (filterOpenToTrades && !item.isOpenToTrades) return false;

    if (selectedCategory && item.category !== selectedCategory) return false;

    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto" id="marketplace-hub-root">
      
      {/* Dynamic Subheader Menu */}
      <div className="flex items-center justify-between border-b border-[#252A45] pb-3">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveMarketTab('browse')}
            className={`text-xs uppercase font-black tracking-widest transition-all pb-2 ${
              activeMarketTab === 'browse'
                ? 'text-[#00D9FF] border-b-2 border-[#00D9FF]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🛒 BROWSE HUD
          </button>
          <button
            onClick={() => setActiveMarketTab('garage')}
            className={`text-xs uppercase font-black tracking-widest transition-all pb-2 flex items-center gap-1.5 ${
              activeMarketTab === 'garage'
                ? 'text-[#00D9FF] border-b-2 border-[#00D9FF]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Archive className="w-3.5 h-3.5 text-cyan-400" />
            THE GARAGE
          </button>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-[#FF2D78] to-[#A855F7] text-white rounded-xl text-xs font-black uppercase tracking-wider hover:opacity-95 transition-all flex items-center gap-1 shadow-md"
        >
          <Plus className="w-4 h-4" />
          Create Listing
        </button>
      </div>

      {activeMarketTab === 'browse' ? (
        /* --- BROWSE TAB: SPLIT-SCREEN HUB --- */
        <div className="space-y-6">
          
          {/* A. CATEGORY ROW (Horizontal icons) */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none" id="market-category-dock">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
                className={`py-2.5 px-4 rounded-xl border shrink-0 transition-all text-xs font-black flex items-center gap-2 ${
                  selectedCategory === cat.name
                    ? 'bg-gradient-to-r from-[#00D9FF]/20 to-[#A855F7]/20 border-[#00D9FF] text-white shadow-md'
                    : 'bg-[#121324] border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* B. SEARCH & FILTER DOCK */}
          <div className="bg-[#121324] border border-[#252A45] rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center">
            {/* Search Input */}
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4F5686]" />
              <input
                type="text"
                placeholder="Search neighborhood listings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0A0E27] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white pl-9 pr-4 py-2.5 rounded-xl focus:outline-none placeholder:text-[#4F5686]"
              />
            </div>

            {/* Quick switches (Section 5 Spec) */}
            <div className="flex gap-4 shrink-0 text-xs font-black text-gray-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterCashOnly}
                  onChange={(e) => setFilterCashOnly(e.target.checked)}
                  className="rounded border-[#252A45] text-[#00D9FF] focus:ring-[#00D9FF] bg-[#0A0E27]"
                />
                <span>💵 CASH ONLY</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterOpenToTrades}
                  onChange={(e) => setFilterOpenToTrades(e.target.checked)}
                  className="rounded border-[#252A45] text-[#00D9FF] focus:ring-[#00D9FF] bg-[#0A0E27]"
                />
                <span>🤝 OPEN TO TRADES</span>
              </label>
            </div>
          </div>

          {/* C. BOTTOM TIDY 2-COLUMN GRID */}
          <div className="grid grid-cols-2 md:grid-cols-2 gap-4" id="listings-2-column-grid">
            <AnimatePresence>
              {filteredListings.length > 0 ? (
                filteredListings.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => {
                      setSelectedListing(item);
                      setShowActionWindow(true);
                      setShowOfferForm(null);
                    }}
                    className="bg-[#0b0c15] border border-gray-800 hover:border-[#00D9FF]/40 rounded-2xl overflow-hidden cursor-pointer transition-all hover:shadow-[0_0_15px_rgba(0,217,255,0.05)] flex flex-col group relative"
                  >
                    {/* Multiple Image display (shows 1st in grid) */}
                    <div className="relative aspect-square w-full bg-gray-950 overflow-hidden">
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute top-2 right-2 bg-black/70 text-[#FFD700] text-[10px] font-extrabold px-2.5 py-1 rounded-full backdrop-blur-sm">
                        ${item.price.toLocaleString()}
                      </div>
                      {item.images.length > 1 && (
                        <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                          +{item.images.length - 1} imgs
                        </div>
                      )}
                    </div>

                    {/* Metadata summary */}
                    <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs sm:text-sm font-black text-white line-clamp-1">{item.title}</h4>
                        <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{item.description}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#181c35] pt-2 mt-1">
                        <span className="text-[9px] text-[#8B93C7] font-bold">@{item.ownerName}</span>
                        <div className="flex gap-1">
                          {item.isCashOnly && <span className="bg-green-950 text-green-400 text-[8px] font-bold px-1.5 py-0.5 rounded">CASH</span>}
                          {item.isOpenToTrades && <span className="bg-cyan-950 text-cyan-400 text-[8px] font-bold px-1.5 py-0.5 rounded">TRADE</span>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-2 bg-[#0b0c15] border border-gray-900 rounded-3xl p-12 text-center">
                  <span className="text-3xl block select-none mb-2">🚗</span>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">No Local Listings Found</h4>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">
                    No active item offers match your criteria in {user.city_name}. Use the "Create Listing" button to list your own item!
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>
      ) : (
        /* --- GARAGE TAB: MANAGEMENT DASHBOARD --- */
        <div className="space-y-6" id="the-garage-pane">
          
          <div className="bg-[#0b0c15] border border-[#252A45] rounded-3xl p-5">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-1">
              <Archive className="w-4 h-4 text-[#00D9FF]" />
              MY ACTIVE LISTINGS
            </h3>

            <div className="space-y-3">
              {listings.filter(i => i.ownerId === user.userId).length > 0 ? (
                listings.filter(i => i.ownerId === user.userId).map(item => (
                  <div key={item.id} className="flex gap-4 bg-[#141829] border border-gray-800 rounded-2xl p-3 items-center justify-between">
                    <div className="flex gap-3 items-center">
                      <img src={item.images[0]} referrerPolicy="no-referrer" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div>
                        <h4 className="text-xs sm:text-sm font-black text-white">{item.title}</h4>
                        <p className="text-xs text-cyan-400 font-extrabold">${item.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteListing(item.id)}
                      className="px-3 py-1.5 bg-red-950 text-red-400 border border-red-900 text-xs font-bold rounded-lg hover:bg-red-900 hover:text-white transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500 italic">No listings posted under your garage.</p>
              )}
            </div>
          </div>

          <div className="bg-[#0b0c15] border border-[#252A45] rounded-3xl p-5">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-1">
              <ArrowRightLeft className="w-4 h-4 text-[#00D9FF]" />
              INCOMING TRADE PROPOSALS
            </h3>

            <div className="space-y-4">
              {tradeOffers.filter(o => {
                const targetListing = listings.find(l => l.id === o.listingId);
                return targetListing && targetListing.ownerId === user.userId;
              }).length > 0 ? (
                tradeOffers.filter(o => {
                  const targetListing = listings.find(l => l.id === o.listingId);
                  return targetListing && targetListing.ownerId === user.userId;
                }).map(offer => (
                  <div key={offer.id} className="bg-[#141829] border border-gray-800 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase font-black text-cyan-400">Offer Type: {offer.offerType.toUpperCase()}</span>
                        <h4 className="text-xs font-extrabold text-white">Item: {offer.listingTitle}</h4>
                        <p className="text-[11px] text-gray-400">Bidder: @{offer.bidderName}</p>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                        offer.status === 'pending' ? 'bg-[#2b1f1a] text-amber-400' :
                        offer.status === 'accepted' ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400'
                      }`}>
                        {offer.status}
                      </span>
                    </div>

                    <div className="bg-black/30 p-2.5 rounded-xl text-xs space-y-1">
                      {offer.cashOffer !== undefined && <p className="text-white"><strong className="text-[#8B93C7]">Cash Offered:</strong> ${offer.cashOffer}</p>}
                      {offer.tradeItemDescription !== undefined && <p className="text-white"><strong className="text-[#8B93C7]">Trade Swap Item:</strong> {offer.tradeItemDescription}</p>}
                      {offer.pointsOffer !== undefined && <p className="text-white"><strong className="text-[#8B93C7]">App Vibe Points Added:</strong> +{offer.pointsOffer} pts</p>}
                    </div>

                    {offer.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAcceptOffer(offer)}
                          className="flex-1 py-2 bg-green-500 hover:bg-green-400 text-black text-xs font-black rounded-lg transition-all"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleDeclineOffer(offer)}
                          className="flex-1 py-2 bg-red-950 text-red-400 border border-red-900 text-xs font-bold rounded-lg hover:bg-red-900 hover:text-white transition-all"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500 italic">No incoming trade offers waiting for your approval.</p>
              )}
            </div>
          </div>

        </div>
      )}

      {/* --- SLIDING ACTION WINDOW (Section 5 Spec) --- */}
      <AnimatePresence>
        {showActionWindow && selectedListing && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowActionWindow(false);
                setSelectedListing(null);
              }}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              id="marketplace-action-sliding-window"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-[#0c0d18]/95 backdrop-blur-xl border-t border-[#252A45] rounded-t-[32px] p-6 z-50 overflow-y-auto space-y-6 text-left shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest">Barter Hub Slider</span>
                  <h3 className="text-base font-black text-white uppercase">{selectedListing.title}</h3>
                  <p className="text-xs text-gray-400">Owner: @{selectedListing.ownerName}</p>
                </div>
                <button
                  onClick={() => {
                    setShowActionWindow(false);
                    setSelectedListing(null);
                  }}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white flex items-center justify-center text-sm font-bold transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Slider details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-gray-800">
                  <img src={selectedListing.images[0]} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-2">
                  <span className="text-xs text-cyan-400 font-black text-lg">${selectedListing.price.toLocaleString()}</span>
                  <p className="text-xs text-gray-300 leading-relaxed font-semibold">{selectedListing.description}</p>
                </div>
              </div>

              {/* BARTERING METHOD TRIGGER CHOICES (Section 5 Spec) */}
              {selectedListing.ownerId !== user.userId && !showOfferForm && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => setShowOfferForm('cash')}
                    className="py-3 bg-green-500 hover:bg-green-400 text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Coins className="w-4 h-4" />
                    Offer Cash
                  </button>
                  <button
                    onClick={() => setShowOfferForm('hybrid')}
                    className="py-3 bg-gradient-to-r from-[#FF2D78] to-[#A855F7] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    Offer a Trade
                  </button>
                </div>
              )}

              {/* NEGOTIATION FORM SHEET */}
              {showOfferForm && (
                <form onSubmit={handleSendOffer} className="space-y-4 border-t border-[#1d223a] pt-4 animate-fadeIn">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#00D9FF]">
                    PROPOSE {showOfferForm.toUpperCase()} NEGO BARTER
                  </h4>

                  {(showOfferForm === 'cash' || showOfferForm === 'hybrid') && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Cash Amount Offered ($)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 150"
                        value={offerCashAmount}
                        onChange={(e) => setOfferCashAmount(e.target.value)}
                        className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none"
                      />
                    </div>
                  )}

                  {(showOfferForm === 'trade' || showOfferForm === 'hybrid') && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Trade Swap Item Description</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Pristine condition vintage leather jacket"
                        value={offerTradeDesc}
                        onChange={(e) => setOfferTradeDesc(e.target.value)}
                        className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none"
                      />
                    </div>
                  )}

                  {showOfferForm === 'hybrid' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#8B93C7] uppercase font-bold flex items-center gap-1 text-[#FFD700]">
                        <Sparkles className="w-3.5 h-3.5" />
                        App Points Injection Booster (Level up Seller's tier)
                      </label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 100 points"
                        value={offerPointsAmount}
                        onChange={(e) => setOfferPointsAmount(e.target.value)}
                        className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowOfferForm(null)}
                      className="flex-1 py-3 bg-[#1d223b] hover:bg-[#252A45] text-xs font-bold text-[#8B93C7] rounded-xl transition-all"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-[#00D9FF] hover:bg-[#00c2e5] text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md shadow-[#00d9ff]/10"
                    >
                      Send Barter Proposal
                    </button>
                  </div>
                </form>
              )}

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- CREATE LISTING MODAL --- */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-black"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0c0d18] border border-[#252A45] rounded-3xl overflow-hidden shadow-2xl flex flex-col z-10 p-6 text-left"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-[#252A45] mb-4">
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-wide">POST NEW PRODUCT</h3>
                  <p className="text-xs text-gray-400">Broadcasting to marketplace in {user.city_name}</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 flex items-center justify-center text-sm font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleCreateListing} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Title of Product *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mint Condition iPhone 14 Pro"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Price ($) *</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 750"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Product Images (Upload) *</label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none file:mr-4 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#00D9FF] file:text-black hover:file:bg-[#00c2e5]"
                    />
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {images.map((img, index) => (
                        <img key={index} src={img} alt="preview" className="w-16 h-16 object-cover rounded-lg" />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Category *</label>
                  <select
                    value={listingCategory}
                    onChange={(e) => setListingCategory(e.target.value)}
                    className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.name} value={cat.name} className="bg-[#0c0d18] text-white">
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#8B93C7] uppercase font-bold">Full Description Box *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide condition, features, bundle contents, and general trade preferences..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#121324] border border-[#252A45] focus:border-[#00D9FF] text-xs text-white p-3 rounded-xl focus:outline-none resize-none"
                  />
                </div>

                {/* Listing Toggles */}
                <div className="flex gap-4 p-3 bg-black/40 border border-[#252A45] rounded-xl text-xs font-bold text-gray-300">
                  <label className="flex items-center gap-2 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={isCashOnly}
                      onChange={(e) => setIsCashOnly(e.target.checked)}
                      className="rounded border-[#252A45] text-[#00D9FF] focus:ring-[#00D9FF]"
                    />
                    <span>💵 CASH ONLY</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={isOpenToTrades}
                      onChange={(e) => setIsOpenToTrades(e.target.checked)}
                      className="rounded border-[#252A45] text-[#00D9FF] focus:ring-[#00D9FF]"
                    />
                    <span>🤝 OPEN TO TRADES</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#00D9FF] hover:bg-[#00c2e5] text-black text-xs font-black rounded-xl shadow-lg transition-transform active:scale-95 uppercase tracking-wider"
                >
                  Post to Hub Feed
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
