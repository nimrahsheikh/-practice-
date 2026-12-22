import { makeAvatarSvg } from './assets.js';

// Current Demo User (single-user preview for Phase 1)
export const currentUser = {
  username: 'samad.dev',
  fullName: 'A. Samad',
  bio: 'Building a full-stack Instagram clone · HTML, CSS, JS, Node & MongoDB',
  avatar: makeAvatarSvg('AS', '#667eea', '#764ba2'),
  followers: 348,
  following: 192,
};

// Placeholder info for navigation items not yet built in Phase 1
export const placeholderInfo = {
  explore: {
    title: 'Explore',
    text: 'Discover trending photos and creators. This page is wired into navigation and ready for expansion.',
    icon: `<svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="10.2,10.2 15.8,8.2 13.8,13.8 8.2,15.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  },
  reels: {
    title: 'Reels',
    text: 'Short-form video feed placeholder. Navigation and responsive shell are ready for future phases.',
    icon: `<svg viewBox="0 0 24 24" width="30" height="30"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="2.5" y1="8.2" x2="21.5" y2="8.2" stroke="currentColor" stroke-width="1.8"/><polygon points="10.2,11.6 15.5,14.8 10.2,18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  },
  messages: {
    title: 'Your Messages',
    text: 'Direct messaging inbox placeholder. You can return to the Home feed to test creating and editing posts.',
    icon: `<svg viewBox="0 0 24 24" width="30" height="30"><path d="M22 3 9.218 10.083M11.698 20.334 22 3.001H2l7.218 7.083 2.48 10.25Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  },
};
