import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  MessageSquare, 
  Search, 
  Sparkles, 
  User, 
  Image as ImageIcon, 
  Camera, 
  Trash2, 
  Plus, 
  ChevronLeft,
  X,
  Info,
  ShieldCheck,
  Zap,
  Smile,
  AlertCircle,
  Palette
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Message } from '../types';
import { db } from '../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

interface MessagesProps {
  user: UserProfile;
  messages: Message[];
  onSendMessage: (msg: Message) => void;
  activeChatUserId: string | null;
  onSelectChatUserId: (userId: string | null) => void;
  onAddPoints: (points: number) => void;
  onClose: () => void;
  allProfiles?: UserProfile[];
  customChatPartners?: Record<string, { username: string, avatarColor?: string }>;
  onViewUserProfile?: (userId: string, username: string) => void;
}

interface ChatPartner {
  id: string;
  username: string;
  avatarColor: string;
  avatarUrl: string | null;
  status: string;
  isSimulated: boolean;
}

export const BUBBLE_THEMES = [
  { id: 'cyan', label: 'Cyan', bg: 'bg-gradient-to-tr from-[#00D9FF] to-[#00A3FF]', text: 'text-[#0A0E27]', hex: '#00D9FF' },
  { id: 'emerald', label: 'Emerald', bg: 'bg-gradient-to-tr from-[#10B981] to-[#059669]', text: 'text-white', hex: '#10B981' },
  { id: 'purple', label: 'Indigo', bg: 'bg-gradient-to-tr from-[#8B5CF6] to-[#6D28D9]', text: 'text-white', hex: '#8B5CF6' },
  { id: 'amber', label: 'Amber', bg: 'bg-gradient-to-tr from-[#F59E0B] to-[#D97706]', text: 'text-[#0A0E27]', hex: '#F59E0B' },
  { id: 'rose', label: 'Rose', bg: 'bg-gradient-to-tr from-[#EC4899] to-[#BE185D]', text: 'text-white', hex: '#EC4899' },
  { id: 'sunset', label: 'Sunset', bg: 'bg-gradient-to-tr from-[#F97316] to-[#EA580C]', text: 'text-white', hex: '#F97316' }
];

