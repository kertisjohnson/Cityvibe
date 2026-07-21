import React, { useState, useEffect } from 'react';
import { UserProfile, Post, Comment, GamificationState, Notification, Message } from './types';
import { INITIAL_POSTS, STATES_AND_CITIES } from './data/staticData';
import Auth from './components/Auth';
import CitySelector from './components/CitySelector';
import OnlineUsers from './components/OnlineUsers';
import Feed from './components/Feed';
import Discover from './components/Discover';
import Notifications from './components/Notifications';
import Profile from './components/Profile';
import Paywall from './components/Paywall';
import Messages from './components/Messages';
import Confessions from './components/Confessions';
import Arcade from './components/Arcade';
import Shop from './components/Shop';
import Marketplace from './components/Marketplace';
import AdvertisingPortal from './components/AdvertisingPortal';
import Status from './components/Status';
import AdminCockpit from './components/AdminCockpit';
import LiveStream from './components/LiveStream';
import UserProfileModal from './components/UserProfileModal';
import UnreadMessagesModal from './components/UnreadMessagesModal';
import BudgetTracker from './components/BudgetTracker';
import ChatIcon from './components/ChatIcon';
import { 
  saveUserProfile, 
  getUserProfile, 
  syncPosts, 
  syncComments, 
  addPostToDb, 
  addCommentToDb, 
  likePostInDb, 
  unlikePostInDb,
  reportPostInDb,
  syncNotifications,
  addNotificationToDb,
  syncAllMessages,
  sendMessageToDb,
  syncAllProfiles,
  seedLawtonData
} from './lib/firebase';
import { 
  Home,
  Compass,
  Bell, 
  User, 
  Crown, 
  MapPin, 
  Globe, 
  Info,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  MessageSquare,
  Gamepad,
  ShoppingBag,
  Megaphone,
  Lock,
  HelpCircle,
  Terminal,
  RefreshCw,
  Mail,
  Trophy,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // 1. Core Profile & Location States
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('cityvibe_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<'feed' | 'messages' | 'confessions' | 'discover' | 'status' | 'arcade' | 'marketplace' | 'shop' | 'ads' | 'notifications' | 'profile' | 'premium' | 'admin' | 'livestream' | 'budget'>('feed');
  const [notificationTargetPostId, setNotificationTargetPostId] = useState<string | undefined>(undefined);
  const [adRatesOverride, setAdRatesOverride] = useState(false);
  const [arcadeLink, setArcadeLink] = useState(() => {
    return localStorage.getItem('cityvibe_arcade_link') || '';
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [readMessageIds, setReadMessageIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cityvibe_read_msg_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  const [customChatPartners, setCustomChatPartners] = useState<Record<string, { username: string, avatarColor?: string }>>({});
  const [showCityModal, setShowCityModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(() => {
    return localStorage.getItem('cityvibe_accepted_terms_v1') === 'true';
  });
  const [profileModalState, setProfileModalState] = useState<{
    isOpen: boolean;
    userId: string;
    username: string;
  }>({
    isOpen: false,
    userId: '',
    username: ''
  });
  const [showUnreadModal, setShowUnreadModal] = useState(false);

  // 2. Feed, Discussion & Interaction States
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [comments, setComments] = useState<Comment[]>([
    {
      id: "comment-la-1-1",
      post_id: "post-la-1",
      city_id: "ca-la",
      content: "Agree! The sunset was legendary tonight. Best view is definitely from the bluffs near Palisades.",
      image_url: null,
      reply_to_id: null,
      like_count: 5,
      owner_id: "random-usr-9",
      username: "SunsetDreamer",
      created_at: new Date(Date.now() - 3000000).toISOString()
    },
    {
      id: "comment-la-2-1",
      post_id: "post-la-2",
      city_id: "ca-la",
      content: "Thanks for the heads-up, saved me at least 45 minutes of idling! 🚗💨",
      image_url: null,
      reply_to_id: null,
      like_count: 2,
      owner_id: "random-usr-1",
      username: "DailyLACommute",
      created_at: new Date(Date.now() - 6000000).toISOString()
    },
    {
      id: "comment-sf-1-1",
      post_id: "post-sf-1",
      city_id: "ca-sf",
      content: "Indeed, can't even see the towers from Marina Green right now! Classic SF summer.",
      image_url: null,
      reply_to_id: null,
      like_count: 4,
      owner_id: "random-usr-4",
      username: "MarinHiker",
      created_at: new Date(Date.now() - 1000000).toISOString()
    }
  ]);

  // 3. Gamification State
  const [gamification, setGamification] = useState<GamificationState>(() => {
    try {
      const stored = localStorage.getItem('cityvibe_gamification');
      return stored ? JSON.parse(stored) : {
        total_points: 120,
        login_streak: 2,
        daily_reward_claimed: false,
        last_reward_date: null,
        last_login_date: null
      };
    } catch {
      return {
        total_points: 120,
        login_streak: 2,
        daily_reward_claimed: false,
        last_reward_date: null,
        last_login_date: null
      };
    }
  });

  const [isPremium, setIsPremium] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cityvibe_isPremium') === 'true';
    } catch {
      return false;
    }
  });

  // Keep localStorage in sync with key state updates
  useEffect(() => {
    if (user) {
      if (!user.home_city_id || !user.home_city_name) {
        const enriched = {
          ...user,
          home_city_id: user.home_city_id || user.city_id,
          home_city_name: user.home_city_name || user.city_name
        };
        localStorage.setItem('cityvibe_user', JSON.stringify(enriched));
      } else {
        localStorage.setItem('cityvibe_user', JSON.stringify(user));
      }
    } else {
      localStorage.removeItem('cityvibe_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('cityvibe_gamification', JSON.stringify(gamification));
  }, [gamification]);

  useEffect(() => {
    localStorage.setItem('cityvibe_isPremium', isPremium ? 'true' : 'false');
  }, [isPremium]);

  const [likedPostIds, setLikedPostIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('likedPostIds') || '[]');
    } catch {
      return [];
    }
  });

  // 4. Notifications state
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "notif-like-1",
      type: "like",
      text: "Victoria Queen liked your post",
      time: "2m ago",
      icon: "Heart",
      color: "#FF2D78",
      postId: "post-la-1"
    },
    {
      id: "notif-comment-1",
      type: "comment",
      text: 'Clara Pulsipher commented: "Totally agree! 🔥"',
      time: "15m ago",
      icon: "MessageSquare",
      color: "#00D9FF",
      postId: "post-sf-1"
    },
    {
      id: "notif-streak-1",
      type: "streak",
      text: "🔥 Day 5 streak! Keep it going for bonus points!",
      time: "1h ago",
      icon: "Flame",
      color: "#FFD700"
    },
    {
      id: "notif-badge-1",
      type: "badge",
      text: "🏅 You earned the Storyteller badge!",
      time: "3h ago",
      icon: "Award",
      color: "#A855F7"
    },
    {
      id: "notif-like-2",
      type: "like",
      text: "Lionel Vance and 12 others liked your post",
      time: "5h ago",
      icon: "Heart",
      color: "#FF2D78",
      postId: "post-nyc-1"
    },
    {
      id: "notif-challenge-1",
      type: "challenge",
      text: "🏆 Weekly Challenge: Post 3 times this week",
      time: "1d ago",
      icon: "Trophy",
      color: "#10B981"
    }
  ]);

  // Real-time synchronization with Firestore for global content (posts, comments, and messages)
  useEffect(() => {
    // Seed Lawton Oklahoma data if not present
    seedLawtonData();

    const unsubscribePosts = syncPosts((loadedPosts) => {
      setPosts(loadedPosts);
    });
    const unsubscribeComments = syncComments((loadedComments) => {
      setComments(loadedComments);
    });
    const unsubscribeMessages = syncAllMessages((loadedMessages) => {
      setMessages(loadedMessages);
    });
    const unsubscribeProfiles = syncAllProfiles((loadedProfiles) => {
      setAllProfiles(loadedProfiles);
    });
    return () => {
      unsubscribePosts();
      unsubscribeComments();
      unsubscribeMessages();
      unsubscribeProfiles();
    };
  }, []);

  // Real-time synchronization with Firestore for user-specific content (notifications)
  useEffect(() => {
    if (!user?.userId) return;

    // Daily allowance logic
    const today = new Date().toISOString().split('T')[0];
    if (user.lastClaimDate !== today) {
      const updatedUser = { 
        ...user, 
        virtualCash: (user.virtualCash || 0) + 100, 
        lastClaimDate: today 
      };
      setUser(updatedUser);
      localStorage.setItem('cityvibe_user', JSON.stringify(updatedUser));
      saveUserProfile(updatedUser);
      console.log("Daily allowance credited");
    }

    const unsubscribeNotifs = syncNotifications(user.userId, (loadedNotifs) => {
      if (loadedNotifs.length > 0) {
        setNotifications(loadedNotifs);
      }
    });
    return () => {
      unsubscribeNotifs();
    };
  }, [user?.userId]);

  // Mark received messages as read when user actively views their conversation
  useEffect(() => {
    if (activeTab === 'messages' && activeChatUserId && messages.length > 0 && user?.userId) {
      const receivedMsgIds = messages
        .filter(m => m.receiver_id === user.userId && m.sender_id === activeChatUserId)
        .map(m => m.id);
      
      const newReadIds = receivedMsgIds.filter(id => !readMessageIds.includes(id));
      if (newReadIds.length > 0) {
        setReadMessageIds(prev => {
          const updated = [...prev, ...newReadIds];
          localStorage.setItem('cityvibe_read_msg_ids', JSON.stringify(updated));
          return updated;
        });
      }
    }
  }, [activeTab, activeChatUserId, messages, user?.userId, readMessageIds]);

  // Toast helper
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // 5. Action Handlers
  const handleCityChange = async (state: string, cityName: string, cityId: string) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      state,
      city_name: cityName,
      city_id: cityId
    };
    setUser(updatedUser);
    showToast(`📍 Switched local feed to ${cityName}!`);

    const newNotif: Notification = {
      id: `notif-switch-${Date.now()}`,
      type: "challenge",
      text: `You entered the ${cityName} community space. Browse local posts or say hello!`,
      time: "Just now",
      icon: "Globe",
      color: "#A855F7"
    };

    await saveUserProfile(updatedUser, gamification);
    await addNotificationToDb(user.userId, newNotif);
  };

  const handleAddPost = async (content: string, imageUrl: string | null) => {
    if (!user) return;
    
    const newPost: Post = {
      id: `post-${Date.now()}`,
      content,
      image_url: imageUrl,
      city_id: user.city_id,
      city_name: user.city_name,
      owner_id: user.userId,
      username: user.username,
      avatar_color: user.avatarColor,
      avatar_url: user.avatar_url,
      like_count: 0,
      comment_count: 0,
      is_reported: false,
      created_at: new Date().toISOString()
    };

    // Save post to Firestore (real-time sync will auto-propagate to state!)
    await addPostToDb(newPost);
    
    // Award points
    const ptsEarned = 10;
    const updatedGamification = {
      ...gamification,
      total_points: gamification.total_points + ptsEarned
    };
    setGamification(updatedGamification);
    await saveUserProfile(user, updatedGamification);

    showToast(`📝 Published post! Earned +${ptsEarned} vibe points!`);

    const newNotif: Notification = {
      id: `notif-post-${Date.now()}`,
      type: "like",
      text: `You successfully posted to the ${user.city_name} bulletin board! (+10 pts)`,
      time: "Just now",
      icon: "Send",
      color: "#00D9FF"
    };
    await addNotificationToDb(user.userId, newNotif);

    // Simulate real-time community engagement from local city residents after a few seconds
    setTimeout(async () => {
      const simulatedResidents: { [key: string]: { name: string; avatarColor: string; comment: string }[] } = {
        "ca-sf": [
          { name: "Sarah Higgins", avatarColor: "#A855F7", comment: "Wow, I love seeing this! The city vibes today are so pristine. 🌉✨" },
          { name: "Thomas Baker", avatarColor: "#FFD700", comment: "Agreed! This is why SF is the best place to live. Have you gotten any sourdough today?" }
        ],
        "ny-nyc": [
          { name: "Kertis Johnson", avatarColor: "#00FF88", comment: "This is classic NYC right here! Love the energy of this post. 🎷🗽" },
          { name: "Lisa Vance", avatarColor: "#FF2D78", comment: "Preach! NYC has been buzzing lately. Let's hang out at the pier sometime." }
        ],
        "wa-sea": [
          { name: "Rebecca Reynolds", avatarColor: "#00D9FF", comment: "Absolutely wonderful! The Pacific Northwest spirit is so alive. 🌲🌧️" }
        ],
        "tx-aus": [
          { name: "Elena Taylor", avatarColor: "#FFD700", comment: "Oh man, keeping it weird and super positive! Loved reading this. 🎸🌮" }
        ],
        "fl-mia": [
          { name: "Carlos Soler", avatarColor: "#FF2D78", comment: "Miami heat in full swing! Beautiful post, sending sunny vibes! ☀️🏝️" }
        ]
      };

      const residents = simulatedResidents[user.city_id] || [
        { name: "Victoria Queen", avatarColor: "#EC4899", comment: "OMG, this is so cool! Love seeing active neighborhood updates. 💖" },
        { name: "Clara Pulsipher", avatarColor: "#8B5CF6", comment: "Super positive vibe! Thanks for sharing this with the community. 🌆" }
      ];

      // Pick a random resident
      const resident = residents[Math.floor(Math.random() * residents.length)];
      
      // 1. Simulate a comment from the neighbor
      const simComment: Comment = {
        id: `comment-sim-${Date.now()}`,
        post_id: newPost.id,
        city_id: user.city_id,
        content: resident.comment,
        image_url: null,
        reply_to_id: null,
        like_count: 1,
        owner_id: `user-sim-${resident.name.toLowerCase()}`,
        username: resident.name,
        created_at: new Date().toISOString()
      };
      await addCommentToDb(simComment);

      // 2. Simulate a like on the post
      await likePostInDb(newPost.id);
      
      // 3. Trigger a notification
      const simNotif: Notification = {
        id: `notif-sim-${Date.now()}`,
        type: "comment",
        text: `@${resident.name} liked and commented on your post!`,
        time: "Just now",
        icon: "MessageSquare",
        color: "#00D9FF",
        postId: newPost.id
      };
      await addNotificationToDb(user.userId, simNotif);
      
      showToast(`🔔 @${resident.name} liked and commented on your post!`);
    }, 4500);
  };

  const handleAddComment = async (postId: string, content: string, replyToId: string | null = null, imageUrl: string | null = null) => {
    if (!user) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      post_id: postId,
      city_id: user.city_id,
      content,
      image_url: imageUrl,
      reply_to_id: replyToId,
      like_count: 0,
      owner_id: user.userId,
      username: user.username,
      created_at: new Date().toISOString()
    };

    // Save comment to Firestore (will automatically trigger real-time updates)
    await addCommentToDb(newComment);

    // Award points
    const ptsEarned = 5;
    const updatedGamification = {
      ...gamification,
      total_points: gamification.total_points + ptsEarned
    };
    setGamification(updatedGamification);
    await saveUserProfile(user, updatedGamification);

    showToast(`💬 Comment added! Earned +${ptsEarned} points!`);

    // Simulate real-time community response to your comment
    setTimeout(async () => {
      const simulatedReplies: { [key: string]: string[] } = {
        "Sarah Higgins": [
          "Haha totally agree! Let's meet up at Land's End sometime.",
          "Awesome point! Have you done the Twin Peaks trail recently?",
          "That's so real! Thanks for commenting."
        ],
        "Thomas Baker": [
          "So true! Sourdough heals all wounds. 😂🥖",
          "Exactly! Tell me if you find any good bakery recommendations.",
          "Love it, thanks for chiming in!"
        ],
        "Kertis Johnson": [
          "Spot on! Central Park is the heart of Manhattan.",
          "Right on! Have you seen the jazz group over there before?",
          "Thanks for the love! NYC forever."
        ],
        "Lisa Vance": [
          "Sweet! Williamsburg has been so nice lately.",
          "Good to know, thanks for replying!",
          "Haha love that!"
        ],
        "Rebecca Reynolds": [
          "Yes! Rain or shine, Seattle has the best coffee and views. ☕🌧️",
          "Thank you! Glad you liked my post.",
          "Such a beautiful day indeed!"
        ],
        "Elena Taylor": [
          "Yessir! Keep Austin weird and highly musical. 🎸",
          "Absolutely, South Congress never disappoints!",
          "Taco run soon? Let's go!"
        ],
        "Carlos Soler": [
          "Absolutely! Catching the sunrise over South Beach is therapeutic. 🌊",
          "Sunny greetings! Thanks for the comment.",
          "Total paradise!"
        ],
        "Victoria Queen": [
          "Heck yeah! Keep that high energy up! ⚡✨",
          "You get it! Let me know what track you want to hear next.",
          "Sending major love your way! 💖"
        ],
        "Clara Pulsipher": [
          "Tacos are definitely on me next time! 🌮",
          "Amazing, thank you neighbor!",
          "Keep spreading those positive city vibes!"
        ],
        "Nathan Davis": [
          "You should join our next retro arcade lobby! 👾",
          "Totally! High scores only! 🏆",
          "Thanks for the comment, cyber-friend!"
        ],
        "Lionel Vance": [
          "Grounded and connected. That's what community is about.",
          "Thank you! Wishing you the most beautiful sunset tonight. 🌅",
          "So happy to hear that!"
        ],
        "Sarah Jenkins": [
          "Mt. Scott is truly beautiful! Glad you liked the photo.",
          "Thanks for commenting, neighbor! Let's keep our town awesome.",
          "Love the positive energy! Hit me up in DM if you want to hang out in Medicine Park."
        ],
        "Marcus Vance": [
          "The bison are so majestic! They were really close to the trail today.",
          "Right on! Let's protect our local wildlife.",
          "Absolutely! Let me know if you want to go hiking together."
        ],
        "Bobby Miller": [
          "Oh yeah, the local BBQ is unmatched! Let me know which spot you try.",
          "Thanks for the reply! Go Lawton! 🍖",
          "Appreciate the message. Neighborhood vibes are strong here!"
        ],
        "Elena Rostova": [
          "Medicine Park has the best cobbler! Tell me if you get a slice.",
          "Awesome! Let's catch some sunrises together.",
          "Thanks for commenting! SW Oklahoma is so scenic."
        ]
      };

      // Determine who should reply:
      // Try to find the original post owner in our synced state or default to Victoria Queen
      let responderName = "Victoria Queen";
      
      const postObj = posts.find(p => p.id === postId);
      if (postObj && postObj.owner_id !== user.userId) {
        responderName = postObj.username;
      } else {
        const neighbors = [
          { name: "Victoria Queen" },
          { name: "Clara Pulsipher" },
          { name: "Nathan Davis" },
          { name: "Lionel Vance" }
        ];
        const randN = neighbors[Math.floor(Math.random() * neighbors.length)];
        responderName = randN.name;
      }

      const replies = simulatedReplies[responderName] || [
        "That's awesome, appreciate your input!",
        "Thanks for the reply! Keep on spreading positive energy."
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      const simReply: Comment = {
        id: `comment-sim-${Date.now()}`,
        post_id: postId,
        city_id: user.city_id,
        content: randomReply,
        image_url: null,
        reply_to_id: newComment.id,
        like_count: 0,
        owner_id: `user-sim-${responderName.toLowerCase()}`,
        username: responderName,
        created_at: new Date().toISOString()
      };
      await addCommentToDb(simReply);

      const simNotif: Notification = {
        id: `notif-reply-${Date.now()}`,
        type: "comment",
        text: `@${responderName} replied to your comment!`,
        time: "Just now",
        icon: "MessageSquare",
        color: "#10B981",
        postId: postId
      };
      await addNotificationToDb(user.userId, simNotif);
      
      showToast(`💬 @${responderName} replied to your comment!`);
    }, 6000);
  };

  const handleLikePost = async (postId: string) => {
    if (!user) return;
    
    const isLiked = likedPostIds.includes(postId);
    let updatedLiked: string[];
    
    if (isLiked) {
      updatedLiked = likedPostIds.filter(id => id !== postId);
      await unlikePostInDb(postId);
    } else {
      updatedLiked = [...likedPostIds, postId];
      await likePostInDb(postId);

      // Random engagement response (simulates other users liking back)
      if (Math.random() > 0.6) {
        setTimeout(async () => {
          const randPoints = 2;
          const updatedGamification = {
            ...gamification,
            total_points: gamification.total_points + randPoints
          };
          setGamification(updatedGamification);
          await saveUserProfile(user, updatedGamification);
          showToast(`❤️ Your neighbor appreciated your like! +${randPoints} points.`);
        }, 1000);
      }
    }
    
    setLikedPostIds(updatedLiked);
    localStorage.setItem('likedPostIds', JSON.stringify(updatedLiked));
  };

  const handleReportPost = async (postId: string) => {
    await reportPostInDb(postId);
    showToast(`🛡️ Post successfully reported. Our local mods are reviewing it!`);
  };

  const handleClaimDaily = async () => {
    if (!user || gamification.daily_reward_claimed) return;

    const pointsGranted = isPremium ? 100 : 50;
    const newStreak = gamification.login_streak + 1;

    const updatedGamification = {
      ...gamification,
      total_points: gamification.total_points + pointsGranted,
      login_streak: newStreak,
      daily_reward_claimed: true,
      last_reward_date: new Date().toISOString()
    };

    setGamification(updatedGamification);

    const newNotif: Notification = {
      id: `notif-claim-${Date.now()}`,
      type: "streak",
      text: `Daily check-in reward claimed! Added +${pointsGranted} points. Streak is now ${newStreak} days!`,
      time: "Just now",
      icon: "Flame",
      color: "#FFD700"
    };

    await saveUserProfile(user, updatedGamification);
    await addNotificationToDb(user.userId, newNotif);

    showToast(`🔥 Claimed daily reward! +${pointsGranted} pts (Streak: ${newStreak}d)`);
  };

  const handleUpgradeToPremium = async () => {
    if (!user) return;
    setIsPremium(true);
    const updatedGamification = {
      ...gamification,
      total_points: gamification.total_points + 200
    };
    setGamification(updatedGamification);

    const newNotif: Notification = {
      id: `notif-premium-${Date.now()}`,
      type: "badge",
      text: "👑 Welcome to VIP Premium membership! You earned 200 bonus points and 2x daily check-in boosters.",
      time: "Just now",
      icon: "Crown",
      color: "#FFD700"
    };

    await saveUserProfile(user, updatedGamification);
    await addNotificationToDb(user.userId, newNotif);

    showToast("👑 Welcome to City Vibe Premium!");
    setActiveTab('profile');
  };

  const handleUpdateProfile = async (username: string, bio: string, avatarColor: string, avatarUrl: string | null) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      username,
      bio,
      avatarColor,
      avatar_url: avatarUrl
    };
    setUser(updatedUser);
    await saveUserProfile(updatedUser, gamification);
    showToast("✨ Profile updated successfully!");
  };

  const handleSendMessage = async (msg: Message) => {
    await sendMessageToDb(msg);
  };

  const handleStartDirectChat = (partnerId: string, partnerName: string) => {
    if (partnerId && partnerName) {
      setCustomChatPartners(prev => ({
        ...prev,
        [partnerId]: { username: partnerName }
      }));
    }
    setActiveChatUserId(partnerId);
    setActiveTab('messages');
    showToast(`💬 Chat with @${partnerName}`);
  };

  const handleViewUserProfile = (userId: string, username: string) => {
    setProfileModalState({
      isOpen: true,
      userId,
      username
    });
  };

  const handleCompleteOnboarding = async (username: string, state: string, cityName: string, cityId: string, email: string, avatarUrl: string | null) => {
    const cleanUserId = "user_" + email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    
    // Check if user already exists
    const existingData = await getUserProfile(cleanUserId);
    if (existingData) {
      const enrichedProfile: UserProfile = {
        ...existingData.profile,
        home_city_id: existingData.profile.home_city_id || existingData.profile.city_id,
        home_city_name: existingData.profile.home_city_name || existingData.profile.city_name
      };
      setUser(enrichedProfile);
      setGamification(existingData.gamification);
      setIsPremium(enrichedProfile.email.endsWith('.vip') || existingData.gamification.total_points > 250);
      showToast(`🏡 Welcome back, ${enrichedProfile.username}!`);
      return;
    }

    // Otherwise, create a brand new user
    const newUser: UserProfile = {
      username,
      bio: "Fostering great relationships and keeping track of high vibes in our neighborhood! Feel free to ask me anything about the local area.",
      state,
      city_name: cityName,
      city_id: cityId,
      home_city_id: cityId,
      home_city_name: cityName,
      email,
      onboardingComplete: true,
      userId: cleanUserId,
      avatarColor: "#00D9FF",
      avatar_url: avatarUrl
    };

    const initialGamification: GamificationState = {
      total_points: 120,
      login_streak: 2,
      daily_reward_claimed: false,
      last_reward_date: null,
      last_login_date: new Date().toISOString()
    };

    setUser(newUser);
    setGamification(initialGamification);
    
    // Save to Firestore
    await saveUserProfile(newUser, initialGamification);

    // Add initial welcome notification to Firestore
    const welcomeNotif: Notification = {
      id: `notif-welcome-${Date.now()}`,
      type: "challenge",
      text: `Welcome to the CityVibe community space! You've joined ${cityName}. Browse local posts or say hello!`,
      time: "Just now",
      icon: "Globe",
      color: "#A855F7"
    };
    await addNotificationToDb(cleanUserId, welcomeNotif);

    showToast(`🏡 Welcome ${username}! Switched feed to ${cityName}.`);
  };

  // 6. Navigation Tabs
  const navTabs = [
    { id: 'feed', label: 'Feed', icon: <Home className="w-5 h-5" /> },
    { id: 'messages', label: 'Chat', icon: <ChatIcon className="w-5 h-5" /> },
    { id: 'confessions', label: 'Confessions', icon: <Lock className="w-5 h-5" /> },
    { id: 'discover', label: 'Discover', icon: <Compass className="w-5 h-5" /> },
    { id: 'status', label: 'Status', icon: <Trophy className="w-5 h-5" /> },
    { id: 'budget', label: 'Budget', icon: <Activity className="w-5 h-5" /> },
    { id: 'arcade', label: 'Arcade', icon: <Gamepad className="w-5 h-5" /> },
    { id: 'marketplace', label: 'Marketplace', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'shop', label: 'Shop', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'ads', label: 'Advertising Portal', icon: <Megaphone className="w-5 h-5" /> },
    { id: 'notifications', label: 'Activity', icon: <Bell className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'admin', label: 'Bridge', icon: <Terminal className="w-5 h-5" /> },
  ] as const;

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0A0E27] font-sans text-white flex flex-col justify-center">
        <Auth onCompleteAuth={handleCompleteOnboarding} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0E27] text-gray-100 font-sans flex flex-col pb-24" id="app-root-shell">
      
      {/* Privacy & Terms of Service Consent Gate Overlay */}
      {!acceptedTerms && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060818]/98 backdrop-blur-lg p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="max-w-xl w-full bg-[#111632] border-2 border-[#252A45] rounded-[2rem] p-6 sm:p-8 space-y-6 shadow-2xl relative"
            id="terms-of-service-consent-gate"
          >
            {/* Logo icon */}
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#00D9FF] to-[#FF2D78] flex items-center justify-center text-white text-3xl shadow-xl shadow-cyan-500/10">
                ⚖️
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider">
                Privacy & Terms of Service
              </h2>
              <p className="text-xs text-gray-400 max-w-sm font-semibold text-center">
                Please review and accept our community rules and privacy standards before proceeding to use CityVibe.
              </p>
            </div>

            {/* Scrollable Terms Content */}
            <div className="bg-[#0A0E27] border border-[#252A45] rounded-2xl p-4 sm:p-5 h-48 overflow-y-auto text-xs space-y-4 text-gray-300 font-medium scrollbar-thin">
              <div>
                <h4 className="font-bold text-white uppercase tracking-wider text-[10px] text-cyan-400 mb-1">
                  1. Respect & Clean Communication
                </h4>
                <p className="leading-relaxed text-gray-400">
                  CityVibe is built for friendly local connection. You agree not to post or send any hate speech, harassment, threats, obscene materials, or direct personal attacks. Any violation will result in immediate permanent suspension of your local profile.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-white uppercase tracking-wider text-[10px] text-cyan-400 mb-1">
                  2. Honest Information Sharing
                </h4>
                <p className="leading-relaxed text-gray-400">
                  To keep your community safe, all local reports, hazard alerts, listings, and confessions must be truthful and submitted in good faith. You may not impersonate any person or brand or post malicious warnings.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-white uppercase tracking-wider text-[10px] text-cyan-400 mb-1">
                  3. Privacy Standards & Personal Data
                </h4>
                <p className="leading-relaxed text-gray-400">
                  Your privacy is our utmost priority. CityVibe stores your city location and message histories securely on cloud containers. We never sell or share your personal profile data, emails, or direct messages with unauthorized third parties.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-white uppercase tracking-wider text-[10px] text-cyan-400 mb-1">
                  4. Temporary Sandbox Release Notice
                </h4>
                <p className="leading-relaxed text-gray-400">
                  These terms are actively forced on users during our pre-launch testing phase. Once the website and app development are fully completed, these terms and the privacy policies will be updated to reflect final state legal disclosures.
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                id="terms-decline-btn"
                onClick={() => {
                  showToast("❌ You must accept our Terms of Service & Privacy Policy to proceed and use CityVibe.");
                }}
                className="flex-1 py-3 px-4 bg-transparent border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-white rounded-full text-xs font-extrabold transition-all active:scale-95 cursor-pointer"
              >
                Decline
              </button>
              <button
                id="terms-accept-btn"
                onClick={() => {
                  localStorage.setItem('cityvibe_accepted_terms_v1', 'true');
                  setAcceptedTerms(true);
                  showToast("⚖️ Thank you for accepting the Privacy & Terms of Service!");
                }}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-[#00D9FF] to-[#FF2D78] hover:opacity-95 text-white rounded-full text-xs font-black transition-all active:scale-95 cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                Accept and Proceed
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* 1. Global Navigation Top Header */}
      <header className="sticky top-0 z-40 bg-[#141829]/95 backdrop-blur-md border-b border-[#252A45] py-2.5 px-4 sm:px-6 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00D9FF] to-[#FF2D78] flex items-center justify-center text-white font-black text-sm shadow-md animate-pulse">
              📍
            </div>
            <h1 className="text-base font-black text-white tracking-widest uppercase hidden sm:block">
              CITY<span className="text-[#00D9FF]">VIBE</span>
            </h1>

            {/* Global Mail Inbox Shortcut */}
            <button
              id="top-bar-mail-btn"
              onClick={() => {
                setShowUnreadModal(true);
              }}
              className={`p-2 rounded-full border text-xs flex items-center justify-center transition-all cursor-pointer relative active:scale-95 ${
                messages.filter(m => m.receiver_id === user.userId && !readMessageIds.includes(m.id)).length > 0
                  ? 'bg-red-500/25 border-red-500/50 text-red-400 animate-pulse shadow-md shadow-red-500/10'
                  : 'bg-[#1D223B] border-[#252A45] hover:border-[#00D9FF]/40 text-gray-300'
              }`}
              title="Chat Messages Inbox"
            >
              <Mail className="w-3.5 h-3.5" />
              {messages.filter(m => m.receiver_id === user.userId && !readMessageIds.includes(m.id)).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-[#141829] animate-bounce">
                  {messages.filter(m => m.receiver_id === user.userId && !readMessageIds.includes(m.id)).length}
                </span>
              )}
            </button>
          </div>
            
          {/* Quick Stats Pill / Modal Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              id="top-bar-city-bubble"
              onClick={() => setShowCityModal(true)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 bg-[#0A0E27] border border-[#252A45] hover:border-[#00D9FF]/40 text-[11px] sm:text-xs font-semibold text-white rounded-full transition-all"
            >
               <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-ping" />
              <span>📍 {user.city_name}</span>
            </button>

            {/* Score points display */}
            <div className="flex items-center gap-1 sm:gap-1.5 bg-[#1D223B] border border-[#252A45] px-2.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#00D9FF]" />
              <span className="text-[11px] sm:text-xs font-black text-white">
                {gamification.total_points}
                <span className="text-[#8B93C7] font-normal hidden xs:inline"> pts</span>
              </span>
            </div>

            {/* Premium Gold Tag / Button - simplified on mobile viewports */}
            {isPremium ? (
              <button
                id="header-premium-vip-btn"
                onClick={() => setActiveTab('premium')}
                className="bg-[#FFD700] text-black hover:opacity-90 px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 animate-pulse transition-transform active:scale-95 cursor-pointer shadow-md"
                title="Premium Member Perks"
              >
                <Crown className="w-3.5 h-3.5 fill-black" />
                <span>VIP</span>
              </button>
            ) : (
              <button
                id="header-premium-btn"
                onClick={() => setActiveTab('premium')}
                className="bg-gradient-to-r from-[#FF2D78] to-[#A855F7] hover:opacity-95 text-white p-1.5 sm:px-3 sm:py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-md shadow-[#ff2d78]/10"
                title="Go Premium"
              >
                <Crown className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Go Premium</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 2. Main Page Layout Grid */}
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-1.5 pb-6 sm:pt-4 sm:pb-6 flex-1">
        
        {/* Animated Popups & Notifications */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              id="floating-toast-alert"
              initial={{ opacity: 0, y: -50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#141829] border border-[#00D9FF] text-[#00D9FF] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 font-semibold text-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-[#00FF88]" />
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Location Selector Dropdowns & Modal */}
        <CitySelector
          currentState={user.state}
          currentCityName={user.city_name}
          currentCityId={user.city_id}
          onCityChange={handleCityChange}
          showModal={showCityModal}
          setShowModal={setShowCityModal}
        />

        {/* Dynamic Inner Tab Router */}
        <div id="dynamic-tab-outlet">
          {activeTab === 'feed' && (
            <>
              <OnlineUsers
                user={user}
                currentCityName={user.city_name}
                onAddPoints={(pts) => {
                  setGamification(prev => {
                    const newPts = prev.total_points + pts;
                    const updated = { ...prev, total_points: newPts };
                    saveUserProfile(user, updated);
                    return updated;
                  });
                  showToast(`⚡ Earned +${pts} vibe points!`);
                }}
                onStartDirectChat={handleStartDirectChat}
              />
              <Feed
                currentCityId={user.city_id}
                currentCityName={user.city_name}
                user={user}
                posts={posts}
                comments={comments}
                allProfiles={allProfiles}
                onAddPost={handleAddPost}
                onAddComment={handleAddComment}
                onLikePost={handleLikePost}
                onReportPost={handleReportPost}
                likedPostIds={likedPostIds}
                onStartDirectChat={handleStartDirectChat}
                onViewUserProfile={handleViewUserProfile}
                onJoinLiveStream={() => setActiveTab('livestream')}
                initialActivePostId={notificationTargetPostId}
                onClearInitialActivePostId={() => setNotificationTargetPostId(undefined)}
                showToast={showToast}
                unreadMessagesCount={messages.filter(m => m.receiver_id === user.userId && !readMessageIds.includes(m.id)).length}
                onGoToMessagesTab={() => {
                  setActiveTab('messages');
                  setActiveChatUserId(null);
                }}
              />
            </>
          )}

          {activeTab === 'livestream' && (
            <LiveStream
              user={user}
              showToast={showToast}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
              }}
            />
          )}

          {activeTab === 'discover' && (
            <Discover
              user={user}
              gamification={gamification}
              isPremium={isPremium}
              onClaimDaily={handleClaimDaily}
              currentCityName={user.city_name}
            />
          )}

          {activeTab === 'messages' && (
            <Messages
              user={user}
              messages={messages}
              allProfiles={allProfiles}
              customChatPartners={customChatPartners}
              onSendMessage={handleSendMessage}
              activeChatUserId={activeChatUserId}
              onSelectChatUserId={(uid) => setActiveChatUserId(uid)}
              onClose={() => setActiveTab('feed')}
              onViewUserProfile={handleViewUserProfile}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  return { ...prev, total_points: newPts };
                });
                
                // Safely save to DB outside the state updater context
                const updatedGamification = {
                  ...gamification,
                  total_points: gamification.total_points + pts
                };
                saveUserProfile(user, updatedGamification);
                showToast(`⚡ Earned +${pts} vibe points!`);
              }}
            />
          )}

          {activeTab === 'confessions' && (
            <Confessions
              user={user}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
                showToast(`⚡ Earned +${pts} vibe points!`);
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'arcade' && (
            <Arcade
              user={user}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
              }}
              showToast={showToast}
              arcadeLink={arcadeLink}
            />
          )}

          {activeTab === 'marketplace' && (
            <Marketplace
              user={user}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'shop' && (
            <Shop
              user={user}
              onPurchase={(itemId, cost) => {
                if (user.virtualCash < cost) {
                  showToast("❌ Not enough virtual cash!");
                  return;
                }
                const updatedUser = { ...user, virtualCash: user.virtualCash - cost };
                setUser(updatedUser);
                saveUserProfile(updatedUser, gamification);
                showToast(`🎉 Purchased ${itemId}!`);
              }}
            />
          )}

          {activeTab === 'ads' && (
            <AdvertisingPortal
              user={user}
              showToast={showToast}
              adminRatesOverride={adRatesOverride}
            />
          )}

          {activeTab === 'status' && (
            <Status
              user={user}
              gamification={gamification}
              allProfiles={allProfiles}
              currentCityName={user.city_name}
              showToast={showToast}
            />
          )}

          {activeTab === 'admin' && (
            <AdminCockpit
              currentUser={user}
              allProfiles={allProfiles}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
              }}
              showToast={showToast}
              adRatesOverride={adRatesOverride}
              setAdRatesOverride={setAdRatesOverride}
              arcadeLink={arcadeLink}
              onSetArcadeLink={(link) => {
                setArcadeLink(link);
                localStorage.setItem('cityvibe_arcade_link', link);
              }}
            />
          )}

          {activeTab === 'notifications' && (
            <Notifications
              notifications={notifications}
              onClearAll={() => setNotifications([])}
              onRemoveNotification={(id) => setNotifications(notifications.filter(n => n.id !== id))}
              onAddComment={handleAddComment}
              posts={posts}
              user={user}
              allProfiles={allProfiles}
              onViewUserProfile={handleViewUserProfile}
              onNavigateToPost={(postId) => {
                setNotificationTargetPostId(postId);
                const targetPost = posts.find(p => p.id === postId);
                if (targetPost && targetPost.city_id !== user.city_id) {
                  let foundState = "";
                  let foundCityName = "";
                  for (const [stateName, cities] of Object.entries(STATES_AND_CITIES)) {
                    const matched = cities.find(c => c.id === targetPost.city_id);
                    if (matched) {
                      foundState = stateName;
                      foundCityName = matched.name;
                      break;
                    }
                  }
                  if (foundState && foundCityName) {
                    handleCityChange(foundState, foundCityName, targetPost.city_id);
                  }
                }
                setActiveTab('feed');
              }}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetTracker
              user={user}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <Profile
              user={user}
              posts={posts}
              gamification={gamification}
              isPremium={isPremium}
              onUpdateProfile={handleUpdateProfile}
              onNavigateToPremium={() => setActiveTab('premium')}
              onNavigateToAdmin={() => setActiveTab('admin')}
              onOpenCitySelector={() => setShowCityModal(true)}
              onLogout={() => setUser(null)}
              onAddPoints={(pts) => {
                setGamification(prev => {
                  const newPts = prev.total_points + pts;
                  const updated = { ...prev, total_points: newPts };
                  saveUserProfile(user, updated);
                  return updated;
                });
                showToast(`⚡ Earned +${pts} vibe points!`);
              }}
            />
          )}

          {activeTab === 'premium' && (
            <Paywall
              isPremium={isPremium}
              onUpgrade={handleUpgradeToPremium}
              onClose={() => setActiveTab('feed')}
            />
          )}
        </div>

      </main>

      {/* 3. Immersive Bottom Tab Tray for Responsive layouts (Scrolling Swipe-Dock) */}
      <nav 
        id="bottom-tab-navigation-bar"
        className="fixed bottom-0 left-0 right-0 bg-[#141829]/95 backdrop-blur-md border-t border-[#252A45] py-2 shadow-2xl z-40"
      >
        <div className="max-w-4xl mx-auto flex items-center justify-start overflow-x-auto gap-1 scrollbar-none snap-x py-1 px-4">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                id={`nav-tab-btn-${tab.id}`}
                whileTap={{ scale: 0.88 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'messages') {
                    setActiveChatUserId(null);
                  }
                }}
                className={`flex flex-col items-center gap-1 transition-all duration-150 relative py-1 px-4 min-w-[76px] min-h-[44px] justify-center shrink-0 snap-center cursor-pointer active:scale-90 active:opacity-85 ${
                  isActive ? 'text-[#00D9FF] scale-105 font-black' : 'text-[#8B93C7] hover:text-white'
                }`}
              >
                {tab.icon}
                <span className="text-[10px] font-bold tracking-wide text-center whitespace-nowrap">{tab.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute -top-3.5 left-0 right-0 h-[2.5px] bg-[#00D9FF]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                
                {/* Special Notification Badge Dot */}
                {tab.id === 'notifications' && notifications.length > 0 && (
                  <span className="absolute top-1.5 right-6 w-2 h-2 bg-[#FF2D78] rounded-full animate-ping" />
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* User Profile Card Modal Overlay */}
      <UserProfileModal
        isOpen={profileModalState.isOpen}
        onClose={() => setProfileModalState(prev => ({ ...prev, isOpen: false }))}
        userId={profileModalState.userId}
        username={profileModalState.username}
        currentUser={user}
        allProfiles={allProfiles}
        allPosts={posts}
        onStartDirectChat={handleStartDirectChat}
        onNavigateToTab={(tab) => {
          setActiveTab(tab as any);
        }}
      />

      {/* Unread Messages Vault Modal */}
      <UnreadMessagesModal
        isOpen={showUnreadModal}
        onClose={() => setShowUnreadModal(false)}
        messages={user ? messages.filter(m => m.receiver_id === user.userId) : []}
        readMessageIds={readMessageIds}
        allProfiles={allProfiles}
        onOpenChat={(senderId, senderName) => {
          if (senderId && senderName) {
            setCustomChatPartners(prev => ({
              ...prev,
              [senderId]: { username: senderName }
            }));
          }
          setActiveChatUserId(senderId);
          
          // Mark thread messages as read
          const threadMsgIds = messages
            .filter(m => m.sender_id === senderId && m.receiver_id === user.userId)
            .map(m => m.id);
          const newReadIds = threadMsgIds.filter(id => !readMessageIds.includes(id));
          if (newReadIds.length > 0) {
            setReadMessageIds(prev => {
              const updated = [...prev, ...newReadIds];
              localStorage.setItem('cityvibe_read_msg_ids', JSON.stringify(updated));
              return updated;
            });
          }

          setActiveTab('messages');
          setShowUnreadModal(false);
          showToast(`💬 Entering chat room with @${senderName}`);
        }}
        onMarkAsRead={(messageId) => {
          if (!readMessageIds.includes(messageId)) {
            setReadMessageIds(prev => {
              const updated = [...prev, messageId];
              localStorage.setItem('cityvibe_read_msg_ids', JSON.stringify(updated));
              return updated;
            });
            showToast("✓ Message marked as read.");
          }
        }}
        onMarkAllAsRead={() => {
          const unreadIds = messages
            .filter(m => m.receiver_id === user.userId && !readMessageIds.includes(m.id))
            .map(m => m.id);
          if (unreadIds.length > 0) {
            setReadMessageIds(prev => {
              const updated = [...prev, ...unreadIds];
              localStorage.setItem('cityvibe_read_msg_ids', JSON.stringify(updated));
              return updated;
            });
            showToast("✓ All messages marked as read.");
          }
        }}
      />

    </div>
  );
}
