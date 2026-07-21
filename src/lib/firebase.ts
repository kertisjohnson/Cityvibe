import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  orderBy, 
  where,
  increment,
  writeBatch,
  deleteDoc
} from 'firebase/firestore';
import { UserProfile, Post, Comment, GamificationState, Notification, Message, Ad, Listing, Confession } from '../types';
import { INITIAL_POSTS } from '../data/staticData';

// Public configurations from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyCMJeNLsOWzG-CI_IG7JjnMPp49bS7BdnM",
  authDomain: "projectsuccess.firebaseapp.com",
  projectId: "projectsuccess",
  storageBucket: "projectsuccess.firebasestorage.app",
  messagingSenderId: "660194764232",
  appId: "1:660194764232:web:ff4fc1513398e23f5e4cfd"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-a4c7e336-98a8-43ac-b8f2-e329d68dfbc7");

// 1. User & Gamification Persistence
export async function saveUserProfile(
  profile: UserProfile, 
  gamification?: GamificationState
): Promise<void> {
  try {
    const userRef = doc(db, 'users', profile.userId);
    const payload: Record<string, any> = {
      profile,
      updated_at: new Date().toISOString()
    };
    if (gamification) {
      payload.gamification = gamification;
    }
    await setDoc(userRef, payload, { merge: true });
  } catch (error) {
    console.error("Error saving user profile to Firestore:", error);
  }
}

export async function getUserProfile(userId: string): Promise<{
  profile: UserProfile;
  gamification: GamificationState;
} | null> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        profile: data.profile as UserProfile,
        gamification: data.gamification as GamificationState
      };
    }
  } catch (error) {
    console.error("Error fetching user profile from Firestore:", error);
  }
  return null;
}

// 2. Real-Time Sync for Posts
export function syncPosts(onUpdate: (posts: Post[]) => void): () => void {
  const postsQuery = query(collection(db, 'posts'), orderBy('created_at', 'desc'));
  
  return onSnapshot(postsQuery, async (snapshot) => {
    if (snapshot.empty) {
      // Seed initial posts if Firestore is completely empty
      onUpdate(INITIAL_POSTS);
      await seedInitialPosts();
    } else {
      const postsList: Post[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        postsList.push({
          id: doc.id,
          ...data
        } as Post);
      });
      onUpdate(postsList);
    }
  }, (error) => {
    console.error("Error syncing posts:", error);
  });
}

// Seed helper for initial posts
async function seedInitialPosts() {
  try {
    const batch = writeBatch(db);
    INITIAL_POSTS.forEach((post) => {
      const postRef = doc(collection(db, 'posts'), post.id);
      batch.set(postRef, {
        content: post.content,
        image_url: post.image_url,
        city_id: post.city_id,
        city_name: post.city_name,
        owner_id: post.owner_id,
        username: post.username,
        avatar_color: post.avatar_color,
        avatar_url: post.avatar_url,
        like_count: post.like_count,
        comment_count: post.comment_count,
        is_reported: post.is_reported,
        created_at: post.created_at
      });
    });
    await batch.commit();
    console.log("Seed initial posts successful!");
  } catch (err) {
    console.error("Error seeding initial posts:", err);
  }
}

