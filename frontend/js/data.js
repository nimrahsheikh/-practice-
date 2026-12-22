import { makeAvatarSvg, makePortraitStorySvg } from './assets.js';
import { currentUser } from './config.js';

export const initialStories = [
  {
    id: 'st-1',
    username: 'Your story',
    avatar: currentUser.avatar,
    media: makePortraitStorySvg('Building Phase 1 UI', '#4f46e5', '#7c3aed', '#db2777'),
    time: '1h',
    seen: false,
  },
  {
    id: 'st-2',
    username: 'maya.studio',
    avatar: makeAvatarSvg('MS', '#f97316', '#ec4899'),
    media: makePortraitStorySvg('Morning Studio Light', '#fb923c', '#f43f5e', '#9333ea'),
    time: '2h',
    seen: false,
  },
  {
    id: 'st-3',
    username: 'tariq.lens',
    avatar: makeAvatarSvg('TL', '#0ea5e9', '#2563eb'),
    media: makePortraitStorySvg('City After Rain', '#0284c7', '#1d4ed8', '#0f172a'),
    time: '3h',
    seen: false,
  },
  {
    id: 'st-4',
    username: 'zara.ui',
    avatar: makeAvatarSvg('ZU', '#10b981', '#0d9488'),
    media: makePortraitStorySvg('Grid Systems Sketch', '#059669', '#0f766e', '#1e293b'),
    time: '4h',
    seen: false,
  },
  {
    id: 'st-5',
    username: 'omar.roam',
    avatar: makeAvatarSvg('OR', '#eab308', '#f97316'),
    media: makePortraitStorySvg('Golden Ridge Hike', '#f59e0b', '#ea580c', '#7c2d12'),
    time: '6h',
    seen: true,
  },
  {
    id: 'st-6',
    username: 'lina.coffee',
    avatar: makeAvatarSvg('LC', '#a855f7', '#6366f1'),
    media: makePortraitStorySvg('Pour Over Ritual', '#9333ea', '#4f46e5', '#312e81'),
    time: '7h',
    seen: false,
  },
  {
    id: 'st-7',
    username: 'hamza.code',
    avatar: makeAvatarSvg('HC', '#14b8a6', '#0284c7'),
    media: makePortraitStorySvg('Late Night Refactor', '#0d9488', '#0369a1', '#0f172a'),
    time: '9h',
    seen: true,
  },
  {
    id: 'st-8',
    username: 'noor.art',
    avatar: makeAvatarSvg('NA', '#f43f5e', '#f59e0b'),
    media: makePortraitStorySvg('Color Study #14', '#e11d48', '#d97706', '#4c0519'),
    time: '11h',
    seen: false,
  },
];

export const initialSuggestions = [
  { id: 'u-1', username: 'design.daily', reason: 'Followed by maya.studio', avatar: makeAvatarSvg('DD', '#6366f1', '#ec4899'), following: false },
  { id: 'u-2', username: 'fullstack.notes', reason: 'Popular', avatar: makeAvatarSvg('FN', '#0ea5e9', '#14b8a6'), following: false },
  { id: 'u-3', username: 'nordic.frames', reason: 'Followed by tariq.lens', avatar: makeAvatarSvg('NF', '#64748b', '#0f172a'), following: false },
  { id: 'u-4', username: 'cafe.minimal', reason: 'Suggested for you', avatar: makeAvatarSvg('CM', '#d97706', '#b45309'), following: false },
  { id: 'u-5', username: 'pixel.craft', reason: 'New to Instagram', avatar: makeAvatarSvg('PC', '#8b5cf6', '#3b82f6'), following: false },
];

export const initialNotifications = [
  { id: 'n-1', username: 'maya.studio', text: 'liked your post.', time: '14m', avatar: makeAvatarSvg('MS', '#f97316', '#ec4899') },
  { id: 'n-2', username: 'tariq.lens', text: 'commented: "Super clean layout!"', time: '1h', avatar: makeAvatarSvg('TL', '#0ea5e9', '#2563eb') },
  { id: 'n-3', username: 'zara.ui', text: 'started following you.', time: '3h', avatar: makeAvatarSvg('ZU', '#10b981', '#0d9488') },
  { id: 'n-4', username: 'hamza.code', text: 'liked your post.', time: '5h', avatar: makeAvatarSvg('HC', '#14b8a6', '#0284c7') },
];

// Post structure matches what the Phase 2/3 Mongoose schema will return.
export const initialPosts = [
  {
    _id: 'post-1',
    username: 'maya.studio',
    userAvatar: makeAvatarSvg('MS', '#f97316', '#ec4899'),
    location: 'Clifton Beach',
    image: 'assets/post-coast.jpg',
    caption: 'Caught the last ten minutes of sunlight before the clouds rolled in. Nothing beats warm coastal tones.',
    likes: 284,
    liked: false,
    saved: false,
    createdAt: '2h',
    comments: [
      { id: 'c-1', username: 'tariq.lens', text: 'That sky gradient is unreal.' },
      { id: 'c-2', username: 'zara.ui', text: 'Saving this palette for a UI project!' },
    ],
  },
  {
    _id: 'post-2',
    username: 'samad.dev',
    userAvatar: currentUser.avatar,
    location: 'Home Workspace',
    image: 'assets/post-workspace.jpg',
    caption: 'Desktop layout, stories bar, feed cards, suggestions sidebar, and create/edit modals are live. Backend API with Node & MongoDB is up next.',
    likes: 129,
    liked: true,
    saved: true,
    createdAt: '5h',
    comments: [
      { id: 'c-3', username: 'hamza.code', text: 'Clean structure—Multer integration will plug right in.' },
    ],
  },
  {
    _id: 'post-3',
    username: 'omar.roam',
    userAvatar: makeAvatarSvg('OR', '#eab308', '#f97316'),
    location: 'Northern Ridges',
    image: 'assets/post-alpine.jpg',
    caption: 'Started the hike at 5:30 AM and had the entire valley to ourselves for an hour.',
    likes: 412,
    liked: false,
    saved: false,
    createdAt: '1d',
    comments: [
      { id: 'c-4', username: 'lina.coffee', text: 'Hope you brought a thermos up there!' },
      { id: 'c-5', username: 'noor.art', text: 'Feels like a painting.' },
    ],
  },
];