export default function Messages({
  user,
  messages,
  onSendMessage,
  activeChatUserId,
  onSelectChatUserId,
  onAddPoints,
  onClose,
  allProfiles = [],
  customChatPartners = {},
  onViewUserProfile
}: MessagesProps) {
  const [conversationColors, setConversationColors] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('vibe_chat_bubble_colors');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vibe_chat_bubble_colors', JSON.stringify(conversationColors));
    } catch (e) {
      console.error(e);
    }
  }, [conversationColors]);

  const [searchQuery, setSearchQuery] = useState('');
  const [newMsgText, setNewMsgText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messageEndRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // List of active residents (including simulated personalities)
  const [chatPartners] = useState<ChatPartner[]>([
    {
      id: "online-1",
      username: "Victoria Queen",
      avatarColor: "#EC4899",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Streaming roof party! 🎉",
      isSimulated: true
    },
    {
      id: "online-2",
      username: "Clara Pulsipher",
      avatarColor: "#8B5CF6",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&q=80",
      status: "At the food festival 🍔",
      isSimulated: true
    },
    {
      id: "online-4",
      username: "Nathan Davis",
      avatarColor: "#06B6D4",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Retro arcade vibes 👾",
      isSimulated: true
    },
    {
      id: "online-3",
      username: "Lionel Vance",
      avatarColor: "#EAB308",
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Sunset parks 🌅",
      isSimulated: true
    },
    {
      id: "user-lawton-1",
      username: "Sarah Jenkins",
      avatarColor: "#FF5722",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Exploring Medicine Park 🦬",
      isSimulated: true
    },
    {
      id: "user-lawton-2",
      username: "Marcus Vance",
      avatarColor: "#4CAF50",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Hiking Mt. Scott 🥾",
      isSimulated: true
    },
    {
      id: "user-lawton-3",
      username: "Bobby Miller",
      avatarColor: "#3F51B5",
      avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Finding BBQ spots 🍖",
      isSimulated: true
    },
    {
      id: "user-lawton-4",
      username: "Elena Rostova",
      avatarColor: "#9C27B0",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face&q=80",
      status: "Sunrise photos 📸🌅",
      isSimulated: true
    }
  ]);

  // Merge simulated partners and real users who have messaged
  const getActiveConversations = () => {
    const conversedUserIds = new Set<string>();
    const conversations: ChatPartner[] = [];

    // 1. Add real users from messages
    messages.forEach(msg => {
      const isSenderMe = msg.sender_id === user.userId;
      const partnerId = isSenderMe ? msg.receiver_id : msg.sender_id;
      const partnerName = isSenderMe ? msg.receiver_name : msg.sender_name;

      if (!conversedUserIds.has(partnerId)) {
        conversedUserIds.add(partnerId);
        
        // Find if they are a simulated partner
        const simulated = chatPartners.find(p => p.id === partnerId);
        if (simulated) {
          conversations.push(simulated);
        } else {
          // Find if there is a richer profile for this real user
          const realProfile = allProfiles.find(p => p.userId === partnerId);
          conversations.push({
            id: partnerId,
            username: realProfile?.username || partnerName,
            avatarColor: realProfile?.avatarColor || "#3B82F6",
            avatarUrl: realProfile?.avatar_url || null,
            status: realProfile ? `Resident of ${realProfile.city_name}` : "Resident",
            isSimulated: false
          });
        }
      }
    });

    // 2. Add other registered real profiles in the app who haven't messaged yet
    allProfiles.forEach(profile => {
      if (profile.userId !== user.userId && !conversedUserIds.has(profile.userId)) {
        conversedUserIds.add(profile.userId);
        conversations.push({
          id: profile.userId,
          username: profile.username,
          avatarColor: profile.avatarColor || "#10B981",
          avatarUrl: profile.avatar_url || null,
          status: `Resident of ${profile.city_name}`,
          isSimulated: false
        });
      }
    });

    // 2.5 Add custom selected chat partners (e.g. from clicking a feed author, comment, or name)
    Object.entries(customChatPartners).forEach(([partnerId, partnerInfo]) => {
      if (partnerId !== user.userId && !conversedUserIds.has(partnerId)) {
        conversedUserIds.add(partnerId);
        conversations.push({
          id: partnerId,
          username: partnerInfo.username,
          avatarColor: partnerInfo.avatarColor || "#8B5CF6",
          avatarUrl: null,
          status: "Community Resident",
          isSimulated: true
        });
      }
    });

    // 3. Supplement with simulated partners so list is never empty
    chatPartners.forEach(partner => {
      if (!conversedUserIds.has(partner.id)) {
        conversations.push(partner);
      }
    });

    // Filter by search query
    return conversations.filter(c => 
      c.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const conversations = getActiveConversations();
  const selectedPartner = conversations.find(c => c.id === activeChatUserId) || null;

  const activeTheme = selectedPartner
    ? (BUBBLE_THEMES.find(t => t.id === conversationColors[selectedPartner.id]) || BUBBLE_THEMES[0])
    : BUBBLE_THEMES[0];

  // Filter messages for current active chat
  const chatMessages = messages.filter(msg => 
    (msg.sender_id === user.userId && msg.receiver_id === activeChatUserId) ||
    (msg.sender_id === activeChatUserId && msg.receiver_id === user.userId)
  );

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Handle auto-reply simulations for simulated users
  useEffect(() => {
    if (!selectedPartner || !selectedPartner.isSimulated) return;

    // Check if the last message was sent by current user
    if (chatMessages.length === 0) return;
    const lastMsg = chatMessages[chatMessages.length - 1];
    
    if (lastMsg.sender_id === user.userId) {
      // Set up delay for typing indicator
      setIsTyping(true);
      
      const simulatedReplies: { [key: string]: string[] } = {
        "Victoria Queen": [
          "OMG! That is so real. I am currently mixing some tracks for our upcoming block party! Do you want me to spin some techno or local jazz? 🎧✨",
          "Ayy, appreciate the message! Be sure to tune in to my live street stream when I start it. Sending high vibes! ✨🌅",
          "Hey neighbor! Let's definitely collaborate on some city events. Grab some points and let's coordinate!"
        ],
        "Clara Pulsipher": [
          "Yo! Just got a plate of hot tacos from the street vendor. It is unbelievable! What are you eating tonight? 🌮🍔",
          "That is awesome! Fostering great neighborhood vibes is what we do. Have you checked out the new local coffee spot?",
          "Hey! Thanks for messaging. Always down to trade food recommendations. Keep sharing the local flavor!"
        ],
        "Nathan Davis": [
          "Hey there! Currently in the dark zone trying to beat my high score on Galaga. What are your favorite retro games? 👾🎮",
          "What's up? App is super smooth right? I love chatting with fellow residents. Keep up the vibe score!",
          "Yes! Let's get together at the local cyber cafe sometime."
        ],
        "Lionel Vance": [
          "Oh wow, that is beautiful! Just finished a short hike on the bluffs. The air is so crisp. Hope you are enjoying your day! 🌲🌄",
          "Hey neighbor! Keeping it grounded. Sunset today was an absolute 10/10.",
          "Absolutely agree. Community connections make this city feel like a real home."
        ],
        "Sarah Higgins": [
          "Hey there! Nice to meet another SF resident. Fog's really rolling in today! Have you hiked the Presidio recently? 🥾🌉",
          "What's up! Just got back from checking out the views at Twin Peaks. Love this city!",
          "Hey! Thanks for the direct message. Let me know if you want to find some cool coastal walking trails."
        ],
        "Thomas Baker": [
          "Hey! Sourdough is life! Let me tell you, Tartine Bakery in the Mission district is absolute gold. Have you tried it? 🥖❤️",
          "Yo! Always down to talk food. What are your absolute favorite dinner spots around town?",
          "Sourdough recommendation? ACME bread at the Ferry Building is also top tier. Hope that helps!"
        ],
        "Kertis Johnson": [
          "Greetings! Just came back from walking around the Bethesda Fountain in Central Park. NYC is absolutely beautiful in the summer! 🌳🎺",
          "Hey neighbor! Subway is a bit delayed today but the street performers made up for it. How are things on your side?",
          "Ayy! Thanks for the shoutout. Let's trade some cool hidden spots in Manhattan sometime!"
        ],
        "Lisa Vance": [
          "Yo! Williamsburg is the spot today. The skyline views from the pier are unmatched. Are you a local here too? 🏙️",
          "What's up! Just getting some Brooklyn-style pizza. Nothing else compares, honestly. 😂🍕",
          "Hey! Thanks for reaching out. Keep on spreading those positive NYC vibes!"
        ],
        "Rebecca Reynolds": [
          "Hello! Yes, Pike Place was buzzing today. Grabbed some gorgeous fresh tulips and the hot clam chowder. How's your day going? 💐🍲",
          "Hey neighbor! Standard Seattle rain today but the local coffee shop is keeping me warm. What's your go-to brew?",
          "Hi! Love chatting with local residents. Let's keep our beautiful city feed clean and full of high vibe energy!"
        ],
        "Elena Taylor": [
          "Howdy! Just caught an amazing live country-rock set on South Congress. Truly keeping Austin weird! 🎸🤠",
          "Hey! Taco run is mandatory today. Are you team Torchy's or team Veracruz? Drop your vote! 🌮",
          "Hey there! Always down to talk live music. Hit me up if you want some venue recommendations."
        ],
        "Carlos Soler": [
          "Hola! South Beach is absolutely sparkling today! Clear water, warm breeze—pure paradise. Hope you are having an amazing day! 🏖️☀️",
          "Hey! Just grabbed a fresh Cuban coffee in Little Havana. The energy here is incredible!",
          "Sunny greetings from Miami! Always happy to connect with fellow beach lovers. Keep those vibe points high!"
        ],
        "Sarah Jenkins": [
          "Hey! Great to connect with a fellow Lawton local. Are you planning on hiking Mt. Scott this weekend? ⛰️🌅",
          "That's awesome! Fostering great neighborhood vibes here in Lawton is what we need. Have you visited Medicine Park lately?",
          "Hey! Thanks for messaging. Always down to trade local recommendations. Let's make SW Oklahoma amazing! 🦬"
        ],
        "Marcus Vance": [
          "Yo! Just got back from checking out the bison herd near the refuge. It's so beautiful out there. Have you done any hiking recently? 🦬🥾",
          "Hey neighbor! Sourdough or peach cobbler—SW Oklahoma has some secret gems. What's your favorite local spot?",
          "Hello! Thanks for reaching out. Let's keep our Lawton community strong and full of positive vibes!"
        ],
        "Bobby Miller": [
          "Howdy! If you need some recommendations for the best hickory-smoked BBQ in Lawton, you've come to the right place! 🍖🔥",
          "Hey! Always down to talk sports or city history. Did you know Lawton was founded via a land lottery in 1901? Crazy stuff!",
          "Thanks for messaging, neighbor! Let's keep spreading those high city vibes. Hit me up anytime!"
        ],
        "Elena Rostova": [
          "Hey there! Currently packing my camera gear for a sunrise shoot at the top of Mt. Scott tomorrow. The views are breathtaking! 📸🌅",
          "Awesome to meet you! If you ever want some cool local landscape photo spots, let me know. Medicine Park is incredibly scenic!",
          "Greetings! Thanks for reaching out. Let's keep sharing beautiful moments from our neighborhood. Have a great day!"
        ]
      };

      const replies = simulatedReplies[selectedPartner.username] || [
        "Hey! Thanks for reaching out. Fostering a supportive city vibe is everything!",
        "Love chatting with you! Let's keep making our neighborhood amazing. 🔥"
      ];

      const timer = setTimeout(() => {
        setIsTyping(false);
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        
        const replyMsg: Message = {
          id: `msg-reply-${Date.now()}`,
          sender_id: selectedPartner.id,
          sender_name: selectedPartner.username,
          receiver_id: user.userId,
          receiver_name: user.username,
          content: randomReply,
          created_at: new Date().toISOString()
        };

        onSendMessage(replyMsg);
        onAddPoints(2); // minor point reward for simulated engagement
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [chatMessages.length]);

  // Send a message
  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMsgText.trim() && !selectedImage) return;

    if (!activeChatUserId) {
      setErrorMessage("Please select a user to message.");
      return;
    }

    const newMsg: Message = {
      id: `msg-${Date.now()}-${Math.random()}`,
      sender_id: user.userId,
      sender_name: user.username,
      receiver_id: activeChatUserId,
      receiver_name: selectedPartner?.username || "Resident",
      content: newMsgText.trim(),
      image_url: selectedImage,
      created_at: new Date().toISOString()
    };

    onSendMessage(newMsg);
    setNewMsgText('');
    setSelectedImage(null);
    setShowAttachmentMenu(false);
    
    // Reward points for initiating active discussion
    onAddPoints(3);
  };

  // Image attachments
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 800 * 1024) {
      setErrorMessage("To stay within community limits, attachments must be under 800KB. Try a smaller image!");
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Live Camera
  const startCamera = async () => {
    try {
      setCameraError(null);
      setShowCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(err);
      setCameraError("Could not access camera. Make sure you granted permissions.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(640, 0);
        ctx.scale(-1, 1); // mirror
        ctx.drawImage(videoRef.current, 0, 0, 640, 480);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        
        if (dataUrl.length > 800 * 1024) {
          setErrorMessage("Captured photo is too large for current Firestore Limits.");
          setTimeout(() => setErrorMessage(null), 4000);
        } else {
          setSelectedImage(dataUrl);
        }
      }
      stopCamera();
    } catch (err) {
      console.error(err);
    }
  };

  // Auto select first partner if none selected (Only on desktop width screens to avoid hiding list on mobile)
  useEffect(() => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
    if (isDesktop && !activeChatUserId && conversations.length > 0) {
      onSelectChatUserId(conversations[0].id);
    }
  }, [activeChatUserId, conversations]);

  return (
    <div className="bg-[#111632] rounded-[32px] border border-gray-800 shadow-2xl overflow-hidden h-[80vh] flex flex-col md:flex-row relative" id="messages-hub-container">
      
      {/* LEFT COLUMN: CONVERSATIONS LIST (Hidden on active chat mobile) */}
      <div className={`w-full md:w-80 border-r border-gray-800 flex flex-col h-full bg-[#111632] ${
        activeChatUserId ? 'hidden md:flex' : 'flex'
      }`}>
        {/* Search header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-5 h-5 text-[#00D9FF]" />
            <h2 className="text-sm font-black uppercase tracking-wider text-white">Inbox Chat Hub</h2>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search chat residents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1A1F3C] border border-gray-800 rounded-2xl py-2 px-9 text-xs font-semibold placeholder-gray-500 text-white focus:outline-none focus:border-[#00D9FF]"
            />
          </div>
        </div>

        {/* List of scrollable conversations */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
          {conversations.map((p) => {
            const isSelected = p.id === activeChatUserId;
            // Get last message in this thread
            const threadMsgs = messages.filter(m => 
              (m.sender_id === user.userId && m.receiver_id === p.id) ||
              (m.sender_id === p.id && m.receiver_id === user.userId)
            );
            const lastMessage = threadMsgs[threadMsgs.length - 1];

            return (
              <button
                key={p.id}
                onClick={() => onSelectChatUserId(p.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all relative ${
                  isSelected 
                    ? 'bg-gradient-to-r from-[#00D9FF]/15 to-transparent border-l-4 border-[#00D9FF] pl-2' 
                    : 'hover:bg-white/5 border-l-4 border-transparent'
                }`}
              >
                {/* Avatar Icon */}
                <div className="relative shrink-0">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-sm"
                    style={{ backgroundColor: p.avatarColor }}
                  >
                    {p.avatarUrl ? (
                      <img 
                        src={p.avatarUrl} 
                        alt={p.username} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-full" 
                      />
                    ) : (
                      p.username.substring(0, 1).toUpperCase()
                    )}
                  </div>
                  {/* Active dot */}
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#111632]" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white truncate block">
                      {p.username}
                    </span>
                    {p.isSimulated && (
                      <span className="text-[8px] bg-[#00D9FF]/10 text-[#00D9FF] px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                        Resident
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 font-bold block truncate">
                    {lastMessage ? lastMessage.content : p.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: ACTIVE CHAT SCREEN */}
      <div className={`flex-1 flex flex-col h-full bg-[#0A0E27] ${
        !activeChatUserId ? 'hidden md:flex items-center justify-center' : 'flex'
      }`}>
        {selectedPartner ? (
          <>
            {/* Active Partner Header */}
            <div className="bg-[#111632] border-b border-gray-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                {/* Back button on mobile */}
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 text-white mr-1"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => onViewUserProfile?.(selectedPartner.id, selectedPartner.username)}
                  className="flex items-center gap-3 hover:opacity-85 cursor-pointer text-left focus:outline-none"
                  title={`View ${selectedPartner.username}'s profile card`}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-sm relative shrink-0"
                    style={{ backgroundColor: selectedPartner.avatarColor }}
                  >
                    {selectedPartner.avatarUrl ? (
                      <img 
                        src={selectedPartner.avatarUrl} 
                        alt={selectedPartner.username} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-full" 
                      />
                    ) : (
                      selectedPartner.username.substring(0, 1).toUpperCase()
                    )}
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#111632]" />
                  </div>

                  <div>
                    <h3 className="text-xs font-black text-white hover:underline">{selectedPartner.username}</h3>
                    <p className="text-[9px] text-green-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span>Active Now • {selectedPartner.status}</span>
                    </p>
                  </div>
                </button>
              </div>

              {/* Action Toolbar: Custom Bubble Color + Safety Pill */}
              <div className="flex items-center gap-3 self-end sm:self-auto">
                {/* Theme Selector Pill */}
                <div className="flex items-center gap-2 bg-[#1A1F3C]/80 border border-gray-800/80 rounded-2xl px-2.5 py-1.5 shadow-inner">
                  <Palette className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="text-[9px] text-gray-400 font-black uppercase tracking-wider hidden sm:inline">Theme:</span>
                  <div className="flex items-center gap-1.5">
                    {BUBBLE_THEMES.map((theme) => {
                      const isSelected = activeTheme.id === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            setConversationColors(prev => ({
                              ...prev,
                              [selectedPartner.id]: theme.id
                            }));
                          }}
                          className={`w-4 h-4 rounded-full transition-all relative cursor-pointer hover:scale-110 active:scale-90 ${
                            isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111632] scale-110' : 'opacity-60 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: theme.hex }}
                          title={`Switch thread to ${theme.label} theme`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Informative Safety Pill */}
                <div className="hidden lg:flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1 text-[10px] text-emerald-400 font-extrabold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Secure local chat room</span>
                </div>
              </div>
            </div>

            {/* ERROR POPUP PANEL */}
            {errorMessage && (
              <div className="bg-rose-500/10 border-b border-rose-500/20 text-rose-400 p-3 text-[10px] font-bold text-center flex items-center justify-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                {errorMessage}
              </div>
            )}

            {/* Message bubble thread area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              
              {/* Informative Welcome Note */}
              <div className="mx-auto max-w-sm bg-white/5 rounded-2xl p-3 text-center border border-white/5 space-y-1">
                <p className="text-[10px] text-gray-300 font-bold leading-normal">
                  💬 This starts your localized messaging conversation with <span className="text-[#00D9FF]">@{selectedPartner.username}</span>. Fostering nice neighborhoods and helpful local answers is what we're about!
                </p>
                <span className="text-[8px] text-[#00D9FF] font-black uppercase tracking-wider block">
                  ⚡ Earn points for chat interaction!
                </span>
              </div>

              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-center text-gray-500 py-6">
                  <MessageSquare className="w-8 h-8 text-gray-700 mb-2 stroke-[1.5]" />
                  <span className="text-[10px] font-black uppercase tracking-widest">No messages yet</span>
                  <p className="text-[10px] font-medium text-gray-500 mt-1 max-w-xs leading-normal">
                    Break the ice! Say hello or ask a question about local neighborhood details.
                  </p>
                </div>
              )}

              {chatMessages.map((msg) => {
                const isMe = msg.sender_id === user.userId;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[75%] flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}>
                      {/* Name tag */}
                      <span className="text-[9px] text-gray-500 font-black tracking-wide uppercase px-1">
                        {isMe ? 'You' : msg.sender_name}
                      </span>
                      
                      {/* Message Bubble */}
                      <div className={`rounded-2xl px-4 py-2.5 text-xs font-semibold shadow-md ${
                        isMe 
                          ? `${activeTheme.bg} ${activeTheme.text}` 
                          : 'bg-[#1D223B] text-gray-200 border border-gray-800'
                      }`}>
                        {msg.content}

                        {/* Embedded image attachment */}
                        {msg.image_url && (
                          <div className="mt-2 rounded-lg overflow-hidden border border-black/10 max-h-[180px]">
                            <img 
                              src={msg.image_url} 
                              alt="Attached photo" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}
                      </div>

                      {/* Time stamp */}
                      <span className="text-[8px] text-gray-500 font-bold px-1 mt-0.5">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex flex-col gap-1 items-start">
                    <span className="text-[9px] text-gray-500 font-black tracking-wide uppercase px-1">
                      {selectedPartner.username}
                    </span>
                    <div className="bg-[#1D223B] border border-gray-800 rounded-2xl px-4 py-2.5 flex items-center gap-1.5 shadow-md">
                      <span className="w-2 h-2 rounded-full animate-bounce delay-0" style={{ backgroundColor: activeTheme.hex }} />
                      <span className="w-2 h-2 rounded-full animate-bounce [animation-delay:0.2s]" style={{ backgroundColor: activeTheme.hex }} />
                      <span className="w-2 h-2 rounded-full animate-bounce [animation-delay:0.4s]" style={{ backgroundColor: activeTheme.hex }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messageEndRef} />
            </div>

            {/* CAMERA SNAP INTERFACE */}
            <AnimatePresence>
              {showCamera && (
                <div className="p-4 bg-[#111632] border-t border-gray-800 flex flex-col items-center justify-center gap-3">
                  <div className="text-center">
                    <span className="text-[10px] text-white font-black uppercase tracking-wider block">Live Camera Snapshot</span>
                    <span className="text-[9px] text-gray-400 font-bold block">Take a photo to embed in your message</span>
                  </div>
                  {cameraError ? (
                    <div className="text-red-400 text-[10px] font-bold">{cameraError}</div>
                  ) : (
                    <div className="relative w-full max-w-xs aspect-video rounded-xl overflow-hidden border border-gray-800 bg-black">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black transition-all shadow-sm"
                    >
                      Capture Photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-[10px] font-black transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </AnimatePresence>

            {/* COMPOSER PANEL BAR */}
            <div className="bg-[#111632] border-t border-gray-800 p-4 shrink-0 flex flex-col gap-2">
              
              {/* Selected attachment preview */}
              {selectedImage && (
                <div className="flex items-center justify-between bg-[#1A1F3C] p-2 rounded-xl border border-[#00D9FF]/20">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-800">
                      <img src={selectedImage} alt="Attachment" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <span className="text-[10px] text-white font-black block">Photo Attached</span>
                      <span className="text-[8px] text-gray-500 font-semibold block">Will embed with message</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="w-8 h-8 rounded-full bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Interactive attachment options */}
              {showAttachmentMenu && (
                <div className="flex items-center gap-3 p-1">
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1F3C] border border-gray-800 hover:border-[#00D9FF]/30 text-gray-300 hover:text-white text-[10px] font-bold cursor-pointer transition-all shadow-sm">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="hidden"
                    />
                    <ImageIcon className="w-3.5 h-3.5 text-sky-500" />
                    <span>Upload Image</span>
                  </label>
                  
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1F3C] border border-gray-800 hover:border-emerald-500/30 text-gray-300 hover:text-white text-[10px] font-bold transition-all shadow-sm"
                  >
                    <Camera className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Take Live Photo</span>
                  </button>
                </div>
              )}

              {/* Main chat composer */}
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all border ${
                    showAttachmentMenu 
                      ? 'bg-[#00D9FF]/20 text-[#00D9FF] border-[#00D9FF]/30' 
                      : 'bg-[#1A1F3C] text-gray-400 border-gray-800 hover:text-white'
                  }`}
                  title="Toggle attachments menu"
                >
                  <Plus className="w-4 h-4" />
                </button>

                <div className="flex-1 relative">
                  <input
                    ref={chatInputRef}
                    type="text"
                    placeholder={`Write a chat message to @${selectedPartner.username}...`}
                    value={newMsgText}
                    onChange={(e) => setNewMsgText(e.target.value)}
                    className="w-full bg-[#1A1F3C] border border-gray-800 text-white placeholder-gray-500 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-[#00D9FF] shadow-inner"
                    autoComplete="off"
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={!newMsgText.trim() && !selectedImage}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    newMsgText.trim() || selectedImage
                      ? `${activeTheme.bg} ${activeTheme.text} hover:scale-105 active:scale-95 cursor-pointer shadow-lg`
                      : 'bg-[#1E293B] text-gray-500 cursor-not-allowed border border-gray-800'
                  }`}
                >
                  <Send className="w-4 h-4 rotate-45" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500 h-full">
            <MessageSquare className="w-12 h-12 text-gray-700 mb-2 stroke-[1.5]" />
            <h3 className="text-white font-black text-xs uppercase tracking-widest">Select a Conversation</h3>
            <p className="text-[10px] font-bold text-gray-500 mt-1 max-w-xs leading-normal">
              Click on an active neighborhood resident from the left sidebar panel to start chatting and exchange vibes!
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