// Seed helper for Lawton Oklahoma residents and posts
export async function seedLawtonData(): Promise<void> {
  try {
    const lawtonProfiles: UserProfile[] = [
      {
        userId: "user-lawton-1",
        username: "Sarah Jenkins",
        bio: "Wichita Mountains are my backyard. 🏔️ Fostering a helpful community in Lawton!",
        avatarColor: "#FF5722",
        avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&q=80",
        city_id: "ok-law",
        city_name: "Lawton",
        state: "OK",
        email: "lawton1@cityvibe.local",
        onboardingComplete: true
      },
      {
        userId: "user-lawton-2",
        username: "Marcus Vance",
        bio: "Bison watcher, hiker, cobbler lover. Let's explore SW Oklahoma! 🦬🥾",
        avatarColor: "#4CAF50",
        avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&q=80",
        city_id: "ok-law",
        city_name: "Lawton",
        state: "OK",
        email: "lawton2@cityvibe.local",
        onboardingComplete: true
      },
      {
        userId: "user-lawton-3",
        username: "Bobby Miller",
        bio: "Grew up here in Lawton. Local sports, community history, and great BBQ. 🍖🏈",
        avatarColor: "#3F51B5",
        avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&q=80",
        city_id: "ok-law",
        city_name: "Lawton",
        state: "OK",
        email: "lawton3@cityvibe.local",
        onboardingComplete: true
      },
      {
        userId: "user-lawton-4",
        username: "Elena Rostova",
        bio: "Photography enthusiast. Catch me at the top of Mt. Scott catching sunrises! 📸🌅",
        avatarColor: "#9C27B0",
        avatar_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face&q=80",
        city_id: "ok-law",
        city_name: "Lawton",
        state: "OK",
        email: "lawton4@cityvibe.local",
        onboardingComplete: true
      }
    ];

    const lawtonPosts: Post[] = [
      {
        id: "post-lawton-1",
        content: "Mt. Scott is so quiet and peaceful this morning! Caught the sunrise from the top. ⛰️🌅 Who is hiking this weekend?",
        image_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
        city_id: "ok-law",
        city_name: "Lawton",
        owner_id: "user-lawton-1",
        username: "Sarah Jenkins",
        avatar_color: "#FF5722",
        avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&q=80",
        like_count: 8,
        comment_count: 0,
        is_reported: false,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      },
      {
        id: "post-lawton-2",
        content: "Just saw an awesome herd of bison roaming the Wichita Mountains Wildlife Refuge. Such a treasure we have right here in Lawton! 🦬🌾",
        image_url: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80",
        city_id: "ok-law",
        city_name: "Lawton",
        owner_id: "user-lawton-2",
        username: "Marcus Vance",
        avatar_color: "#4CAF50",
        avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&q=80",
        like_count: 12,
        comment_count: 0,
        is_reported: false,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
      },
      {
        id: "post-lawton-3",
        content: "Best local BBQ spot in Lawton? Need recommendations for tonight's dinner. 🍖🔥",
        image_url: null,
        city_id: "ok-law",
        city_name: "Lawton",
        owner_id: "user-lawton-3",
        username: "Bobby Miller",
        avatar_color: "#3F51B5",
        avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&q=80",
        like_count: 4,
        comment_count: 0,
        is_reported: false,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
      },
      {
        id: "post-lawton-4",
        content: "Anyone else going to the Medicine Park cobblestone streets later? Best peach cobbler in Oklahoma is found there! 🍑",
        image_url: null,
        city_id: "ok-law",
        city_name: "Lawton",
        owner_id: "user-lawton-4",
        username: "Elena Rostova",
        avatar_color: "#9C27B0",
        avatar_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face&q=80",
        like_count: 6,
        comment_count: 0,
        is_reported: false,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
      }
    ];

    const lawtonAds: Ad[] = [
      {
        id: "ad-lawton-video",
        name: "Neon Arcade Cafe",
        imageUrl: "https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-retro-arcade-game-31862-large.mp4",
        caption: "👾 RETRO ARCADE SHOWDOWN! Play high-score classics in our virtual arcade tab this week. Show your score to the barista in Lawton for 50% off milkshakes! 🥤🍨",
        websiteUrl: "https://google.com",
        placementPackage: "Weekly Campaign",
        price: 25,
        email: "arcade@lawtonvibe.com",
        status: "live",
        created_at: new Date().toISOString(),
        impressions: 140,
        clicks: 34
      },
      {
        id: "ad-lawton-image",
        name: "Lawton Daily Grind",
        imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80",
        caption: "☕ Fuel your day, Lawton neighbors! Bring a friend and mention CityVibe for a buy-one-get-one-free fresh cappuccino today. Open until 6 PM!",
        websiteUrl: "https://google.com",
        placementPackage: "Daily Blast",
        price: 5,
        email: "grind@lawtonvibe.com",
        status: "live",
        created_at: new Date().toISOString(),
        impressions: 89,
        clicks: 12
      }
    ];

    const lawtonListings: Listing[] = [
      {
        id: "listing-lawton-1",
        title: "Wichita Mountains Guided Hike",
        price: 45,
        description: "Experienced local outdoor guide for weekend mountain trails, bison tracking, and stunning sunset photography viewpoints on Mt. Scott.",
        images: ["https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80"],
        isCashOnly: true,
        isOpenToTrades: true,
        ownerId: "user-lawton-2",
        ownerName: "Marcus Vance",
        ownerAvatarColor: "#4CAF50",
        cityId: "ok-law",
        category: "Services",
        created_at: new Date().toISOString()
      },
      {
        id: "listing-lawton-2",
        title: "Vintage Retro Game Console (NES)",
        price: 80,
        description: "Original 1985 Nintendo Entertainment System. Comes with 2 controllers and Super Mario Bros! Fully tested and working on retro screens.",
        images: ["https://images.unsplash.com/photo-1526509867162-5b0c0d1b4b33?w=800&q=80"],
        isCashOnly: false,
        isOpenToTrades: true,
        ownerId: "user-lawton-3",
        ownerName: "Bobby Miller",
        ownerAvatarColor: "#3F51B5",
        cityId: "ok-law",
        category: "Electronics",
        created_at: new Date().toISOString()
      },
      {
        id: "listing-lawton-3",
        title: "Homemade Peach Cobbler (Full Tray)",
        price: 20,
        description: "Freshly baked Southern style peach cobbler with flaky golden-brown sugar crust. Melt-in-your-mouth deliciousness. Pick up in Medicine Park!",
        images: ["https://images.unsplash.com/photo-1507226983735-a838615193b0?w=800&q=80"],
        isCashOnly: true,
        isOpenToTrades: false,
        ownerId: "user-lawton-1",
        ownerName: "Sarah Jenkins",
        ownerAvatarColor: "#FF5722",
        cityId: "ok-law",
        category: "Food",
        created_at: new Date().toISOString()
      }
    ];

    const lawtonConfessions: Confession[] = [
      {
        id: "confession-lawton-1",
        sequenceNumber: 1,
        category: "Romance/Crushes",
        content: "I've had a crush on the barista with the friendly smile at the downtown coffee shop for six months. I finally ordered a black coffee instead of my usual complicated drink just to make them smile.",
        owner_id: "user-lawton-1",
        is_reported: false,
        report_count: 0,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "confession-lawton-2",
        sequenceNumber: 2,
        category: "Shock/Regret",
        content: "I accidentally ate my roommate's award-winning leftover smoked BBQ ribs from last night, and I blamed it on the neighbor's outdoor cat. They still haven't spoken to the neighbor.",
        owner_id: "user-lawton-3",
        is_reported: false,
        report_count: 0,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "confession-lawton-3",
        sequenceNumber: 3,
        category: "Late-Night Thoughts",
        content: "Sometimes I drive up to the top of Mt. Scott at 2 AM just to watch the city lights of Lawton flicker. It makes me realize how tiny our problems are compared to the vast Oklahoma sky.",
        owner_id: "user-lawton-4",
        is_reported: false,
        report_count: 0,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    const checkRef = doc(db, 'posts', 'post-lawton-1');
    const checkSnap = await getDoc(checkRef);
    if (!checkSnap.exists()) {
      const batch = writeBatch(db);

      // Seed profiles
      lawtonProfiles.forEach((profile) => {
        const userRef = doc(db, 'users', profile.userId);
        batch.set(userRef, {
          profile,
          gamification: {
            total_points: 150,
            login_streak: 1,
            daily_reward_claimed: false,
            last_reward_date: null,
            last_login_date: null
          },
          updated_at: new Date().toISOString()
        }, { merge: true });
      });

      // Seed posts
      lawtonPosts.forEach((post) => {
        const postRef = doc(db, 'posts', post.id);
        batch.set(postRef, post);
      });

      // Seed Ads
      lawtonAds.forEach((ad) => {
        const adRef = doc(db, 'ads', ad.id);
        batch.set(adRef, ad);
      });

      await batch.commit();
      console.log("Seeded Lawton residents, posts, and ads successfully!");
    }

    // Seed listings separately if collection is empty
    const listingsSnap = await getDocs(collection(db, 'listings'));
    if (listingsSnap.empty) {
      const batch = writeBatch(db);
      lawtonListings.forEach((listing) => {
        const listingRef = doc(db, 'listings', listing.id);
        batch.set(listingRef, listing);
      });
      await batch.commit();
      console.log("Seeded Lawton listings separately as the collection was empty!");
    }

    // Seed confessions separately if collection is empty
    const confessionsSnap = await getDocs(collection(db, 'confessions'));
    if (confessionsSnap.empty) {
      const batch = writeBatch(db);
      lawtonConfessions.forEach((conf) => {
        const confRef = doc(db, 'confessions', conf.id);
        batch.set(confRef, conf);
      });
      await batch.commit();
      console.log("Seeded Lawton confessions separately as the collection was empty!");
    }
  } catch (error) {
    console.error("Error seeding Lawton data:", error);
  }
}

// 3. Real-Time Sync for Comments
export function syncComments(onUpdate: (comments: Comment[]) => void): () => void {
  const commentsQuery = query(collection(db, 'comments'), orderBy('created_at', 'asc'));
  
  return onSnapshot(commentsQuery, (snapshot) => {
    const commentsList: Comment[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      commentsList.push({
        id: doc.id,
        ...data
      } as Comment);
    });
    onUpdate(commentsList);
  }, (error) => {
    console.error("Error syncing comments:", error);
  });
}

// 4. Mutation Handlers
export async function addPostToDb(post: Post): Promise<void> {
  try {
    const postRef = doc(db, 'posts', post.id);
    await setDoc(postRef, {
      content: post.content,
      image_url: post.image_url,
      city_id: post.city_id,
      city_name: post.city_name,
      owner_id: post.owner_id,
      username: post.username,
      avatar_color: post.avatar_color,
      avatar_url: post.avatar_url,
      like_count: post.like_count,
      comment_count: post.comment_count,
      is_reported: post.is_reported,
      created_at: post.created_at
    });
  } catch (error) {
    console.error("Error writing post to DB:", error);
  }
}

export async function addCommentToDb(comment: Comment): Promise<void> {
  try {
    const commentRef = doc(db, 'comments', comment.id);
    await setDoc(commentRef, {
      post_id: comment.post_id,
      city_id: comment.city_id,
      content: comment.content,
      image_url: comment.image_url,
      reply_to_id: comment.reply_to_id,
      like_count: comment.like_count,
      owner_id: comment.owner_id,
      username: comment.username,
      created_at: comment.created_at
    });

    // Increment comment count on the post
    const postRef = doc(db, 'posts', comment.post_id);
    await updateDoc(postRef, {
      comment_count: increment(1)
    });
  } catch (error) {
    console.error("Error writing comment to DB:", error);
  }
}

export async function likePostInDb(postId: string): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      like_count: increment(1)
    });
  } catch (error) {
    console.error("Error liking post in DB:", error);
  }
}

