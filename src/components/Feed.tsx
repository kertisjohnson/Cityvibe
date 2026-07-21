import React, { useState, useRef, useEffect } from 'react';
import { Post, Comment, UserProfile, Ad } from '../types';
import { db, updatePostInDb, deletePostFromDb, updateCommentInDb, deleteCommentFromDb } from '../lib/firebase';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { 
  Heart, 
  MessageSquare, 
  Send, 
  Image as ImageIcon, 
  X, 
  Sparkles, 
  AlertCircle,
  Flag,
  User,
  Plus,
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  Camera,
  Video,
  Mail
} from 'lucide-react';
import ShoutIcon from './ShoutIcon';
import ChatIcon from './ChatIcon';
import { motion, AnimatePresence } from 'motion/react';

interface FeedProps {
  currentCityId: string;
  currentCityName: string;
  user: UserProfile;
  posts: Post[];
  comments: Comment[];
  allProfiles?: UserProfile[];
  onAddPost: (content: string, imageUrl: string | null) => void;
  onAddComment: (postId: string, content: string, replyToId?: string | null, imageUrl?: string | null) => void;
  onLikePost: (postId: string) => void;
  onReportPost: (postId: string) => void;
  likedPostIds: string[];
  onStartDirectChat?: (userId: string, username: string) => void;
  onViewUserProfile?: (userId: string, username: string) => void;
  onJoinLiveStream?: () => void;
  initialActivePostId?: string;
  onClearInitialActivePostId?: () => void;
  showToast?: (msg: string) => void;
  unreadMessagesCount?: number;
  onGoToMessagesTab?: () => void;
}

