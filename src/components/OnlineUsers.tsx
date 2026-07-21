import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, 
  VideoOff, 
  Camera, 
  Heart, 
  Smile, 
  X, 
  Radio, 
  Sparkles, 
  Users, 
  Flame, 
  Volume2, 
  VolumeX, 
  MessageSquare, 
  Send,
  Zap,
  HelpCircle,
  Crown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';

interface OnlineUsersProps {
  user: UserProfile;
  currentCityName: string;
  onAddPoints: (points: number) => void;
  onStartDirectChat?: (userId: string, username: string) => void;
}

interface OnlineUser {
  id: string;
  username: string;
  avatarColor: string;
  avatarUrl: string | null;
  status: string;
  isStreaming: boolean;
  viewers: number;
  tags: string[];
}

interface LiveComment {
  id: string;
  username: string;
  text: string;
  color: string;
  replyTo?: string;
  replyToText?: string;
}

export default function OnlineUsers({ user, currentCityName, onAddPoints, onStartDirectChat }: OnlineUsersProps) {
  const [onlineList, setOnlineList] = useState<OnlineUser[]>([]);
  const [activeStreamUser, setActiveStreamUser] = useState<OnlineUser | null>(null);
  const [isSelfStreaming, setIsSelfStreaming] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [hasActiveCameraStream, setHasActiveCameraStream] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'normal' | 'cyberpunk' | 'warm' | 'lomo' | 'vintage'>('normal');
  const [hearts, setHearts] = useState<{ id: number; left: number; delay: number }[]>([]);
  const [customComments, setCustomComments] = useState<LiveComment[]>([]);
  const [replyTo, setReplyTo] = useState<{ username: string; text: string } | null>(null);
  const [newComment, setNewComment] = useState('');
  const [viewerCount, setViewerCount] = useState(42);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const scrollList = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 240;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Generate simulated online list based on city
  useEffect(() => {
    const list: OnlineUser[] = [
      {
        id: "online-1",
        username: "Victoria Queen",
        avatarColor: "#EC4899",
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Streaming roof party! 🎉",
        isStreaming: true,
        viewers: 142,
        tags: ["PARTY", "MUSIC"]
      },
      {
        id: "online-2",
        username: "Clara Pulsipher",
        avatarColor: "#8B5CF6",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Down at the food festival 🍔",
        isStreaming: true,
        viewers: 94,
        tags: ["FOOD", "LOCAL"]
      },
      {
        id: "online-3",
        username: "Lionel Vance",
        avatarColor: "#EAB308",
        avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Sunset at the park 🌅",
        isStreaming: true,
        viewers: 67,
        tags: ["NATURE", "RELAX"]
      },
      {
        id: "online-4",
        username: "Nathan Davis",
        avatarColor: "#06B6D4",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Exploring underground arcade 👾",
        isStreaming: true,
        viewers: 112,
        tags: ["GAMING", "NIGHTLIFE"]
      },
      {
        id: "online-5",
        username: "Sage Parker",
        avatarColor: "#10B981",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Talking about city history 📚",
        isStreaming: false,
        viewers: 0,
        tags: ["INFO"]
      },
      {
        id: "online-6",
        username: "Astrid Lindgren",
        avatarColor: "#F43F5E",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Clear skies tonight! ✨🔭",
        isStreaming: true,
        viewers: 53,
        tags: ["STARS"]
      },
      {
        id: "online-7",
        username: "Sarah Higgins",
        avatarColor: "#F97316",
        avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Hunting golden hour!",
        isStreaming: false,
        viewers: 0,
        tags: ["PHOTO"]
      },
      {
        id: "online-8",
        username: "Penny Patterson",
        avatarColor: "#EC4899",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face&q=80",
        status: "UI Design sprint 🎨",
        isStreaming: true,
        viewers: 81,
        tags: ["DESIGN", "TECH"]
      },
      {
        id: "online-9",
        username: "Eric Nelson",
        avatarColor: "#10B981",
        avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Hiking local trails 🌲",
        isStreaming: false,
        viewers: 0,
        tags: ["ECO", "TRAILS"]
      },
      {
        id: "online-10",
        username: "Sam Wilson",
        avatarColor: "#8B5CF6",
        avatarUrl: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Mixing live beats 🎧🎧",
        isStreaming: true,
        viewers: 198,
        tags: ["MUSIC", "DJ"]
      },
      {
        id: "online-11",
        username: "Charles Miller",
        avatarColor: "#F97316",
        avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&q=80",
        status: "New taco spot review 🌮",
        isStreaming: false,
        viewers: 0,
        tags: ["TACO", "FOOD"]
      },
      {
        id: "online-12",
        username: "Sofia Rodriguez",
        avatarColor: "#FF2D78",
        avatarUrl: "https://images.unsplash.com/photo-1534751516642-a131fed10495?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Street dance session! 💃",
        isStreaming: true,
        viewers: 220,
        tags: ["DANCE", "LIVE"]
      },
      {
        id: "online-13",
        username: "Jason Carter",
        avatarColor: "#3B82F6",
        avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face&q=80",
        status: "Jazz sax improvisation 🎷",
        isStreaming: false,
        viewers: 0,
        tags: ["JAZZ", "MUSIC"]
      }
    ];
    setOnlineList(list);
  }, [currentCityName]);

  // Handle local camera for self-streaming or co-hosting
  const startCamera = async () => {
    try {
      setStreamError(null);
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: true
      });

      localStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // prevent feedback loop
      }
      setHasActiveCameraStream(true);
    } catch (err: any) {
      console.warn("Camera access failed or denied:", err);
      setStreamError("Camera not available or access denied. Showing simulated feed avatar.");
      setHasActiveCameraStream(false);
    }
  };

  const stopCamera = () => {
    try {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => {
          try {
            track.stop();
          } catch (e) {
            console.warn("Track stop error:", e);
          }
        });
        localStreamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setHasActiveCameraStream(false);
    } catch (err) {
      console.warn("Error stopping camera:", err);
      setHasActiveCameraStream(false);
    }
  };

  // Launch self-streaming
  const handleGoLive = () => {
    setIsSelfStreaming(true);
    setViewerCount(Math.floor(Math.random() * 25) + 12);
    // Initialize scrolling comments
    setCustomComments([
      { id: "c-1", username: "Kertis Johnson", text: "Nice stream, hello!", color: "#10B981" },
      { id: "c-2", username: "John Beach", text: "Yo!! Representing local vibes", color: "#3B82F6" }
    ]);
    startCamera();
  };

  // Click on someone else's live stream
  const handleWatchStream = (onlineUser: OnlineUser) => {
    setActiveStreamUser(onlineUser);
    setViewerCount(onlineUser.viewers);
    setIsCameraOn(true);
    // Dynamic simulated comments
    setCustomComments([
      { id: "c-1", username: "Lisa Vance", text: `Let's go @${onlineUser.username}! 🔥`, color: "#EC4899" },
      { id: "c-2", username: "Elena Taylor", text: "Wow, looks super cool there!", color: "#EAB308" },
      { id: "c-3", username: "Rebecca Reynolds", text: "Amazing stream quality! ✨", color: "#06B6D4" }
    ]);
  };

  // Mute / Unmute stream tracks
  const handleToggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    } else {
      setIsMuted(!isMuted);
    }
  };

  // Toggle Camera
  const handleToggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
      }
    } else {
      setIsCameraOn(!isCameraOn);
    }
  };

  // Post live comment
  const handleSendLiveComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const userComment: LiveComment = {
      id: `user-${Date.now()}-${Math.random()}`,
      username: user.username,
      text: newComment.trim(),
      color: user.avatarColor || "#2563EB",
      replyTo: replyTo ? replyTo.username : undefined,
      replyToText: replyTo ? replyTo.text : undefined
    };

    setCustomComments(prev => [...prev, userComment]);
    setNewComment('');
    setReplyTo(null);
    // Trigger floating hearts
    triggerFloatingHeart();

    // Small chance of getting random bonus points for engagement
    if (Math.random() > 0.6) {
      onAddPoints(2);
    }
  };

  // floating hearts trigger
  const triggerFloatingHeart = () => {
    const id = Date.now() + Math.random();
    const left = Math.random() * 80 + 10; // random offset 10%-90%
    const delay = Math.random() * 0.2;
    setHearts(prev => [...prev, { id, left, delay }]);

    // cleanup
    setTimeout(() => {
      setHearts(prev => prev.filter(h => h.id !== id));
    }, 2200);
  };

  // Simulate incoming viewers and comments while active
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSelfStreaming || activeStreamUser) {
      interval = setInterval(() => {
        // Tweak viewer counts slightly
        setViewerCount(prev => Math.max(5, prev + (Math.random() > 0.55 ? 1 : -1)));

        // Randomly simulate floating hearts from other users
        if (Math.random() > 0.4) {
          triggerFloatingHeart();
        }

        // Randomly simulate incoming messages
        if (Math.random() > 0.7) {
          setCustomComments(prev => {
            const commenters = ["Clara Pulsipher", "Marcus Vance", "John Beach", "Astrid Lindgren", "Nathan Davis", "Victoria Queen", "Sage Parker", "Lionel Vance"];
            const texts = [
              "OMG so awesome!",
              "Let's meet up!",
              "📍 Location check?",
              "Are you going to the downtown food spot?",
              "Checking in from nearby!",
              "This is super video capable. Love it!",
              "Drop a high vibe point!! 🔥",
              "This app is so clean!",
              "Crazy sunset vibes today!"
            ];
            const colors = ["#EC4899", "#8B5CF6", "#EAB308", "#06B6D4", "#10B981", "#3B82F6", "#F43F5E"];

            const isReply = Math.random() > 0.45 && prev.length > 0;
            const targetComment = isReply ? prev[Math.floor(Math.random() * prev.length)] : null;

            const replyTexts = [
              "Totally agree with that!",
              "For real? No way!",
              "haha yes!",
              "Wait, really?",
              "Count me in!",
              "Same here haha!",
              "Let's go together! 🙌",
              "agreed!"
            ];

            const newCommentObj: LiveComment = {
              id: `sim-${Date.now()}-${Math.random()}`,
              username: commenters[Math.floor(Math.random() * commenters.length)],
              text: targetComment 
                ? replyTexts[Math.floor(Math.random() * replyTexts.length)]
                : texts[Math.floor(Math.random() * texts.length)],
              color: colors[Math.floor(Math.random() * colors.length)],
              replyTo: targetComment ? targetComment.username : undefined,
              replyToText: targetComment ? targetComment.text : undefined
            };
            return [...prev.slice(-35), newCommentObj];
          });
        }
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isSelfStreaming, activeStreamUser]);

  // Clean up streams
  const handleCloseStream = () => {
    try {
      stopCamera();
    } catch (e) {
      console.error("Error stopping camera inside handleCloseStream:", e);
    }
    
    try {
      if (isSelfStreaming) {
        // Award points for going live
        onAddPoints(15);
      }
    } catch (e) {
      console.error("Error awarding points:", e);
    }
    
    setIsSelfStreaming(false);
    setActiveStreamUser(null);
  };

  return (
    <div className="bg-[#111632] rounded-[24px] p-3 sm:p-4 border border-gray-800 shadow-xl mb-3 sm:mb-4 space-y-2 sm:space-y-3" id="online-users-panel">
      
      {/* Title & Pulse Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="text-[9px] sm:text-[11px] text-gray-400 font-black tracking-widest uppercase block">
            ONLINE NOW IN {currentCityName.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[9px] text-[#00D9FF] font-black uppercase tracking-wider bg-[#00D9FF]/10 px-2 py-0.5 rounded-full">
          <Radio className="w-2.5 h-2.5 stroke-[2.5]" />
          <span>Real-time</span>
        </div>
      </div>

      {/* Horizontal Scroll list of online users */}
      <div className="relative group/scroll-panel w-full">
        {/* Left Arrow Button */}
        <button
          onClick={() => scrollList('left')}
          className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/70 hover:bg-black/95 text-white flex items-center justify-center border border-white/10 shadow-lg cursor-pointer transition-all active:scale-90 opacity-0 group-hover/scroll-panel:opacity-100 hidden sm:flex"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>

        {/* Right Arrow Button */}
        <button
          onClick={() => scrollList('right')}
          className="absolute right-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/70 hover:bg-black/95 text-white flex items-center justify-center border border-white/10 shadow-lg cursor-pointer transition-all active:scale-90 opacity-0 group-hover/scroll-panel:opacity-100 hidden sm:flex"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>

        <div 
          id="online-users-scroll"
          ref={scrollContainerRef}
          className="flex flex-row items-center gap-3 sm:gap-4 overflow-x-auto py-1.5 scrollbar-thin scrollbar-thumb-gray-800 scroll-smooth w-full flex-nowrap"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* Go Live Box */}
          <div className="flex flex-col items-center shrink-0">
            <button
              id="go-live-self-trigger"
              onClick={handleGoLive}
              className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-tr from-[#FF2D78] via-[#8B5CF6] to-[#00D9FF] p-0.5 relative active:scale-95 transition-all shadow-md group cursor-pointer"
            >
              <div className="w-full h-full rounded-full bg-[#111632] flex items-center justify-center overflow-hidden">
                <div 
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white font-extrabold text-xs sm:text-sm relative"
                  style={{ backgroundColor: user.avatarColor || '#00D9FF' }}
                >
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.username}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <span>{user.username.substring(0, 1).toUpperCase()}</span>
                  )}
                  <div className="absolute -bottom-1 -right-1 bg-red-500 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-[#111632] tracking-wider animate-pulse uppercase">
                    LIVE
                  </div>
                </div>
              </div>
              {/* Hover tooltip hint */}
              <span className="absolute -top-1.5 px-2 py-0.5 bg-black/90 text-[8px] text-[#00D9FF] font-extrabold rounded-md border border-[#00D9FF]/20 scale-0 group-hover:scale-100 transition-all z-20 pointer-events-none uppercase tracking-wider">
                GO LIVE
              </span>
            </button>
          </div>

          {/* Dynamic Mock List */}
          {onlineList.map((onlineUser) => (
            <div key={onlineUser.id} className="flex flex-col items-center shrink-0">
              <button
                onClick={() => handleWatchStream(onlineUser)}
                className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full p-0.5 relative active:scale-95 transition-all shadow-md group cursor-pointer ${
                  onlineUser.isStreaming 
                    ? 'bg-gradient-to-tr from-[#FF2D78] to-[#FFD700]' 
                    : 'bg-gray-800 hover:bg-[#00D9FF]/40'
                }`}
              >
                <div className="w-full h-full rounded-full bg-[#111632] flex items-center justify-center overflow-hidden">
                  <div 
                    className="w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white font-black text-xs sm:text-sm relative"
                    style={{ backgroundColor: onlineUser.avatarColor }}
                  >
                    {onlineUser.avatarUrl ? (
                      <img
                        src={onlineUser.avatarUrl}
                        alt={onlineUser.username}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span>{onlineUser.username.substring(0, 1).toUpperCase()}</span>
                    )}
                    
                    {onlineUser.isStreaming && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FF2D78] border border-[#111632] flex items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D78] opacity-75" />
                      </span>
                    )}
                  </div>
                </div>
                {/* Hover tooltip hint */}
                <span className="absolute -top-1.5 px-2 py-0.5 bg-black/90 text-[8px] text-white font-extrabold rounded-md border border-gray-800 scale-0 group-hover:scale-100 transition-all z-20 pointer-events-none uppercase tracking-wider">
                  {onlineUser.username} {onlineUser.isStreaming ? '• WATCH LIVE' : ''}
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 
        IMMERSIVE LIVE VIDEO BROADCAST STREAMING PORTAL
        Handles BOTH self broadcasting (using real getUserMedia feed) AND watching other users.
      */}
      <AnimatePresence>
        {(isSelfStreaming || activeStreamUser) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Dark Blur Glass backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.95 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseStream}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />

            {/* Main Video Stream Container Card */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="relative w-full max-w-lg h-[85vh] sm:h-[80vh] md:h-[75vh] max-h-[680px] bg-[#141829] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl flex flex-col z-10"
            >
              
              {/* STREAMS HEADER BAR */}
              <div className="bg-[#141829] border-b border-gray-800 px-5 py-3 flex items-center justify-between shrink-0 z-20">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                  </span>
                  <span className="text-xs text-white font-black uppercase tracking-widest">
                    {isSelfStreaming ? 'MY BROADCAST' : 'WATCHING LIVE'}
                  </span>
                  <span className="text-xs text-gray-300 font-bold border-l border-white/20 pl-2 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#00D9FF]" /> {viewerCount}
                  </span>
                </div>

                <button
                  onClick={handleCloseStream}
                  className="w-10 h-10 bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white rounded-full flex items-center justify-center transition-all cursor-pointer border border-red-500/20 active:scale-95"
                  title="Close Stream"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* VIDEO CANVAS / CAMERA CAPTURE ELEMENT */}
              <div className="relative flex-1 w-full bg-[#0A0E27] overflow-hidden flex items-center justify-center">
                
                {/* Floating start/stop controls overlaid directly inside the live viewing area - ONLY for self streaming */}
                {isSelfStreaming && (
                  <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
                    <button
                      id="live-start-video-btn"
                      onClick={async () => {
                        setIsCameraOn(true);
                        await startCamera();
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all active:scale-95 border cursor-pointer ${
                        isCameraOn 
                          ? 'bg-green-500 text-black border-transparent shadow-lg shadow-green-500/30' 
                          : 'bg-green-600/25 border-green-600/50 text-green-400 hover:bg-green-500 hover:text-black hover:border-transparent'
                      }`}
                    >
                      🟢 Start Video
                    </button>
                    <button
                      id="live-stop-video-btn"
                      onClick={() => {
                        setIsCameraOn(false);
                        stopCamera();
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all active:scale-95 border cursor-pointer ${
                        !isCameraOn 
                          ? 'bg-red-500 text-white border-transparent shadow-lg shadow-red-500/30' 
                          : 'bg-red-600/25 border-red-600/50 text-red-400 hover:bg-red-500 hover:text-white hover:border-transparent'
                      }`}
                    >
                      🔴 Stop Video
                    </button>
                  </div>
                )}

                {/* Active Filter Overlays */}
                <div className={`absolute inset-0 z-10 pointer-events-none transition-all duration-300 ${
                  activeFilter === 'cyberpunk' ? 'mix-blend-color bg-gradient-to-tr from-[#FF2D78]/30 to-[#00D9FF]/30 saturate-150 brightness-110' :
                  activeFilter === 'warm' ? 'bg-amber-500/10 sepia-[0.3]' :
                  activeFilter === 'lomo' ? 'contrast-125 saturate-125 brightness-95 rounded-[32px] shadow-inner shadow-black/80' :
                  activeFilter === 'vintage' ? 'sepia contrast-85 brightness-105' : ''
                }`} />

                {/* Real Camera element (Self) vs High-Quality Simulated Live Stream (Other Streamers) */}
                {isSelfStreaming ? (
                  isCameraOn && hasActiveCameraStream ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transition-transform scale-x-[-1]"
                    />
                  ) : null
                ) : (
                  activeStreamUser && (
                    <div className="absolute inset-0 w-full h-full bg-[#0A0E27] flex items-center justify-center overflow-hidden">
                      <img
                        src={activeStreamUser.avatarUrl || "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&h=600&fit=crop&q=80"}
                        alt={activeStreamUser.username}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover select-none animate-pulse duration-[5000ms]"
                      />
                      {/* Subtle high-contrast cinematic overlay for a more realistic live feel */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none" />
                    </div>
                  )
                )}

                {/* fallback content ONLY when user is self-streaming and has their camera disabled or blocked */}
                {isSelfStreaming && (!isCameraOn || !hasActiveCameraStream) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#141829] to-[#0A0E27] text-center p-6">
                    {/* Pulsing neon live ring wrapping big avatar */}
                    <div 
                      className="w-24 h-24 rounded-full flex items-center justify-center text-white font-black text-3xl shadow-2xl relative animate-pulse border-4 border-[#00D9FF]"
                      style={{ backgroundColor: user.avatarColor || '#2563EB' }}
                    >
                      {user.username.substring(0, 1).toUpperCase()}
                      
                      <div className="absolute -bottom-2 bg-red-500 text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-widest border-2 border-[#141829] flex items-center gap-1 shadow-md">
                        <Radio className="w-2.5 h-2.5 animate-bounce" /> Live
                      </div>
                    </div>

                    <h3 className="text-white font-black text-lg mt-6 tracking-wide">
                      {user.username}'s Broadcast
                    </h3>
                    <p className="text-gray-400 text-xs mt-1.5 max-w-xs leading-relaxed font-semibold">
                      {streamError || "You stopped your camera feed. Click 'Start Video' to resume streaming."}
                    </p>
                    
                    {/* Simulated Voice Waveform visualization loop */}
                    <div className="flex items-end justify-center gap-1.5 h-8 mt-6">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                        <div 
                          key={bar} 
                          className="w-1.5 bg-[#00D9FF] rounded-full animate-[pulse_1s_infinite]"
                          style={{ 
                            height: `${Math.floor(Math.random() * 24) + 6}px`,
                            animationDelay: `${bar * 0.1}s`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Floating hearts animation display inside video stage */}
                <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
                  {hearts.map((heart) => (
                    <motion.div
                      key={heart.id}
                      initial={{ opacity: 0, y: "100%", x: `${heart.left}%`, scale: 0.8 }}
                      animate={{ 
                        opacity: [0, 1, 1, 0], 
                        y: ["100%", "20%"],
                        x: [`${heart.left}%`, `${heart.left + (Math.random() > 0.5 ? 10 : -10)}%`],
                        scale: [0.8, 1.2, 1, 0.8] 
                      }}
                      transition={{ duration: 2, ease: "easeOut", delay: heart.delay }}
                      className="absolute bottom-6 text-[#FF2D78]"
                    >
                      <Heart className="w-7 h-7 fill-[#FF2D78]" />
                    </motion.div>
                  ))}
                </div>

                {/* Immersive Glass Toolbar at the bottom of the video canvas */}
                <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-3 pointer-events-auto">
                  {/* Left: Location & Tags */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black tracking-widest text-white/90 uppercase drop-shadow-md bg-black/60 px-2.5 py-1 rounded-md self-start border border-white/10">
                      📍 {currentCityName}
                    </span>
                    {!isSelfStreaming && activeStreamUser && (
                      <div className="flex gap-1">
                        {activeStreamUser.tags.map(t => (
                          <span key={t} className="bg-[#00D9FF] text-black text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider shadow-sm">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: Controls Toolbar (Mic, Video, Heart, Filters) */}
                  <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md p-1.5 rounded-full border border-white/10 shadow-lg">
                    {/* Compact Filter Buttons for Self-Streaming */}
                    {isSelfStreaming && (
                      <div className="flex items-center gap-1 border-r border-white/15 pr-2 mr-1">
                        {['normal', 'cyberpunk', 'warm', 'lomo'].map((filt) => (
                          <button
                            key={filt}
                            onClick={() => setActiveFilter(filt as any)}
                            className={`text-[8px] font-black uppercase tracking-wider py-1 px-1.5 rounded-md transition-all ${
                              activeFilter === filt ? 'bg-[#00D9FF] text-black font-extrabold' : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            {filt}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Camera / Mic toggle if using self-stream */}
                    {isSelfStreaming && (
                      <>
                        <button
                          onClick={handleToggleCamera}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all border ${
                            isCameraOn ? 'bg-white/10 text-white border-white/10 hover:bg-white/20' : 'bg-red-500 text-white border-transparent'
                          }`}
                          title="Toggle Video Stream"
                        >
                          {isCameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={handleToggleMute}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all border ${
                            !isMuted ? 'bg-white/10 text-white border-white/10 hover:bg-white/20' : 'bg-red-500 text-white border-transparent'
                          }`}
                          title="Toggle Audio Mic"
                        >
                          {!isMuted ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                        </button>
                      </>
                    )}

                    {/* Quick Love reaction heart button (Aesthetic click trigger) */}
                    <button
                      onClick={triggerFloatingHeart}
                      className="w-8 h-8 bg-gradient-to-tr from-[#FF2D78] to-[#FF2D78]/80 hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center shadow-lg transition-all"
                      title="Send Love Heart"
                    >
                      <Heart className="w-4 h-4 fill-white text-white" />
                    </button>
                  </div>
                </div>

              </div>

              {/* COMMENTS THREAD & MESSAGE COMPOSER CONTAINER BAR */}
              <div className="bg-[#111632] border-t border-gray-800 p-3 sm:p-4 flex flex-col h-[220px] sm:h-[280px] shrink-0">
                
                {/* Scrollable chat messages log */}
                <div className="flex-1 overflow-y-auto mb-2 sm:mb-3 space-y-2 sm:space-y-2.5 pr-1 scrollbar-thin">
                  {customComments.map((comment) => (
                    <div 
                      key={comment.id} 
                      className="text-[11px] sm:text-xs group relative bg-white/5 hover:bg-white/10 p-1.5 sm:p-2 rounded-xl transition-all border border-transparent hover:border-white/10 flex flex-col gap-1"
                    >
                      {/* Reply reference banner */}
                      {comment.replyTo && (
                        <div className="flex items-center gap-1 text-[8px] sm:text-[9px] text-gray-400 font-bold mb-0.5 bg-white/5 px-2 py-0.5 rounded-md w-fit">
                          <span className="text-[#00D9FF] text-xs">➔</span>
                          <span>replying to</span>
                          <span className="text-[#00D9FF] font-black">@{comment.replyTo}</span>
                          {comment.replyToText && (
                            <span className="text-gray-500 italic max-w-[110px] truncate pl-1 border-l border-white/15 ml-1">
                              "{comment.replyToText}"
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 flex items-baseline gap-1.5 flex-wrap">
                          <span className="font-extrabold tracking-wide uppercase text-[9px] sm:text-[10px]" style={{ color: comment.color }}>
                            {comment.username}
                          </span>
                          <span className="text-gray-200 font-medium leading-relaxed break-words max-w-[85%]">
                            {comment.text}
                          </span>
                        </div>

                        {/* Mobile and Desktop Touch-friendly reply trigger */}
                        <button
                          type="button"
                          onClick={() => setReplyTo({ username: comment.username, text: comment.text })}
                          className="opacity-70 group-hover:opacity-100 focus:opacity-100 transition-opacity bg-[#00D9FF]/10 hover:bg-[#00D9FF]/30 text-[#00D9FF] font-black text-[8px] sm:text-[9px] px-2 py-0.5 rounded uppercase tracking-wider cursor-pointer select-none"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Active Reply Preview Bar */}
                <AnimatePresence>
                  {replyTo && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-[#00D9FF]/10 border-l-2 border-[#00D9FF] px-2.5 py-1 sm:px-3 sm:py-1.5 mb-2 rounded-r-xl flex items-center justify-between gap-3 text-[10px] sm:text-[11px]"
                    >
                      <div className="truncate flex-1">
                        <span className="text-gray-400">Replying to </span>
                        <span className="text-[#00D9FF] font-black">@{replyTo.username}</span>
                        <span className="text-gray-300 italic block truncate mt-0.5 text-[9px] sm:text-[10px]">
                          "{replyTo.text}"
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReplyTo(null)}
                        className="p-1 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-all cursor-pointer"
                      >
                        <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Live stream text composer */}
                <form onSubmit={handleSendLiveComment} className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder={replyTo ? `Reply to @${replyTo.username}...` : "Comment live..."}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full bg-[#1A1F3C] border border-gray-800 text-white placeholder-gray-500 rounded-full py-2 sm:py-2.5 px-3.5 sm:px-4 text-[11px] sm:text-xs font-semibold focus:outline-none focus:border-[#00D9FF] shadow-inner"
                      autoComplete="off"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      newComment.trim()
                        ? 'bg-[#00D9FF] text-black hover:scale-105 active:scale-95 cursor-pointer shadow-lg'
                        : 'bg-[#1E293B] text-gray-500 cursor-not-allowed border border-gray-800'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                {/* gamification engagement disclaimer */}
                <div className="flex items-center gap-1 mt-1.5 sm:mt-2.5 text-[8px] sm:text-[9px] text-gray-500 font-extrabold tracking-widest uppercase shrink-0">
                  <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>ENGAGE IN LIVE BROADCASTS TO EARN VIBE POINTS!</span>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
