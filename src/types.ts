export interface UserProfile {
  username: string;
  bio: string;
  state: string;
  city_name: string;
  city_id: string;
  home_city_id?: string;
  home_city_name?: string;
  email: string;
  onboardingComplete: boolean;
  userId: string;
  avatarColor: string;
  avatar_url: string | null;
  virtualCash?: number;
  isVip?: boolean;
  lastClaimDate?: string;
}

export interface Post {
  id: string;
  content: string;
  image_url: string | null;
  city_id: string;
  city_name: string;
  owner_id: string;
  username: string;
  avatar_color: string;
  avatar_url: string | null;
  like_count: number;
  comment_count: number;
  is_reported: boolean;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  city_id: string;
  content: string;
  image_url: string | null;
  reply_to_id: string | null;
  like_count: number;
  owner_id: string;
  username: string;
  created_at: string;
}

export interface GamificationState {
  total_points: number;
  login_streak: number;
  daily_reward_claimed: boolean;
  last_reward_date: string | null;
  last_login_date: string | null;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'streak' | 'badge' | 'challenge';
  text: string;
  time: string;
  icon: string;
  color: string;
  postId?: string;
}

export interface Badge {
  id: string;
  badge_name: string;
  description: string;
  icon: string;
  color: string;
  point_threshold: number;
}

export interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  receiver_id: string;
  receiver_name: string;
  content: string;
  image_url?: string | null;
  created_at: string;
}

export interface Confession {
  id: string;
  sequenceNumber: number;
  content: string;
  category: 'Shock/Regret' | 'Romance/Crushes' | 'Work/Bosses' | 'Petty Revenge' | 'Late-Night Thoughts' | 'Everything Else';
  owner_id: string;
  is_reported: boolean;
  report_count: number;
  created_at: string;
  expires_at: string;
}

export interface Listing {
  id: string;
  title: string;
  price: number;
  description: string;
  images: string[];
  isCashOnly: boolean;
  isOpenToTrades: boolean;
  ownerId: string;
  ownerName: string;
  ownerAvatarColor: string;
  cityId: string;
  category?: string;
  created_at: string;
}

export interface TradeOffer {
  id: string;
  listingId: string;
  listingTitle: string;
  offerType: 'cash' | 'trade' | 'hybrid';
  cashOffer?: number;
  tradeItemDescription?: string;
  pointsOffer?: number;
  bidderId: string;
  bidderName: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export interface Ad {
  id: string;
  imageUrl: string;
  caption: string;
  placementPackage: 'Daily Blast' | 'Weekly Campaign' | 'Monthly Takeover';
  price: number;
  email: string;
  status: 'pending' | 'live' | 'completed';
  isFree?: boolean;
  created_at: string;
  impressions: number;
  clicks: number;
  name?: string;
  websiteUrl?: string;
  imageScale?: number;
}