export async function unlikePostInDb(postId: string): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      like_count: increment(-1)
    });
  } catch (error) {
    console.error("Error unliking post in DB:", error);
  }
}

export async function reportPostInDb(postId: string): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);
    const docSnap = await getDoc(postRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const currentReports = (data.report_count || 0) + 1;
      await updateDoc(postRef, {
        report_count: currentReports,
        is_reported: currentReports >= 3
      });
    } else {
      await updateDoc(postRef, {
        is_reported: true
      });
    }
  } catch (error) {
    console.error("Error reporting post in DB:", error);
  }
}

// 5. Notifications Persistence
export function syncNotifications(userId: string, onUpdate: (notifs: Notification[]) => void): () => void {
  const notifsQuery = query(
    collection(db, 'users', userId, 'notifications'), 
    orderBy('time', 'desc')
  );
  
  return onSnapshot(notifsQuery, (snapshot) => {
    const notifsList: Notification[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      notifsList.push({
        id: doc.id,
        ...data
      } as Notification);
    });
    onUpdate(notifsList);
  }, (error) => {
    console.error("Error syncing notifications:", error);
  });
}

export async function addNotificationToDb(userId: string, notif: Notification): Promise<void> {
  try {
    const notifRef = doc(db, 'users', userId, 'notifications', notif.id);
    await setDoc(notifRef, {
      type: notif.type,
      text: notif.text,
      time: notif.time,
      icon: notif.icon,
      color: notif.color,
      postId: notif.postId || null
    });
  } catch (error) {
    console.error("Error saving notification:", error);
  }
}

