import { currentUser } from './config.js';
import {
  initialNotifications,
  initialPosts,
  initialStories,
  initialSuggestions,
} from './data.js';

// Centralized state (synced with Express + MongoDB when backend is running).
export const state = {
  activeNav: 'home',
  openDrawer: null, // 'search' | 'notifications' | null
  activePostMenuId: null,
  editingPostId: null,
  deletingPostId: null,
  activeStoryIndex: null,
  storyTimer: null,
  createImageDataUrl: null,
  createImageFile: null,
  editImageDataUrl: null,
  editImageFile: null,
  expandedComments: new Set(),
  isLoadingPosts: false,
  usingFallback: false,
  apiStatusMessage: '',
  stories: initialStories,
  suggestions: initialSuggestions,
  notifications: initialNotifications,
  posts: initialPosts.map(normalizePost),
};

export function normalizePost(post) {
  const likedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
  const liked =
    typeof post.liked === 'boolean'
      ? post.liked
      : likedBy.includes(currentUser.username);

  return {
    ...post,
    likedBy,
    liked,
    likes: typeof post.likes === 'number' ? post.likes : likedBy.length,
    saved: Boolean(post.saved),
    comments: Array.isArray(post.comments) ? post.comments : [],
  };
}

export function setPosts(posts) {
  state.posts = posts.map(normalizePost);
}

export function replacePost(updatedPost) {
  const normalized = normalizePost(updatedPost);
  const idx = state.posts.findIndex((p) => p._id === normalized._id);
  if (idx !== -1) state.posts[idx] = normalized;
  return normalized;
}

export function findPost(postId) {
  return state.posts.find((p) => p._id === postId) || null;
}

export function addPostLocal(post) {
  const normalized = normalizePost(post);
  state.posts.unshift(normalized);
  return normalized;
}

export function addPost({ image, caption, location }) {
  return addPostLocal({
    _id: `post-${Date.now()}`,
    username: currentUser.username,
    userAvatar: currentUser.avatar,
    location: location.trim(),
    image,
    caption: caption.trim(),
    likes: 0,
    likedBy: [],
    liked: false,
    saved: false,
    createdAt: new Date().toISOString(),
    comments: [],
  });
}

export function updatePost(postId, { image, caption, location }) {
  const post = findPost(postId);
  if (!post) return null;
  post.image = image;
  post.caption = caption.trim();
  post.location = location.trim();
  return post;
}

export function deletePost(postId) {
  state.posts = state.posts.filter((p) => p._id !== postId);
}

export function toggleLike(postId, forceLike = false) {
  const post = findPost(postId);
  if (!post) return null;
  if (forceLike && post.liked) return post;
  post.liked = !post.liked;
  post.likes = Math.max(0, post.likes + (post.liked ? 1 : -1));
  if (post.liked && !post.likedBy.includes(currentUser.username)) {
    post.likedBy.push(currentUser.username);
  } else if (!post.liked) {
    post.likedBy = post.likedBy.filter((u) => u !== currentUser.username);
  }
  return post;
}

export function toggleSave(postId) {
  const post = findPost(postId);
  if (!post) return null;
  post.saved = !post.saved;
  return post;
}

export function addComment(postId, text) {
  const post = findPost(postId);
  if (!post) return null;
  const comment = {
    _id: `c-${Date.now()}`,
    username: currentUser.username,
    text,
  };
  post.comments.push(comment);
  state.expandedComments.add(postId);
  return comment;
}

export function deleteComment(postId, commentId) {
  const post = findPost(postId);
  if (!post) return;
  post.comments = post.comments.filter((c) => (c._id || c.id) !== commentId);
}

export function toggleFollow(userId) {
  const user = state.suggestions.find((u) => u.id === userId);
  if (!user) return null;
  user.following = !user.following;
  return user;
}