export default function Feed({
  currentCityId,
  currentCityName,
  user,
  posts,
  comments,
  allProfiles = [],
  onAddPost,
  onAddComment,
  onLikePost,
  onReportPost,
  likedPostIds,
  onStartDirectChat,
  onViewUserProfile,
  onJoinLiveStream,
  initialActivePostId,
  onClearInitialActivePostId,
  showToast = () => {},
  unreadMessagesCount = 0,
  onGoToMessagesTab = () => {}
}: FeedProps) {
  // Post editing & Deleting touch/click states
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editingPostText, setEditingPostText] = useState('');
  const [editingPostImage, setEditingPostImage] = useState<string | null>(null);

  // Auto expand post from notification redirection
  useEffect(() => {
    if (initialActivePostId && posts.length > 0) {
      const matchedPost = posts.find(p => p.id === initialActivePostId);
      if (matchedPost) {
        setActivePostForComments(matchedPost);
        onClearInitialActivePostId?.();
        setTimeout(() => {
          const element = document.getElementById(`post-card-${initialActivePostId}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.classList.add('ring-2', 'ring-cyan-400', 'ring-offset-2', 'ring-offset-[#070913]');
            setTimeout(() => {
              element.classList.remove('ring-2', 'ring-cyan-400', 'ring-offset-2', 'ring-offset-[#070913]');
            }, 3000);
          }
        }, 350);
      }
    }
  }, [initialActivePostId, posts, onClearInitialActivePostId]);

  // Comment editing & Deleting touch/click states
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [editingCommentImage, setEditingCommentImage] = useState<string | null>(null);

  // Long press gesture tracker dictionary
  const longPressTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});

  const startLongPress = (id: string, callback: () => void) => {
    if (longPressTimeoutRef.current[id]) {
      clearTimeout(longPressTimeoutRef.current[id]);
    }
    longPressTimeoutRef.current[id] = setTimeout(() => {
      callback();
    }, 600); // 600ms hold
  };

  const endLongPress = (id: string) => {
    if (longPressTimeoutRef.current[id]) {
      clearTimeout(longPressTimeoutRef.current[id]);
      delete longPressTimeoutRef.current[id];
    }
  };

  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mainPostSelectedMediaType, setMainPostSelectedMediaType] = useState<'image' | 'video' | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync sponsor ads live from Firestore
  const [ads, setAds] = useState<Ad[]>([]);
  useEffect(() => {
    const q = query(collection(db, 'ads'), where('status', '==', 'live'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Ad[] = [];
      snapshot.forEach(d => list.push({ id: d.id, ...d.data() } as Ad));
      setAds(list);
    }, (error) => {
      console.error("Error syncing live ads:", error);
    });
    return () => unsubscribe();
  }, []);

  // Compose post modal
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Comments modal state
  const [activePostForComments, setActivePostForComments] = useState<Post | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingToComment, setReplyingToComment] = useState<Comment | null>(null);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentSelectedImage, setCommentSelectedImage] = useState<string | null>(null);
  const [commentSelectedMediaType, setCommentSelectedMediaType] = useState<'image' | 'video' | null>(null);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const commentFileInputRef = useRef<HTMLInputElement>(null);

  // Custom Webcam and Error Banner State
  const [mediaErrorMessage, setMediaErrorMessage] = useState<string | null>(null);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Client-Side Image Compression using HTML5 Canvas (keeps payloads ~50KB-100KB)
  const compressImage = (base64Str: string, maxWidth = 800, maxHeight = 800, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(base64Str);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  // Web Camera Capture controls
  const startCamera = async () => {
    try {
      setMediaErrorMessage(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.error("Camera access failed:", err);
      setMediaErrorMessage("Could not access camera. Please verify camera permissions in your settings.");
      setShowCameraModal(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        
        // Save the captured image to appropriate target
        if (activePostForComments) {
          setCommentSelectedImage(dataUrl);
          setCommentSelectedMediaType('image');
        } else {
          setSelectedImage(dataUrl);
        }
        
        stopCamera();
        setShowCameraModal(false);
      }
    }
  };

  React.useEffect(() => {
    if (showCameraModal) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [showCameraModal]);

  const handleCommentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      if (isVideo && file.size > 800 * 1024) {
        setMediaErrorMessage("⚠️ Video file is too large! Please choose a video clip under 800 KB to fit within secure database limits.");
        setTimeout(() => setMediaErrorMessage(null), 6000);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        if (!isVideo) {
          try {
            const compressed = await compressImage(base64);
            setCommentSelectedImage(compressed);
          } catch {
            setCommentSelectedImage(base64);
          }
        } else {
          setCommentSelectedImage(base64);
        }
        setCommentSelectedMediaType(isVideo ? 'video' : 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerCommentFileInput = (type: 'gallery' | 'photo' | 'video') => {
    const input = commentFileInputRef.current;
    if (!input) return;
    
    // Reset attributes
    input.removeAttribute('capture');
    
    if (type === 'gallery') {
      input.accept = 'image/*';
      input.click();
    } else if (type === 'photo') {
      // Direct Web Camera modal integration
      setShowCameraModal(true);
    } else if (type === 'video') {
      input.accept = 'video/*';
      input.click();
    }
    
    setShowAttachmentMenu(false);
  };

  // Filter posts by current city
  const cityPosts = posts.filter(post => post.city_id === currentCityId && !post.is_reported);

  const triggerMainPostFileInput = (type: 'gallery' | 'photo' | 'video') => {
    const input = fileInputRef.current;
    if (!input) return;
    
    if (type === 'gallery') {
      input.accept = 'image/*';
      input.click();
    } else if (type === 'photo') {
      setShowCameraModal(true);
    } else if (type === 'video') {
      input.accept = 'video/*';
      input.click();
    }
  };

  // Share handlers
  const handleSharePost = async (post: Post) => {
    const textToShare = `Check out this post from ${post.username} in ${post.city_name || currentCityName}: "${post.content}"`;
    const shareData = {
      title: 'VibeCity Post',
      text: textToShare,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("Share cancelled or failed:", err);
        if ((err as Error).name !== 'AbortError') {
          copyToClipboard(textToShare);
        }
      }
    } else {
      copyToClipboard(textToShare);
    }
  };

  const copyToClipboard = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setMediaErrorMessage("📋 Copied post to clipboard! Share it with your friends.");
      setTimeout(() => setMediaErrorMessage(null), 3500);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  // File selection handling (with automatic compression and Firestore sizing guards)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      if (isVideo && file.size > 800 * 1024) {
        setMediaErrorMessage("⚠️ Video file is too large! Please choose a video clip under 800 KB to fit within secure database limits.");
        setTimeout(() => setMediaErrorMessage(null), 6000);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        if (!isVideo) {
          try {
            const compressed = await compressImage(base64);
            setSelectedImage(compressed);
            setMainPostSelectedMediaType('image');
          } catch {
            setSelectedImage(base64);
            setMainPostSelectedMediaType('image');
          }
        } else {
          setSelectedImage(base64);
          setMainPostSelectedMediaType('video');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      if (isVideo && file.size > 800 * 1024) {
        setMediaErrorMessage("⚠️ Video file is too large! Please choose a video clip under 800 KB to fit within secure database limits.");
        setTimeout(() => setMediaErrorMessage(null), 6000);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        if (!isVideo) {
          try {
            const compressed = await compressImage(base64);
            setSelectedImage(compressed);
            setMainPostSelectedMediaType('image');
          } catch {
            setSelectedImage(base64);
            setMainPostSelectedMediaType('image');
          }
        } else {
          setSelectedImage(base64);
          setMainPostSelectedMediaType('video');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPost = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newPostContent.trim() && !selectedImage) return;
    onAddPost(newPostContent, selectedImage);
    setNewPostContent('');
    setSelectedImage(null);
    setMainPostSelectedMediaType(null);
    setShowCreateModal(false);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !activePostForComments) return;
    onAddComment(activePostForComments.id, newCommentText, replyingToComment?.id || null, commentSelectedImage);
    setNewCommentText('');
    setReplyingToComment(null);
    setCommentSelectedImage(null);
    setCommentSelectedMediaType(null);
  };

  const getPostCommentsCount = (postId: string) => {
    return comments.filter(c => c.post_id === postId).length;
  };

  // Dynamic combined list builder to inject active B2B sponsor campaigns precisely at every 7th slot of the stream list
  const renderFeedItems = () => {
    const items: React.ReactNode[] = [];
    let adIndex = 0;

    if (cityPosts.length === 0) {
      return (
        <div 
          id="empty-feed-placeholder"
          className="bg-white border border-gray-100 rounded-[24px] p-12 text-center shadow-sm"
        >
          <div className="w-16 h-16 rounded-full bg-sky-50 flex items-center justify-center mx-auto mb-4 border border-sky-100">
            <MessageSquare className="w-8 h-8 text-[#2563EB]" />
          </div>
          <h4 className="text-base font-bold text-gray-900">Quiet neighborhood</h4>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Be the first one to say hello! Create a post to greet your neighbors in {currentCityName}.
          </p>
        </div>
      );
    }

    cityPosts.forEach((post, index) => {
      const isPostLocal = post.city_id === currentCityId;
      
      // Render post card
      items.push(
        <div 
          key={`post-feed-card-${post.id}`}
          id={`post-card-${post.id}`}
          className={`bg-white border-y sm:border border-gray-100 rounded-none sm:rounded-[24px] -mx-4 sm:mx-0 p-3.5 sm:p-5 shadow-sm relative transition-all duration-300 hover:shadow-md flex flex-col gap-3 ${
            (post.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') ? 'cursor-pointer active:scale-[0.998] select-none' : ''
          }`}
          onPointerDown={() => {
            if (post.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') {
              startLongPress(post.id, () => {
                setEditingPost(post);
                setEditingPostText(post.content);
                setEditingPostImage(post.image_url);
                showToast("✏️ Long-press detected! Editing your post.");
              });
            }
          }}
          onPointerUp={() => endLongPress(post.id)}
          onPointerLeave={() => endLongPress(post.id)}
        >
          {/* Top User Header Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              {(() => {
                const postOwnerProfile = allProfiles?.find(p => p.userId === post.owner_id);
                const resolvedAvatarUrl = post.owner_id === user.userId ? user.avatar_url : (postOwnerProfile?.avatar_url || post.avatar_url);
                const resolvedAvatarColor = post.owner_id === user.userId ? user.avatarColor : (postOwnerProfile?.avatarColor || post.avatar_color || '#3B82F6');
                
                if (post.owner_id !== user.userId) {
                  return (
                    <button
                      onClick={() => onViewUserProfile ? onViewUserProfile(post.owner_id, post.username) : onStartDirectChat?.(post.owner_id, post.username)}
                      className="w-11 h-11 rounded-full flex items-center justify-center text-white font-extrabold text-sm shadow-sm hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer overflow-hidden"
                      style={{ backgroundColor: resolvedAvatarColor }}
                      title={`View ${post.username}'s profile card`}
                    >
                      {resolvedAvatarUrl ? (
                        <img src={resolvedAvatarUrl} alt={post.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-6 h-6 text-white" />
                      )}
                    </button>
                  );
                } else {
                  return (
                    <button
                      onClick={() => onViewUserProfile?.(user.userId, user.username)}
                      className="w-11 h-11 rounded-full flex items-center justify-center text-white font-extrabold text-sm shadow-sm hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer overflow-hidden"
                      style={{ backgroundColor: resolvedAvatarColor }}
                      title={`View my profile card`}
                    >
                      {resolvedAvatarUrl ? (
                        <img src={resolvedAvatarUrl} alt="Verified Resident" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-6 h-6 text-white" />
                      )}
                    </button>
                  );
                }
              })()}
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {post.owner_id !== user.userId ? (
                    <button
                      onClick={() => onViewUserProfile ? onViewUserProfile(post.owner_id, post.username) : onStartDirectChat?.(post.owner_id, post.username)}
                      className="font-extrabold text-sm text-gray-900 hover:text-[#00D9FF] hover:underline text-left cursor-pointer transition-colors"
                      title={`View ${post.username}'s profile card`}
                    >
                      {post.username}
                    </button>
                  ) : (
                    <button
                      onClick={() => onViewUserProfile?.(user.userId, user.username)}
                      className="font-extrabold text-sm text-gray-900 hover:text-[#00D9FF] hover:underline text-left cursor-pointer transition-colors"
                      title={`View my profile card`}
                    >
                      {post.username}
                    </button>
                  )}
                  {/* Status icon on the right side of the user name */}
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_6px_#22c55e] animate-pulse shrink-0" title="Active Resident" />
                </div>
                
                {/* MapPin / City name · Time label */}
                <span className="text-[11px] text-gray-400 font-medium flex items-center gap-0.5 mt-0.5">
                  📍 {post.city_name || currentCityName} · {post.created_at ? '4h ago' : 'Just now'}
                </span>
              </div>
            </div>

            {/* Dynamic Single-Badge Context Logic based on home city assignment */}
            <div className="flex items-center gap-1.5">
              {currentCityId === (user.home_city_id || user.city_id) ? (
                <span className="bg-[#DBEAFE] text-[#2563EB] px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wide uppercase flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-[#2563EB]" />
                  LOCAL
                </span>
              ) : (
                <span className="bg-[#F3E8FF] text-[#9333EA] px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wide uppercase flex items-center gap-0.5">
                  ✈️ VISITOR
                </span>
              )}

              {/* Fallback Tap-to-Edit Trigger */}
              {(post.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingPost(post);
                    setEditingPostText(post.content);
                    setEditingPostImage(post.image_url);
                  }}
                  className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-[10px] text-gray-500 hover:text-gray-950 flex items-center justify-center transition-all cursor-pointer"
                  title="Modify/Delete Post"
                >
                  ✏️
                </button>
              )}
            </div>
          </div>

          {/* Body Text */}
          <p className="text-xs sm:text-sm text-gray-800 font-semibold leading-relaxed whitespace-pre-line mt-1">
            {post.content}
          </p>

          {/* Edge-to-edge photo or video inside the card */}
          {post.image_url && (
            <div className="mx-[-1rem] sm:mx-[-1.25rem] border-t border-b border-gray-100 max-h-[350px] bg-gray-50 flex items-center justify-center overflow-hidden">
              {post.image_url.startsWith('data:video/') || post.image_url.includes('video') ? (
                <video 
                  src={post.image_url} 
                  controls 
                  className="w-full h-full object-cover max-h-[350px]" 
                />
              ) : (
                <img 
                  src={post.image_url} 
                  alt="Attached feed photo" 
                  className="w-full h-full object-cover max-h-[350px]" 
                  referrerPolicy="no-referrer"
                />
              )}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-2.5 border-t border-gray-100 mt-1">
            <div className="flex items-center gap-5">
              <button
                id={`like-btn-${post.id}`}
                onClick={() => onLikePost(post.id)}
                className="flex items-center gap-1.5 text-xs font-bold transition-colors p-1 group"
              >
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.85 }}
                  animate={{
                    scale: likedPostIds.includes(post.id) ? [1, 1.4, 1] : 1,
                  }}
                  transition={{
                    type: likedPostIds.includes(post.id) ? "keyframes" : "spring",
                    duration: likedPostIds.includes(post.id) ? 0.35 : 0.25,
                    ease: "easeOut",
                    stiffness: 400,
                    damping: 17
                  }}
                  className="flex items-center justify-center animate-once"
                >
                  <Heart 
                    className={`w-5 h-5 transition-all duration-300 ${
                      likedPostIds.includes(post.id) 
                        ? 'fill-[#FF2D78] text-[#FF2D78] stroke-[#FF2D78] drop-shadow-[0_0_8px_rgba(255,45,120,0.6)]' 
                        : 'text-gray-400 stroke-[#FF2D78] hover:text-[#FF2D78]'
                    }`}
                    strokeWidth={1.5}
                  />
                </motion.div>
                <span className={`transition-colors font-extrabold ${
                  likedPostIds.includes(post.id) ? 'text-[#FF2D78]' : 'text-gray-600'
                }`}>
                  {post.like_count}
                </span>
              </button>

              <button
                id={`comments-trigger-${post.id}`}
                onClick={() => setActivePostForComments(post)}
                className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-[#FF2D55] transition-colors p-1 group/comment"
              >
                <ChatIcon className="w-5 h-5 transition-transform group-hover/comment:scale-115" />
                <span className="text-gray-600 group-hover/comment:text-[#FF2D55] transition-colors">
                  {getPostCommentsCount(post.id) || 67}
                </span>
              </button>

              <button
                onClick={() => handleSharePost(post)}
                className="transition-all duration-300 hover:scale-115 active:scale-90 p-1 flex items-center justify-center"
                title="Share Post"
              >
                <ShoutIcon className="w-6.5 h-6.5" />
              </button>
            </div>

            <span className="bg-[#111632] text-[#FFD700] text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-0.5 shadow-sm">
              AD FREE ✨
            </span>
          </div>
        </div>
      );

      // Precisely at every 7th slot, insert an active B2B advertisement sponsor card from our live Firestore cache
      const cumulativeLength = items.length;
      if (cumulativeLength % 6 === 0 && ads.length > 0) {
        const ad = ads[adIndex % ads.length];
        adIndex++;
        items.push(
          <div 
            key={`ad-feed-card-${ad.id}`}
            className="bg-[#050508] border border-amber-500/30 rounded-none sm:rounded-[24px] -mx-4 sm:mx-0 p-5 shadow-2xl relative overflow-hidden flex flex-col gap-3"
          >
            {/* Ambient orange glow */}
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-black text-xs font-black shadow-md">
                  📢
                </div>
                <div>
                  <span className="font-extrabold text-xs text-white block">Sponsor Campaign</span>
                  <span className="text-[10px] text-gray-400 font-semibold">{ad.email}</span>
                </div>
              </div>

              {/* Glowing Sponsored tag */}
              <span className="bg-amber-500/10 border border-amber-500/40 text-amber-400 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Sponsored
              </span>
            </div>

            {/* Ad Caption */}
            <p className="text-xs sm:text-sm text-gray-200 font-semibold leading-relaxed">
              {ad.caption}
            </p>

            {/* Edge-to-edge ad image or video */}
            {ad.imageUrl && (
              <div className="mx-[-1.25rem] border-y border-gray-800/60 max-h-[280px] bg-black flex items-center justify-center overflow-hidden">
                {ad.imageUrl.includes('.mp4') ? (
                  <video 
                    src={ad.imageUrl} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover max-h-[280px]"
                  />
                ) : ad.websiteUrl ? (
                  <a 
                    href={ad.websiteUrl.startsWith('http') ? ad.websiteUrl : `https://${ad.websiteUrl}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="w-full h-full cursor-pointer hover:opacity-90 transition-opacity"
                    title={`Visit ${ad.websiteUrl}`}
                  >
                    <img 
                      src={ad.imageUrl} 
                      alt="Sponsor advertisement" 
                      className="w-full h-full object-cover max-h-[280px]" 
                      style={{ transform: `scale(${ad.imageScale || 1})` }}
                      referrerPolicy="no-referrer"
                    />
                  </a>
                ) : (
                  <img 
                    src={ad.imageUrl} 
                    alt="Sponsor advertisement" 
                    className="w-full h-full object-cover max-h-[280px]" 
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            )}

            {/* CTA action bar */}
            <div className="flex items-center justify-between pt-1 text-[11px] text-gray-400">
              <span className="font-bold flex items-center gap-1 text-gray-500">
                <Lock className="w-3.5 h-3.5 text-gray-500" /> Secure Ad Network
              </span>
              
              {ad.websiteUrl ? (
                <a 
                  href={ad.websiteUrl.startsWith('http') ? ad.websiteUrl : `https://${ad.websiteUrl}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black rounded-lg uppercase tracking-wider transition-colors inline-block"
                >
                  Visit Website
                </a>
              ) : (
                <button 
                  onClick={() => {
                    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(ad.caption)}`;
                    window.open(searchUrl, '_blank');
                  }}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black rounded-lg uppercase tracking-wider transition-colors"
                >
                  Learn More
                </button>
              )}
            </div>
          </div>
        );
      }
    });

    return items;
  };

  return (
    <div className="space-y-3.5 sm:space-y-5" id="feed-container">

      {/* Sleek Header with Create Post Button */}
      <div className="flex items-center justify-between border-b border-gray-800/60 pb-3" id="feed-header">
        <div className="flex items-center gap-3">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-gray-400">
            Local Feed
          </h2>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] text-white font-black rounded-full hover:scale-105 active:scale-95 transition-all text-[11px] uppercase tracking-wider cursor-pointer shadow-lg"
        >
          <Plus className="w-3.5 h-3.5 text-white" />
          <span>New Post</span>
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,video/*"
        className="hidden"
      />

      {/* 2. Feed List Container */}
      <div id="posts-feed-flow" className="relative min-h-[300px] space-y-2 sm:space-y-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCityId}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="space-y-3 sm:space-y-4"
          >
            {renderFeedItems()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 4. Elegant Create Post Overlay Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              id="create-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-black"
            />

            <motion.div
              id="create-post-overlay-modal"
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-lg bg-white border border-gray-100 rounded-[32px] overflow-hidden shadow-2xl flex flex-col z-10 p-6"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
                <div>
                  <h3 className="text-base font-black text-gray-900 uppercase tracking-wide">Publish Local Post</h3>
                  <p className="text-xs text-gray-400">Broadcasting to residents in {currentCityName}</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center text-sm font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmitPost} className="space-y-4">
                <textarea
                  id="post-textarea"
                  rows={4}
                  placeholder={`What's happening in ${currentCityName}? Share some local news, events, or general vibes...`}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-gray-900 text-xs sm:text-sm focus:outline-none focus:border-[#2563EB] placeholder:text-gray-400 resize-none transition-colors"
                  autoFocus
                />

                {/* Standard File Input for Image Upload */}
                <div className="space-y-1.5" id="post-file-upload-container">
                  <label htmlFor="standard-file-input" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Upload Image
                  </label>
                  <div className="relative flex items-center justify-between bg-gray-50 border border-gray-200 rounded-2xl p-3 hover:bg-gray-100/50 transition-colors">
                    <input
                      id="standard-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      title="Upload an image to your post"
                    />
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <ImageIcon className="w-4 h-4 text-[#00D9FF]" />
                      <span className="truncate max-w-[220px]">
                        {selectedImage 
                          ? (mainPostSelectedMediaType === 'video' ? 'Video attached successfully' : 'Image attached successfully') 
                          : 'Select an image file...'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-[11px] font-extrabold px-3 py-1.5 rounded-xl transition-all shadow-sm cursor-pointer pointer-events-none"
                    >
                      Browse
                    </button>
                  </div>
                </div>

                {/* Drag & Drop Upload Zone or Selected Preview */}
                <div id="upload-zone-wrapper">
                  {selectedImage ? (
                    <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 max-h-48">
                      {selectedImage.startsWith('data:video/') || selectedImage.includes('video') ? (
                        <video 
                          src={selectedImage} 
                          controls 
                          className="w-full h-full object-cover max-h-48" 
                        />
                      ) : (
                        <img 
                          src={selectedImage} 
                          alt="Post attachment" 
                          className="w-full h-full object-cover max-h-48" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-2.5 right-2.5 p-1.5 bg-black/70 text-white rounded-full hover:bg-red-500 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-[24px] p-5 flex flex-col items-center justify-center gap-3 transition-all duration-200 ${
                        isDragging 
                          ? 'border-[#2563EB] bg-[#2563EB]/5 scale-[0.99]' 
                          : 'border-gray-200 bg-gray-50 hover:bg-gray-100/30'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*,video/*"
                        className="hidden"
                      />
                      
                      <div className="text-center">
                        <span className="text-xs text-gray-800 font-extrabold block">
                          Attach Media to your Post
                        </span>
                        <span className="text-[10px] text-gray-400 font-semibold">
                          Share your experiences visually with residents
                        </span>
                      </div>

                      {/* Interactive Visual Buttons Grid */}
                      <div className="grid grid-cols-3 gap-3 w-full mt-1">
                        <button
                          type="button"
                          onClick={() => triggerMainPostFileInput('gallery')}
                          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-white border border-gray-100 hover:border-sky-300 hover:bg-sky-50/40 text-gray-700 transition-all hover:scale-[1.03] active:scale-95 shadow-sm group"
                        >
                          <ImageIcon className="w-5 h-5 text-sky-500 group-hover:animate-bounce" />
                          <span className="text-[10px] font-bold text-gray-700">Gallery</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => triggerMainPostFileInput('photo')}
                          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-white border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50/40 text-gray-700 transition-all hover:scale-[1.03] active:scale-95 shadow-sm group"
                        >
                          <Camera className="w-5 h-5 text-emerald-500 group-hover:scale-110 duration-200" />
                          <span className="text-[10px] font-bold text-gray-700">Take Photo</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => triggerMainPostFileInput('video')}
                          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-white border border-gray-100 hover:border-rose-300 hover:bg-rose-50/40 text-gray-700 transition-all hover:scale-[1.03] active:scale-95 shadow-sm group"
                        >
                          <Video className="w-5 h-5 text-rose-500 group-hover:rotate-12 duration-200" />
                          <span className="text-[10px] font-bold text-gray-700">Video</span>
                        </button>
                      </div>

                      <span className="text-[9px] text-gray-400 font-bold tracking-wider uppercase mt-1">
                        Drag & Drop files here directly
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer action row */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                    <span>Earn +10 local vibe points</span>
                  </div>
                  
                  <button
                    type="submit"
                    id="submit-post-btn"
                    disabled={!newPostContent.trim() && !selectedImage}
                    className={`px-6 py-2.5 rounded-full text-xs font-black transition-all ${
                      (newPostContent.trim() || selectedImage)
                        ? 'bg-black hover:bg-gray-800 text-white shadow-md active:scale-95 cursor-pointer'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                    }`}
                  >
                    Post to {currentCityName}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Reply / Comments Overlay Modal (Bottom Sheet Drawer matching mockup) */}
      <AnimatePresence>
        {activePostForComments && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            {/* Dark blur overlay letting the main post remain visible in the top background */}
            <motion.div
              id="comment-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setActivePostForComments(null);
                setReplyingToComment(null);
                setCommentSelectedImage(null);
              }}
              className="absolute inset-0 bg-black/80 backdrop-blur-[2px]"
            />

            {/* Bottom sheet comments container */}
            <motion.div
              id="comments-overlay-modal"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="relative w-full max-w-lg mx-auto bg-[#111632] rounded-t-[32px] border-t border-gray-800 shadow-2xl flex flex-col h-[75vh] md:h-[80vh] z-10 overflow-hidden"
            >
              {/* Header */}
              <div className="px-5 py-4 border-b border-gray-800/60 bg-[#111632] flex justify-between items-center shrink-0">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">Comments</h3>
                <button
                  id="close-comments-x"
                  onClick={() => {
                    setActivePostForComments(null);
                    setReplyingToComment(null);
                    setCommentSelectedImage(null);
                  }}
                  className="w-8 h-8 rounded-full bg-gray-800/40 hover:bg-gray-800 text-gray-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Comments scroll thread */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* 📌 ORIGINAL PARENT POST PREVIEW IN DRAWER */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 shadow-inner space-y-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-sm"
                      style={{ backgroundColor: activePostForComments.avatar_color || '#3B82F6' }}
                    >
                      {activePostForComments.avatar_url ? (
                        <img src={activePostForComments.avatar_url} alt={activePostForComments.username} className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-white">{activePostForComments.username}</span>
                        <span className="bg-cyan-500/10 text-cyan-400 text-[8px] font-black px-1.5 py-0.5 rounded border border-cyan-400/20 uppercase tracking-widest">
                          Original Post
                        </span>
                      </div>
                      <span className="text-[9px] text-gray-500 font-bold block tracking-wide font-mono mt-0.5">
                        in {activePostForComments.city_name}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-200 font-medium leading-relaxed font-sans text-left">
                    {activePostForComments.content}
                  </p>
                  {activePostForComments.image_url && (
                    <div className="rounded-xl overflow-hidden max-h-[160px] border border-white/5 bg-black/10">
                      <img src={activePostForComments.image_url} alt="Attached photo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  )}
                </div>

                <div className="h-px bg-gray-800/30 my-3" />

                {(() => {
                  const activeComments = comments.filter(c => c.post_id === activePostForComments.id);
                  const topLevelComments = activeComments.filter(c => c.reply_to_id === null);

                  if (topLevelComments.length === 0) {
                    return (
                      <div className="py-12 text-center flex flex-col items-center justify-center">
                        <MessageSquare className="w-8 h-8 text-gray-700 mb-2 stroke-[1.5]" />
                        <span className="text-gray-400 font-semibold text-xs sm:text-sm">
                          No comments yet. Be the first to respond!
                        </span>
                      </div>
                    );
                  }

                  // Function to gather direct/indirect replies for a top-level comment
                  const getRepliesForComment = (parentCommentId: string) => {
                    const direct = activeComments.filter(c => c.reply_to_id === parentCommentId);
                    const directIds = direct.map(d => d.id);
                    const indirect = activeComments.filter(c => c.reply_to_id !== null && directIds.includes(c.reply_to_id));
                    return [...direct, ...indirect].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                  };

                  return (
                    <div className="space-y-5">
                      {topLevelComments.map((comment) => {
                        const threadReplies = getRepliesForComment(comment.id);
                        const isExpanded = !!expandedComments[comment.id];

                        return (
                          <div key={comment.id} className="space-y-3 pb-3 border-b border-gray-800/30">
                            {/* Top level comment */}
                            <div 
                              className={`flex gap-3 p-1.5 rounded-2xl transition-all ${
                                (comment.owner_id === user.userId || user.email === 'kertisjohnson2::gmail.com') ? 'hover:bg-gray-800/10 cursor-pointer active:scale-[0.995]' : ''
                              }`}
                              onPointerDown={() => {
                                if (comment.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') {
                                  startLongPress(comment.id, () => {
                                    setEditingComment(comment);
                                    setEditingCommentText(comment.content);
                                    setEditingCommentImage(comment.image_url);
                                    showToast("✏️ Long-press detected! Editing your comment.");
                                  });
                                }
                              }}
                              onPointerUp={() => endLongPress(comment.id)}
                              onPointerLeave={() => endLongPress(comment.id)}
                            >
                              {(() => {
                                const commentOwnerProfile = allProfiles?.find(p => p.userId === comment.owner_id);
                                const resolvedCommentAvatarUrl = comment.owner_id === user.userId ? user.avatar_url : commentOwnerProfile?.avatar_url;
                                const resolvedCommentAvatarColor = comment.owner_id === user.userId ? user.avatarColor : (commentOwnerProfile?.avatarColor || '#3B82F6');
                                
                                if (comment.owner_id !== user.userId) {
                                  return (
                                    <button
                                      onClick={() => {
                                        setActivePostForComments(null);
                                        if (onViewUserProfile) {
                                          onViewUserProfile(comment.owner_id, comment.username);
                                        } else {
                                          onStartDirectChat?.(comment.owner_id, comment.username);
                                        }
                                      }}
                                      className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-sm hover:scale-105 active:scale-95 transition-transform cursor-pointer overflow-hidden"
                                      style={{ backgroundColor: resolvedCommentAvatarColor }}
                                      title={`View ${comment.username}'s profile card`}
                                    >
                                      {resolvedCommentAvatarUrl ? (
                                        <img src={resolvedCommentAvatarUrl} alt={comment.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                      ) : (
                                        <User className="w-5 h-5 text-white" />
                                      )}
                                    </button>
                                  );
                                } else {
                                  return (
                                    <button
                                      onClick={() => {
                                        setActivePostForComments(null);
                                        onViewUserProfile?.(user.userId, user.username);
                                      }}
                                      className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-sm hover:scale-105 active:scale-95 transition-transform cursor-pointer overflow-hidden"
                                      style={{ backgroundColor: resolvedCommentAvatarColor }}
                                      title={`View my profile card`}
                                    >
                                      {resolvedCommentAvatarUrl ? (
                                        <img src={resolvedCommentAvatarUrl} alt="Verified Resident" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                      ) : (
                                        <User className="w-5 h-5 text-white" />
                                      )}
                                    </button>
                                  );
                                }
                              })()}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {comment.owner_id !== user.userId ? (
                                    <button
                                      onClick={() => {
                                        setActivePostForComments(null);
                                        if (onViewUserProfile) {
                                          onViewUserProfile(comment.owner_id, comment.username);
                                        } else {
                                          onStartDirectChat?.(comment.owner_id, comment.username);
                                        }
                                      }}
                                      className="font-extrabold text-xs text-white hover:text-[#00D9FF] hover:underline text-left cursor-pointer transition-colors"
                                      title={`View ${comment.username}'s profile card`}
                                    >
                                      {comment.username}
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        setActivePostForComments(null);
                                        onViewUserProfile?.(user.userId, user.username);
                                      }}
                                      className="font-extrabold text-xs text-white hover:text-[#00D9FF] hover:underline text-left cursor-pointer transition-colors"
                                      title={`View my profile card`}
                                    >
                                      {comment.username}
                                    </button>
                                  )}
                                  {comment.owner_id === activePostForComments.owner_id && (
                                    <span className="bg-[#1E293B] text-[#00D9FF] px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider">OP</span>
                                  )}
                                  <span className="text-[10px] text-gray-500 font-medium">· 4h ago</span>

                                  {/* Fallback Direct Edit Trigger */}
                                  {(comment.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingComment(comment);
                                        setEditingCommentText(comment.content);
                                        setEditingCommentImage(comment.image_url);
                                      }}
                                      className="text-[9px] text-[#00D9FF] hover:underline font-extrabold ml-1.5 transition-all cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm text-gray-200 font-medium mt-1 leading-relaxed break-words whitespace-pre-line">
                                  {comment.content}
                                </p>

                                {comment.image_url && (
                                  <div className="mt-2 rounded-xl overflow-hidden max-w-xs border border-gray-800 bg-[#1A1F3C]/50">
                                    {comment.image_url.startsWith('data:video/') || comment.image_url.includes('video') ? (
                                      <video 
                                        src={comment.image_url} 
                                        controls 
                                        className="w-full max-h-40 object-cover" 
                                      />
                                    ) : (
                                      <img 
                                        src={comment.image_url} 
                                        alt="Comment attachment" 
                                        className="w-full max-h-40 object-cover" 
                                        referrerPolicy="no-referrer"
                                      />
                                    )}
                                  </div>
                                )}

                                <div className="flex items-center gap-4 mt-1.5">
                                  <button 
                                    onClick={() => {
                                      setReplyingToComment(comment);
                                      document.getElementById('comment-input-field')?.focus();
                                    }}
                                    className="text-[10px] text-gray-400 hover:text-white font-bold tracking-wide transition-colors"
                                  >
                                    Reply
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Compress/Expand toggle button */}
                            {threadReplies.length > 0 && (
                              <div className="pl-11">
                                <button
                                  onClick={() => {
                                    setExpandedComments(prev => ({
                                      ...prev,
                                      [comment.id]: !prev[comment.id]
                                    }));
                                  }}
                                  className="text-[10px] text-[#00D9FF] hover:text-[#00D9FF]/80 font-extrabold tracking-wide flex items-center gap-1.5 transition-colors"
                                >
                                  <span className="w-5 h-[1px] bg-gray-800" />
                                  {isExpanded ? (
                                    <>
                                      <ChevronUp className="w-3 h-3 shrink-0" />
                                      Hide {threadReplies.length === 1 ? 'reply' : 'replies'}
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown className="w-3 h-3 shrink-0" />
                                      Show {threadReplies.length} {threadReplies.length === 1 ? 'reply' : 'replies'}
                                    </>
                                  )}
                                </button>
                              </div>
                            )}

                            {/* Replies container inside thread */}
                            {threadReplies.length > 0 && isExpanded && (
                              <div className="pl-10 space-y-4 border-l border-gray-800/80 mt-2">
                                {threadReplies.map((reply) => (
                                  <div 
                                    key={reply.id} 
                                    className={`flex gap-3 pt-2 relative p-1 rounded-xl transition-all ${
                                      (reply.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') ? 'hover:bg-gray-800/10 cursor-pointer active:scale-[0.995]' : ''
                                    }`}
                                    onPointerDown={() => {
                                      if (reply.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') {
                                        startLongPress(reply.id, () => {
                                          setEditingComment(reply);
                                          setEditingCommentText(reply.content);
                                          setEditingCommentImage(reply.image_url);
                                          showToast("✏️ Long-press detected! Editing your reply.");
                                        });
                                      }
                                    }}
                                    onPointerUp={() => endLongPress(reply.id)}
                                    onPointerLeave={() => endLongPress(reply.id)}
                                  >
                                    <div className="absolute top-0 bottom-0 left-[-10px] w-[10px] border-l border-b border-gray-800/80 rounded-bl-lg pointer-events-none" />
                                    
                                    {(() => {
                                      const replyOwnerProfile = allProfiles?.find(p => p.userId === reply.owner_id);
                                      const resolvedReplyAvatarUrl = reply.owner_id === user.userId ? user.avatar_url : replyOwnerProfile?.avatar_url;
                                      const resolvedReplyAvatarColor = reply.owner_id === user.userId ? user.avatarColor : (replyOwnerProfile?.avatarColor || '#475569');
                                      
                                      if (reply.owner_id !== user.userId) {
                                        return (
                                          <button
                                            onClick={() => {
                                              setActivePostForComments(null);
                                              if (onViewUserProfile) {
                                                onViewUserProfile(reply.owner_id, reply.username);
                                              } else {
                                                onStartDirectChat?.(reply.owner_id, reply.username);
                                              }
                                            }}
                                            className="w-7 h-7 rounded-full flex items-center justify-center text-white font-extrabold text-[9px] shrink-0 shadow-sm z-10 hover:scale-105 active:scale-95 transition-transform cursor-pointer overflow-hidden"
                                            style={{ backgroundColor: resolvedReplyAvatarColor }}
                                            title={`View ${reply.username}'s profile card`}
                                          >
                                            {resolvedReplyAvatarUrl ? (
                                              <img src={resolvedReplyAvatarUrl} alt={reply.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                            ) : (
                                              <User className="w-4 h-4 text-white" />
                                            )}
                                          </button>
                                        );
                                      } else {
                                        return (
                                          <button
                                            onClick={() => {
                                              setActivePostForComments(null);
                                              onViewUserProfile?.(user.userId, user.username);
                                            }}
                                            className="w-7 h-7 rounded-full flex items-center justify-center text-white font-extrabold text-[9px] shrink-0 shadow-sm z-10 hover:scale-105 active:scale-95 transition-transform cursor-pointer overflow-hidden"
                                            style={{ backgroundColor: resolvedReplyAvatarColor }}
                                            title={`View my profile card`}
                                          >
                                            {resolvedReplyAvatarUrl ? (
                                              <img src={resolvedReplyAvatarUrl} alt="Verified Resident" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                            ) : (
                                              <User className="w-4 h-4 text-white" />
                                            )}
                                          </button>
                                        );
                                      }
                                    })()}
                                    
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        {reply.owner_id !== user.userId ? (
                                          <button
                                            onClick={() => {
                                              setActivePostForComments(null);
                                              if (onViewUserProfile) {
                                                onViewUserProfile(reply.owner_id, reply.username);
                                              } else {
                                                onStartDirectChat?.(reply.owner_id, reply.username);
                                              }
                                            }}
                                            className="font-extrabold text-xs text-white hover:text-[#00D9FF] hover:underline text-left cursor-pointer transition-colors"
                                            title={`View ${reply.username}'s profile card`}
                                          >
                                            {reply.username}
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => {
                                              setActivePostForComments(null);
                                              onViewUserProfile?.(user.userId, user.username);
                                            }}
                                            className="font-extrabold text-xs text-white hover:text-[#00D9FF] hover:underline text-left cursor-pointer transition-colors"
                                            title={`View my profile card`}
                                          >
                                            {reply.username}
                                          </button>
                                        )}
                                        {reply.owner_id === activePostForComments.owner_id && (
                                          <span className="bg-[#1E293B] text-[#00D9FF] px-1 py-0.5 rounded text-[7px] font-black uppercase tracking-wider">OP</span>
                                        )}
                                        <span className="text-[10px] text-gray-500 font-medium">· Just now</span>

                                        {/* Fallback Direct Edit Trigger */}
                                        {(reply.owner_id === user.userId || user.email === 'kertisjohnson2@gmail.com') && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setEditingComment(reply);
                                              setEditingCommentText(reply.content);
                                              setEditingCommentImage(reply.image_url);
                                            }}
                                            className="text-[9px] text-[#00D9FF] hover:underline font-extrabold ml-1.5 transition-all cursor-pointer"
                                          >
                                            Edit
                                          </button>
                                        )}
                                      </div>
                                      <p className="text-xs sm:text-sm text-gray-200 font-medium mt-1 leading-relaxed break-words whitespace-pre-line">
                                        <span className="text-[#00D9FF] mr-1 font-bold">
                                          @{comments.find(c => c.id === reply.reply_to_id)?.username || comment.username}
                                        </span>
                                        {reply.content}
                                      </p>

                                      {reply.image_url && (
                                        <div className="mt-2 rounded-xl overflow-hidden max-w-xs border border-gray-800 bg-[#1A1F3C]/50">
                                          {reply.image_url.startsWith('data:video/') || reply.image_url.includes('video') ? (
                                            <video 
                                              src={reply.image_url} 
                                              controls 
                                              className="w-full max-h-32 object-cover" 
                                            />
                                          ) : (
                                            <img 
                                              src={reply.image_url} 
                                              alt="Reply attachment" 
                                              className="w-full max-h-32 object-cover" 
                                              referrerPolicy="no-referrer"
                                            />
                                          )}
                                        </div>
                                      )}

                                      <div className="flex items-center gap-4 mt-1">
                                        <button 
                                          onClick={() => {
                                            setReplyingToComment(reply);
                                            document.getElementById('comment-input-field')?.focus();
                                          }}
                                          className="text-[9px] text-gray-400 hover:text-white font-bold tracking-wide transition-colors"
                                        >
                                          Reply
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Input Area Footer matching mockup styling */}
              <div className="shrink-0">
                {/* Hidden File input */}
                <input
                  type="file"
                  ref={commentFileInputRef}
                  onChange={handleCommentFileChange}
                  accept="image/*,video/*"
                  className="hidden"
                />

                {/* Replying feedback bar */}
                {replyingToComment && (
                  <div className="px-4 py-2 bg-[#171D3E] border-t border-b border-gray-800 flex justify-between items-center text-[11px] shrink-0">
                    <span className="text-gray-300 font-semibold">
                      Replying to <span className="text-[#00D9FF]">@{replyingToComment.username}</span>
                    </span>
                    <button 
                      onClick={() => setReplyingToComment(null)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Image/video preview attached bar */}
                {commentSelectedImage && (
                  <div className="px-4 py-3 bg-[#1A1F3C]/40 border-t border-gray-800 flex items-center justify-between shrink-0">
                    <div className="relative rounded-lg overflow-hidden border border-gray-700 w-14 h-14 bg-black/50">
                      {commentSelectedMediaType === 'video' ? (
                        <video 
                          src={commentSelectedImage} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <img 
                          src={commentSelectedImage} 
                          alt="Attached reply thumbnail" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCommentSelectedImage(null);
                          setCommentSelectedMediaType(null);
                        }}
                        className="absolute top-0.5 right-0.5 p-1 bg-black/80 text-white rounded-full hover:bg-red-500 transition-colors"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <span className="text-[10px] text-gray-400 font-black tracking-wide mr-auto ml-3">
                      {commentSelectedMediaType === 'video' ? 'VIDEO READY TO POST 🎥' : 'IMAGE READY TO POST 📸'}
                    </span>
                  </div>
                )}

                {/* Main Interactive Controls Row */}
                <div className="p-4 bg-[#111632] border-t border-gray-800/80 relative">
                  {/* Attachment Popover Options Menu */}
                  <AnimatePresence>
                    {showAttachmentMenu && (
                      <>
                        <div 
                          className="fixed inset-0 z-40" 
                          onClick={() => setShowAttachmentMenu(false)}
                        />
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute bottom-16 left-4 z-50 bg-[#171D3E] border border-gray-800 rounded-2xl p-2 shadow-2xl flex flex-col gap-1 w-48"
                        >
                          <div className="px-2.5 py-1.5 border-b border-gray-800/50 mb-1">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Attach Media</span>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => triggerCommentFileInput('gallery')}
                            className="flex items-center gap-2.5 w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#25234A] text-xs font-semibold text-gray-200 transition-colors"
                          >
                            <ImageIcon className="w-4 h-4 text-[#00D9FF]" />
                            <span>Gallery (Phone Gallery)</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => triggerCommentFileInput('photo')}
                            className="flex items-center gap-2.5 w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#25234A] text-xs font-semibold text-gray-200 transition-colors"
                          >
                            <Camera className="w-4 h-4 text-[#10B981]" />
                            <span>Photo (Take Photo)</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => triggerCommentFileInput('video')}
                            className="flex items-center gap-2.5 w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#25234A] text-xs font-semibold text-gray-200 transition-colors"
                          >
                            <Video className="w-4 h-4 text-[#FF2D78]" />
                            <span>Video (Upload Video)</span>
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleSubmitComment} className="flex items-center gap-3 relative z-10">
                    {/* Far Left: Custom violet image picker circular trigger */}
                    <button
                      type="button"
                      onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                      className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 shadow-md ${
                        showAttachmentMenu 
                          ? 'bg-[#25234A] border-[#00D9FF] text-[#00D9FF]' 
                          : 'bg-[#1F1E3A] border-gray-800/40 text-[#8F81E6] hover:bg-[#25234A]'
                      }`}
                      title="Attach media"
                    >
                      <ImageIcon className="w-5 h-5" />
                    </button>

                    {/* Center: capsule input field */}
                    <div className="flex-1">
                      <input
                        type="text"
                        id="comment-input-field"
                        placeholder={replyingToComment ? `Reply to @${replyingToComment.username}...` : "Add a comment..."}
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        className="w-full bg-[#1A1F3C] border border-gray-800 text-white placeholder-gray-500 rounded-full py-3.5 px-5 text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#00D9FF] shadow-inner transition-colors"
                        autoComplete="off"
                      />
                    </div>

                    {/* Far Right: send button inside blue circle */}
                    <button
                      type="submit"
                      id="submit-comment-btn"
                      disabled={!newCommentText.trim() && !commentSelectedImage}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        (newCommentText.trim() || commentSelectedImage)
                          ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] hover:scale-105 active:scale-95 cursor-pointer shadow-lg'
                          : 'bg-[#1E293B] text-gray-500 cursor-not-allowed border border-gray-800'
                      }`}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Error Alert Banner */}
      <AnimatePresence>
        {mediaErrorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.95 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#FF2D78] text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-white/20 max-w-sm w-[90%]"
          >
            <AlertCircle className="w-5 h-5 shrink-0 animate-bounce" />
            <span>{mediaErrorMessage}</span>
            <button 
              type="button"
              onClick={() => setMediaErrorMessage(null)} 
              className="ml-auto hover:opacity-80 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Real-Time Webcam/Camera Capture Modal */}
      <AnimatePresence>
        {showCameraModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black"
              onClick={() => setShowCameraModal(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-[#111632] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl flex flex-col z-10 p-6 text-white"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-3 border-b border-gray-800 mb-4">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#00D9FF] flex items-center gap-1.5">
                    <Camera className="w-4 h-4 animate-pulse" />
                    <span>Live Camera Capture</span>
                  </h3>
                  <p className="text-[10px] text-gray-400">Snap a quick photo for your community</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCameraModal(false)}
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-white flex items-center justify-center text-sm font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Camera Viewfinder Box */}
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-gray-800 flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0F1123]/90 text-gray-400 p-4 text-center">
                    <div className="w-10 h-10 rounded-full border border-gray-700 border-t-[#00D9FF] animate-spin mb-1" />
                    <span className="text-xs font-semibold">Initializing camera stream...</span>
                    <span className="text-[10px] text-gray-500 max-w-xs">Please allow camera permissions in your browser if prompted.</span>
                  </div>
                )}
              </div>

              {/* Buttons Panel */}
              <div className="flex items-center justify-between mt-6 pt-3 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowCameraModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-bold transition-colors text-gray-300"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={capturePhoto}
                  disabled={!cameraActive}
                  className={`px-6 py-2.5 rounded-full text-xs font-black tracking-wide uppercase flex items-center gap-1.5 shadow-lg active:scale-95 transition-all ${
                    cameraActive
                      ? 'bg-[#00D9FF] text-black hover:bg-[#00C0E0] cursor-pointer'
                      : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>Snap Photo</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Edit Post Overlay Dialog */}
      <AnimatePresence>
        {editingPost && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" id="edit-post-modal-root">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingPost(null)}
              className="absolute inset-0 bg-black"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-white border border-gray-100 rounded-[32px] overflow-hidden shadow-2xl flex flex-col z-10 p-6 text-gray-900"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
                <div>
                  <h3 className="text-base font-black text-gray-900 uppercase tracking-wide">Edit Your Post</h3>
                  <p className="text-xs text-gray-400">Modify content or delete this post entirely</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center text-sm font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase font-bold">Post Message Content</label>
                  <textarea
                    rows={4}
                    value={editingPostText}
                    onChange={(e) => setEditingPostText(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:border-[#00D9FF] text-xs text-gray-950 p-3.5 rounded-2xl focus:outline-none resize-none"
                    placeholder="What's on your mind?"
                  />
                </div>

                {editingPostImage && (
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase font-bold">Post Image Attachment</label>
                    <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 max-h-48 flex items-center justify-center">
                      <img
                        src={editingPostImage}
                        alt="Post attach preview"
                        className="max-h-48 object-cover w-full"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingPostImage(null)}
                        className="absolute top-2 right-2 px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors shadow-lg"
                      >
                        Remove Pic
                      </button>
                    </div>
                  </div>
                )}

                {/* Bottom Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-gray-100 justify-between">
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm("Are you absolutely sure you want to delete this post? This cannot be undone.")) {
                        await deletePostFromDb(editingPost.id);
                        showToast("🗑️ Post deleted successfully.");
                        setEditingPost(null);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-black uppercase tracking-wide transition-colors"
                  >
                    Delete Post Entirely
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPost(null)}
                      className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updatePostInDb(editingPost.id, editingPostText, editingPostImage);
                        showToast("✏️ Post updated successfully!");
                        setEditingPost(null);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:opacity-95 text-white text-xs font-black uppercase tracking-wider transition-all"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Edit Comment Overlay Dialog */}
      <AnimatePresence>
        {editingComment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" id="edit-comment-modal-root">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingComment(null)}
              className="absolute inset-0 bg-black"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0F1123] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl flex flex-col z-10 p-6 text-white"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-gray-800 mb-4">
                <div>
                  <h3 className="text-base font-black text-[#00D9FF] uppercase tracking-wide">Edit Your Comment</h3>
                  <p className="text-xs text-gray-400">Modify content or delete this comment</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingComment(null)}
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-750 text-white flex items-center justify-center text-sm font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Comment Text</label>
                  <textarea
                    rows={3}
                    value={editingCommentText}
                    onChange={(e) => setEditingCommentText(e.target.value)}
                    className="w-full bg-black border border-gray-800 focus:border-[#00D9FF] text-xs text-white p-3.5 rounded-2xl focus:outline-none resize-none"
                    placeholder="Write a comment..."
                  />
                </div>

                {editingCommentImage && (
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Comment Attachment</label>
                    <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-black max-h-40 flex items-center justify-center">
                      <img
                        src={editingCommentImage}
                        alt="Comment attach preview"
                        className="max-h-40 object-cover w-full"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingCommentImage(null)}
                        className="absolute top-2 right-2 px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors shadow-lg"
                      >
                        Remove Pic
                      </button>
                    </div>
                  </div>
                )}

                {/* Bottom Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-gray-800 justify-between">
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm("Are you sure you want to delete this comment?")) {
                        await deleteCommentFromDb(editingComment.id, editingComment.post_id);
                        showToast("🗑️ Comment deleted successfully.");
                        setEditingComment(null);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/80 text-red-400 text-xs font-black uppercase tracking-wide transition-colors border border-red-900/30"
                  >
                    Delete Comment
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingComment(null)}
                      className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-750 text-gray-300 text-xs font-bold transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateCommentInDb(editingComment.id, editingCommentText, editingCommentImage);
                        showToast("✏️ Comment updated successfully!");
                        setEditingComment(null);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#00D9FF] hover:bg-[#00C0E0] text-black text-xs font-black uppercase tracking-wider transition-all"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

