import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { 
  Radio, 
  Send, 
  Users, 
  Sparkles, 
  MessageSquare, 
  Heart, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Tv, 
  Flame 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveStreamProps {
  user: UserProfile;
  showToast: (msg: string) => void;
  onAddPoints: (pts: number) => void;
}

interface StreamMessage {
  id: string;
  username: string;
  avatarColor: string;
  text: string;
  timestamp: string;
  isModerator?: boolean;
}

export default function LiveStream({ user, showToast, onAddPoints }: LiveStreamProps) {
  const [messages, setMessages] = useState<StreamMessage[]>([
    { id: '1', username: 'Nathan Davis', avatarColor: '#06B6D4', text: 'Wait, is the block party still happening on 4th street? 🌮', timestamp: '10:02 AM' },
    { id: '2', username: 'Sarah Higgins', avatarColor: '#EC4899', text: 'Yes! They just started setting up the taco stands!', timestamp: '10:03 AM' },
    { id: '3', username: 'Sage Parker', avatarColor: '#10B981', text: 'Streaming is super smooth today! What a perfect day in the city.', timestamp: '10:03 AM' },
    { id: '4', username: 'Victoria Queen', avatarColor: '#8B5CF6', text: 'Turn up the music! 🔊🎵', timestamp: '10:04 AM' },
    { id: '5', username: 'Lionel Vance', avatarColor: '#EAB308', text: 'Tuning in from my office! Best lunch break stream.', timestamp: '10:04 AM' },
  ]);

  const [inputText, setInputText] = useState('');
  const [viewerCount, setViewerCount] = useState(42);
  const [isMuted, setIsMuted] = useState(false);
  const [likesCount, setLikesCount] = useState(128);
  const [flyingHearts, setFlyingHearts] = useState<{ id: number; left: number }[]>([]);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Automatically scroll chat to bottom when new messages arrive
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Simulate incoming neighborhood messages periodically
  useEffect(() => {
    const neighbors = [
      { name: 'Clara Pulsipher', color: '#8B5CF6' },
      { name: 'Elena Rostova', color: '#F97316' },
      { name: 'Astrid Lindgren', color: '#10B981' },
      { name: 'Nathan Davis', color: '#00D9FF' }
    ];

    const comments = [
      "Let's go! Loving the neighborhood stream. 🔥",
      "Who else is coming down to the local farmers market later?",
      "Sending high vibes to everyone in town today! 🙌",
      "Amazing sunset vibes starting early! 🌅",
      "Shoutout to the moderators keeping this clean! 💙"
    ];

    const interval = setInterval(() => {
      const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
      const randomComment = comments[Math.floor(Math.random() * comments.length)];
      
      const newMsg: StreamMessage = {
        id: `sim-msg-${Date.now()}`,
        username: randomNeighbor.name,
        avatarColor: randomNeighbor.color,
        text: randomComment,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, newMsg]);
      setViewerCount(prev => Math.max(10, prev + Math.floor(Math.random() * 5) - 2));
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: StreamMessage = {
      id: `user-msg-${Date.now()}`,
      username: user.username,
      avatarColor: user.avatarColor || '#00D9FF',
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    onAddPoints(2); // Award vibe points for stream engagement!
    
    if (Math.random() > 0.7) {
      showToast("💬 Streaming participation recognized! +2 vibe points.");
    }
  };

  const handleLikeStream = () => {
    setLikesCount(prev => prev + 1);
    const newHeart = { id: Date.now(), left: Math.floor(Math.random() * 60) + 20 };
    setFlyingHearts(prev => [...prev, newHeart]);

    // Cleanup flying hearts
    setTimeout(() => {
      setFlyingHearts(prev => prev.filter(h => h.id !== newHeart.id));
    }, 2000);
  };

  return (
    <div 
      id="live-stream-split-screen" 
      className="bg-[#0A0B10] border border-[#252A45] rounded-[2rem] overflow-hidden flex flex-col h-[calc(100vh-210px)] max-h-[800px] shadow-2xl relative"
    >
      {/* 1. TOP HALF: 16:9 Immersive Video Player Container */}
      <div className="relative aspect-video w-full bg-black border-b border-[#1A1E30] overflow-hidden shrink-0">
        
        {/* Holographic glowing grids */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,217,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,217,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

        {/* Dynamic Simulated Live Video Content */}
        <div className="w-full h-full flex flex-col items-center justify-center relative bg-gradient-to-b from-[#111632]/80 to-black/90">
          
          {/* Animated Broadcast Streamer Placeholder Graphics */}
          <div className="text-center space-y-3 z-10 p-4">
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[#FF2D78]/20 animate-ping" />
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF2D78] to-[#A855F7] flex items-center justify-center text-white shadow-lg shadow-[#FF2D78]/30">
                <Radio className="w-6 h-6 animate-pulse" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xs font-black tracking-widest text-[#00D9FF] uppercase">CITYVIBE BROADCAST LIVE</h3>
              <p className="text-[10px] text-gray-400 font-mono mt-1">STREAMING LATENCY: 22ms • SERVER_OK</p>
            </div>
          </div>

          {/* Glowing Ambient Video Scanlines effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent pointer-events-none mix-blend-overlay animate-pulse" />
        </div>

        {/* Video Overlays (HUD Controls) */}
        <div className="absolute top-3 left-3 flex items-center gap-2 z-20">
          {/* LIVE tag */}
          <span className="bg-[#FF2D78] text-white text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
          </span>

          {/* Viewers counter */}
          <span className="bg-black/60 backdrop-blur-md border border-white/10 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Users className="w-3 h-3 text-cyan-400" /> {viewerCount}
          </span>
        </div>

        {/* Bottom controls overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20">
          {/* Stream Information */}
          <div className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-xl text-left">
            <span className="text-[10px] text-white font-black block truncate max-w-[200px]">🌆 Neighborhood Golden Hour Broadcast</span>
            <span className="text-[9px] text-[#00D9FF] font-bold">Broadcasting in real-time</span>
          </div>

          {/* Mute and Maximize buttons */}
          <div className="flex items-center gap-1.5">
            <button 
              onClick={() => setIsMuted(!isMuted)} 
              className="p-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-white transition-all active:scale-90"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-[#00D9FF]" />}
            </button>
            <button 
              onClick={() => showToast("Enlarging stream view inside mockup dashboard.")}
              className="p-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-white transition-all active:scale-90"
              title="Full Screen"
            >
              <Maximize className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Floating Heart Animations */}
        <AnimatePresence>
          {flyingHearts.map(heart => (
            <motion.div
              key={heart.id}
              initial={{ opacity: 1, y: 150, x: heart.left, scale: 0.8 }}
              animate={{ opacity: 0, y: -50, x: heart.left + (Math.random() * 40 - 20), scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.8, ease: "easeOut" }}
              className="absolute z-30 pointer-events-none text-red-500 text-lg"
            >
              ❤️
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 2. BOTTOM HALF: Cascading Live Chat Stream (Scrollable Panel) */}
      <div className="flex-1 flex flex-col bg-[#0F101A] overflow-hidden text-left relative">
        
        {/* Chat Stream Area */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-none scroll-smooth min-h-0"
          id="livestream-comments-scroller"
        >
          {messages.map((msg) => {
            const isCurrentUser = msg.username === user.username;
            return (
              <div 
                key={msg.id} 
                className={`flex gap-2.5 items-start max-w-[90%] ${isCurrentUser ? 'ml-auto flex-row-reverse text-right' : 'mr-auto'}`}
              >
                {/* Initials Avatar */}
                <div 
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white font-black text-[10px] shrink-0 shadow-inner border border-white/10"
                  style={{ backgroundColor: msg.avatarColor }}
                >
                  {msg.username.substring(0, 1).toUpperCase()}
                </div>

                <div className="space-y-0.5">
                  <div className={`flex items-center gap-1 text-[10px] font-extrabold ${isCurrentUser ? 'justify-end' : ''}`}>
                    <span className={isCurrentUser ? 'text-[#00D9FF]' : 'text-gray-300'}>{msg.username}</span>
                    <span className="text-gray-600 font-semibold text-[8px]">{msg.timestamp}</span>
                  </div>

                  <div 
                    className={`p-2.5 rounded-2xl text-xs font-semibold leading-relaxed break-words shadow-sm ${
                      isCurrentUser 
                        ? 'bg-[#00D9FF]/10 border border-[#00D9FF]/20 text-gray-100 rounded-tr-none' 
                        : 'bg-[#18192C] border border-gray-800/80 text-gray-200 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* HEART BUTTON TRIGGER ACCENT */}
        <button
          onClick={handleLikeStream}
          className="absolute right-4 bottom-16 p-3 bg-red-500/10 border border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white rounded-full transition-all duration-200 shadow-lg active:scale-90 z-20"
          title="Appreciate Broadcast"
        >
          <Heart className="w-5 h-5 fill-current" />
        </button>

        {/* Live Composer Form (Defensively sticky to avoid shift/blindness) */}
        <form 
          onSubmit={handleSendMessage}
          className="p-3 bg-[#131424] border-t border-[#252A45] flex items-center gap-2 sticky bottom-0 shrink-0 z-10"
          id="livestream-chat-input-bar"
        >
          <input
            type="text"
            placeholder="Type a public live chat message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-[#0A0B10] border border-gray-800 focus:border-[#00D9FF] text-xs text-white px-3.5 py-2.5 rounded-xl focus:outline-none placeholder:text-gray-600"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2.5 bg-[#00D9FF] hover:bg-[#00c2e5] disabled:opacity-40 text-black rounded-xl transition-all active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4 rotate-45" />
          </button>
        </form>
      </div>

    </div>
  );
}