export function syncAllMessages(onUpdate: (msgs: Message[]) => void): () => void {
  const messagesQuery = query(collection(db, 'messages'), orderBy('created_at', 'asc'));
  
  return onSnapshot(messagesQuery, (snapshot) => {
    const messagesList: Message[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      messagesList.push({
        id: doc.id,
        ...data
      } as Message);
    });
    onUpdate(messagesList);
  }, (error) => {
    console.error("Error syncing messages:", error);
  });
}

export async function sendMessageToDb(msg: Message): Promise<void> {
  try {
    const msgRef = doc(db, 'messages', msg.id);
    await setDoc(msgRef, {
      sender_id: msg.sender_id,
      sender_name: msg.sender_name,
      receiver_id: msg.receiver_id,
      receiver_name: msg.receiver_name,
      content: msg.content,
      image_url: msg.image_url || null,
      created_at: msg.created_at
    });
  } catch (error) {
    console.error("Error sending message to DB:", error);
  }
}

export function syncAllProfiles(onUpdate: (profiles: UserProfile[]) => void): () => void {
  const usersQuery = query(collection(db, 'users'));
  return onSnapshot(usersQuery, (snapshot) => {
    const profilesList: UserProfile[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data && data.profile) {
        profilesList.push(data.profile as UserProfile);
      }
    });
    onUpdate(profilesList);
  }, (error) => {
    console.error("Error syncing all user profiles:", error);
  });
}

export async function updatePostInDb(postId: string, content: string, imageUrl: string | null): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      content,
      image_url: imageUrl
    });
  } catch (error) {
    console.error("Error updating post in DB:", error);
  }
}

export async function deletePostFromDb(postId: string): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);
    await deleteDoc(postRef);
  } catch (error) {
    console.error("Error deleting post from DB:", error);
  }
}

export async function updateCommentInDb(commentId: string, content: string, imageUrl: string | null): Promise<void> {
  try {
    const commentRef = doc(db, 'comments', commentId);
    await updateDoc(commentRef, {
      content,
      image_url: imageUrl
    });
  } catch (error) {
    console.error("Error updating comment in DB:", error);
  }
}

export async function deleteCommentFromDb(commentId: string, postId: string): Promise<void> {
  try {
    const commentRef = doc(db, 'comments', commentId);
    await deleteDoc(commentRef);

    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      comment_count: increment(-1)
    });
  } catch (error) {
    console.error("Error deleting comment from DB:", error);
  }
}

