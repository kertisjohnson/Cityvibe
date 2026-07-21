import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, MessageSquare, X, ArrowRight, Eye, CheckCircle2, Inbox } from 'lucide-react';
import { Message, UserProfile } from '../types';

interface UnreadMessagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  readMessageIds: string[];
  allProfiles: UserProfile[];
  onOpenChat: (senderId: string, senderName: string) => void;
  onMarkAsRead: (messageId: string) => void;
  onMarkAllAsRead: () => void;
}

export default function UnreadMessagesModal({
  isOpen,
  onClose,
  messages,
  readMessageIds,
  allProfiles,
  onOpenChat,
  onMarkAsRead,
  onMarkAllAsRead
}: UnreadMessagesModalProps) {
  if (!isOpen) return null;

  // Calculate unread count
  const unreadCount = messages.filter(m => !readMessageIds.includes(m.id)).length;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060818]/90 backdrop-blur-md p-4 overflow-y-auto" id="unread-messages-modal-overlay">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="max-w-lg w-full bg-[#111632] border border-gray-800 rounded-[2rem] p-6 shadow-2xl relative flex flex-col max-h-[85vh]"
          id="unread-messages-modal-card"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF2D78] to-[#00D9FF] flex items-center justify-center text-white shadow-md shadow-cyan-500/10">
                <Mail className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Private Mail Vault</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                  {unreadCount === 1 ? '1 Unread Message' : `${unreadCount} Unread Messages`}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages scroll list */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin py-1">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
                  <Inbox className="w-8 h-8 text-emerald-400 stroke-[1.5]" />
                </div>
                <h4 className="text-white font-black text-xs uppercase tracking-widest">No mail yet!</h4>
                <p className="text-[10px] text-gray-400 mt-1 max-w-xs leading-relaxed">
                  You haven't received any private messages yet. Stay active in the local city boards to start new chats!
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isRead = readMessageIds.includes(msg.id);
                // Try to find the profile of the sender to render their avatar
                const senderProfile = allProfiles.find(p => p.userId === msg.sender_id);
                const avatarColor = senderProfile?.avatarColor || "#8B5CF6";
                const avatarUrl = senderProfile?.avatar_url || null;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 relative ${
                      isRead
                        ? 'bg-[#1A1F3C]/30 border-gray-800/40 opacity-50 hover:opacity-80'
                        : 'bg-[#1A1F3C]/80 border-[#00D9FF]/20 shadow-[0_0_15px_rgba(6,182,212,0.05)] hover:border-[#00D9FF]/40'
                    }`}
                  >
                    {/* Sender Avatar */}
                    <div 
                      className="w-9 h-9 rounded-full flex items-center justify-center font-black text-white text-xs shrink-0 relative"
                      style={{ backgroundColor: avatarColor }}
                    >
                      {avatarUrl ? (
                        <img 
                          src={avatarUrl} 
                          alt={msg.sender_name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-full" 
                        />
                      ) : (
                        msg.sender_name.substring(0, 1).toUpperCase()
                      )}
                      {!isRead && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#00D9FF] rounded-full border-2 border-[#111632] animate-pulse" />
                      )}
                    </div>

                    {/* Sender Info & Msg body */}
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={`text-xs font-black truncate ${isRead ? 'text-gray-400' : 'text-[#00D9FF]'}`}>
                          @{msg.sender_name}
                        </span>
                        <span className="text-[8px] text-gray-500 font-bold font-mono">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className={`text-xs font-semibold mt-1 leading-relaxed break-words p-2.5 rounded-xl border ${
                        isRead 
                          ? 'text-gray-400 bg-[#101429]/20 border-gray-900/10' 
                          : 'text-gray-200 bg-[#101429]/60 border-gray-900/40'
                      }`}>
                        {msg.content}
                      </p>

                      {/* Msg Image attachment if any */}
                      {msg.image_url && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-black/10 max-h-[100px] max-w-[150px]">
                          <img 
                            src={msg.image_url} 
                            alt="Attached image" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => onOpenChat(msg.sender_id, msg.sender_name)}
                          className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow-md ${
                            isRead
                              ? 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                              : 'bg-gradient-to-r from-[#00D9FF] to-[#00A3FF] text-[#0A0E27] hover:scale-103 active:scale-97'
                          }`}
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>{isRead ? 'View Chat' : 'Open Chat & Reply'}</span>
                        </button>

                        {!isRead ? (
                          <button
                            onClick={() => onMarkAsRead(msg.id)}
                            className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-[10px] font-black uppercase rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Mark Read</span>
                          </button>
                        ) : (
                          <span className="px-2.5 py-1.5 text-gray-500 text-[10px] font-black uppercase flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-gray-500" />
                            <span>Read</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Footer controls */}
          {unreadCount > 0 && (
            <div className="border-t border-gray-800 pt-4 mt-4 flex items-center justify-between shrink-0">
              <button
                onClick={onMarkAllAsRead}
                className="text-[10px] text-emerald-400 hover:text-emerald-300 font-black uppercase tracking-wider flex items-center gap-1 bg-transparent border-0 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Mark All As Read</span>
              </button>
              
              <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">
                VIBE SECURITY SYSTEM ACTIVE
              </span>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
