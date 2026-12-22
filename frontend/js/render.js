import { resolveMediaUrl } from './api.js';
import { makeAvatarSvg } from './assets.js';
import { currentUser } from './config.js';
import { state } from './state.js';
import { escapeHtml, formatFullDateTime, formatRelativeTime, getInitials } from './utils.js';

function getAvatarForPost(post) {
  if (post.userAvatar) return resolveMediaUrl(post.userAvatar);
  if (post.username === currentUser.username) return currentUser.avatar;
  return makeAvatarSvg(getInitials(post.username), '#6366f1', '#ec4899');
}

export function initUserAvatars() {
  document.getElementById('sidebarAvatar').src = currentUser.avatar;
  document.getElementById('mobileAvatar').src = currentUser.avatar;
  document.getElementById('createModalAvatar').src = currentUser.avatar;
  document.getElementById('createModalUsername').textContent = currentUser.username;
  document.getElementById('editModalAvatar').src = currentUser.avatar;
  document.getElementById('editModalUsername').textContent = currentUser.username;
}

export function renderStories() {
  const track = document.getElementById('storiesTrack');
  track.innerHTML = state.stories
    .map(
      (story, index) => `
      <button class="story-item ${story.seen ? 'seen' : ''}" data-story-index="${index}" role="listitem">
        <span class="story-ring">
          <span class="story-avatar-inner">
            <img src="${story.avatar}" alt="${escapeHtml(story.username)}" />
          </span>
        </span>
        <span class="story-username">${escapeHtml(story.username)}</span>
      </button>`
    )
    .join('');
  updateStoryArrows();
}

export function updateStoryArrows() {
  const track = document.getElementById('storiesTrack');
  const prevBtn = document.getElementById('storiesPrev');
  const nextBtn = document.getElementById('storiesNext');
  prevBtn.classList.toggle('hidden', track.scrollLeft <= 4);
  nextBtn.classList.toggle('hidden', track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
}

export function renderFeed() {
  const feedList = document.getElementById('feedList');

  const bannerHtml = state.usingFallback
    ? `<div class="api-banner" role="status">
         <span>${escapeHtml(state.apiStatusMessage || 'Offline preview mode — start backend & MongoDB to persist changes.')}</span>
         <button type="button" class="text-btn small accent strong" data-action="retry-load">Retry</button>
       </div>`
    : '';

  if (state.isLoadingPosts) {
    feedList.innerHTML = `<div class="empty-state">Loading posts...</div>`;
    return;
  }

  if (state.posts.length === 0) {
    feedList.innerHTML = `${bannerHtml}
      <div class="empty-state">
        <p><strong>No posts yet</strong></p>
        <p>Click <strong>Create</strong> to share your first post.</p>
        <button class="btn btn-primary" data-action="open-create">Create Post</button>
      </div>`;
    return;
  }

  const postsHtml = state.posts
    .map((post) => {
      const isExpanded = state.expandedComments.has(post._id);
      const visibleComments = isExpanded ? post.comments : post.comments.slice(-2);
      const imageUrl = resolveMediaUrl(post.image);
      const avatarUrl = getAvatarForPost(post);

      return `
      <article class="post-card" id="post-${post._id}" data-post-id="${post._id}">
        <header class="post-header">
          <div class="post-author">
            <span class="post-avatar-ring">
              <img src="${avatarUrl}" alt="${escapeHtml(post.username)}" />
            </span>
            <div class="post-author-info">
              <div class="post-author-top">
                <span class="post-username">${escapeHtml(post.username)}</span>
                <span class="post-dot">·</span>
                <time class="post-time" datetime="${escapeHtml(post.createdAt || '')}" title="${escapeHtml(formatFullDateTime(post.createdAt))}">${escapeHtml(formatRelativeTime(post.createdAt))}</time>
              </div>
              ${post.location ? `<div class="post-location">${escapeHtml(post.location)}</div>` : ''}
            </div>
          </div>
          <button class="post-menu-btn" data-action="open-menu" data-post-id="${post._id}" aria-label="Post options">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <circle cx="6" cy="12" r="1.7" fill="currentColor" />
              <circle cx="12" cy="12" r="1.7" fill="currentColor" />
              <circle cx="18" cy="12" r="1.7" fill="currentColor" />
            </svg>
          </button>
        </header>

        <div class="post-media" data-action="double-like" data-post-id="${post._id}">
          <img src="${imageUrl}" alt="Post by ${escapeHtml(post.username)}" />
          <svg class="like-burst" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z" fill="currentColor" />
          </svg>
        </div>

        <div class="post-actions">
          <div class="post-actions-left">
            <button class="action-btn ${post.liked ? 'liked' : ''}" data-action="toggle-like" data-post-id="${post._id}" aria-label="${post.liked ? 'Unlike' : 'Like'} post">
              <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
                <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
              </svg>
            </button>
            <button class="action-btn" data-action="focus-comment" data-post-id="${post._id}" aria-label="Comment on post">
              <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
                <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
              </svg>
            </button>
            <button class="action-btn" data-action="share-post" data-post-id="${post._id}" aria-label="Share post">
              <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
                <path d="M22 3 9.218 10.083M11.698 20.334 22 3.001H2l7.218 7.083 2.48 10.25Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" />
              </svg>
            </button>
          </div>
          <button class="action-btn ${post.saved ? 'saved' : ''}" data-action="toggle-save" data-post-id="${post._id}" aria-label="${post.saved ? 'Unsave' : 'Save'} post">
            <svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
              <polygon points="20 21 12 13.44 4 21 4 3 20 3 20 21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <div class="post-likes">${post.likes.toLocaleString()} ${post.likes === 1 ? 'like' : 'likes'}</div>

        <div class="post-caption">
          <strong>${escapeHtml(post.username)}</strong>${escapeHtml(post.caption)}
        </div>

        ${
          post.comments.length > 2 && !isExpanded
            ? `<button class="comments-toggle" data-action="expand-comments" data-post-id="${post._id}">View all ${post.comments.length} comments</button>`
            : post.comments.length > 0
            ? `<div class="post-comment-count">${post.comments.length} ${post.comments.length === 1 ? 'comment' : 'comments'}</div>`
            : ''
        }

        ${
          visibleComments.length > 0
            ? `<div class="comments-list">
                ${visibleComments
                  .map((c) => {
                    const commentId = c._id || c.id;
                    return `
                  <div class="comment-row">
                    <span><strong>${escapeHtml(c.username)}</strong>${escapeHtml(c.text)}</span>
                    <button class="comment-delete" data-action="delete-comment" data-post-id="${post._id}" data-comment-id="${commentId}" aria-label="Delete comment">&times;</button>
                  </div>`;
                  })
                  .join('')}
              </div>`
            : ''
        }

        <form class="add-comment-form" data-post-id="${post._id}">
          <input type="text" placeholder="Add a comment..." aria-label="Add a comment" maxlength="300" />
          <button type="submit" class="comment-post-btn" disabled>Post</button>
        </form>
      </article>`;
    })
    .join('');

  feedList.innerHTML = bannerHtml + postsHtml;
}

export function renderRightSidebar() {
  document.getElementById('currentUserCard').innerHTML = `
    <img class="current-user-avatar" src="${currentUser.avatar}" alt="${escapeHtml(currentUser.username)}" />
    <div class="user-card-meta">
      <div class="user-card-handle">${escapeHtml(currentUser.username)}</div>
      <div class="user-card-name">${escapeHtml(currentUser.fullName)}</div>
    </div>
    <button class="text-btn small accent strong" data-nav="profile">Profile</button>
  `;

  document.getElementById('suggestionsList').innerHTML = state.suggestions
    .map(
      (user) => `
      <div class="suggestion-row">
        <img class="suggestion-avatar" src="${user.avatar}" alt="${escapeHtml(user.username)}" />
        <div class="user-card-meta">
          <div class="user-card-handle">${escapeHtml(user.username)}</div>
          <div class="user-card-name">${escapeHtml(user.reason)}</div>
        </div>
        <button class="follow-btn ${user.following ? 'following' : ''}" data-action="toggle-follow" data-user-id="${user.id}">
          ${user.following ? 'Following' : 'Follow'}
        </button>
      </div>`
    )
    .join('');
}

export function renderNotifications() {
  document.getElementById('notificationsList').innerHTML = `
    <div class="drawer-section-title">Today</div>
    ${state.notifications
      .map(
        (n) => `
        <div class="notification-row">
          <img class="notification-avatar" src="${n.avatar}" alt="${escapeHtml(n.username)}" />
          <div class="row-meta">
            <div><strong>${escapeHtml(n.username)}</strong> ${escapeHtml(n.text)} <span class="post-time">${escapeHtml(n.time)}</span></div>
          </div>
        </div>`
      )
      .join('')}
  `;
}

export function renderSearchResults(query = '', resultsOverride = null, isLoading = false) {
  const container = document.getElementById('searchResults');
  const q = query.trim().toLowerCase();

  if (isLoading) {
    container.innerHTML = `<div class="empty-state">Searching posts...</div>`;
    return;
  }

  const matches = Array.isArray(resultsOverride)
    ? resultsOverride
    : q
    ? state.posts.filter(
        (p) =>
          p.username.toLowerCase().includes(q) ||
          p.caption.toLowerCase().includes(q) ||
          (p.location && p.location.toLowerCase().includes(q))
      )
    : state.posts;

  if (matches.length === 0) {
    container.innerHTML = `<div class="empty-state">No posts found for "<strong>${escapeHtml(query)}</strong>".</div>`;
    return;
  }

  container.innerHTML = `
    <div class="drawer-section-title">${q ? `Results (${matches.length})` : 'Recent posts'}</div>
    ${matches
      .map(
        (p) => `
        <button class="search-result-row" data-action="jump-post" data-post-id="${p._id}">
          <img class="search-result-thumb" src="${resolveMediaUrl(p.image)}" alt="" />
          <div class="row-meta">
            <div class="row-title">${escapeHtml(p.username)}</div>
            <div class="row-sub">${escapeHtml(p.caption || p.location || 'View post')}</div>
          </div>
        </button>`
      )
      .join('')}
  `;
}

export function renderProfile() {
  const userPosts = state.posts.filter((p) => p.username === currentUser.username);
  document.getElementById('profileHeader').innerHTML = `
    <img class="profile-avatar-lg" src="${currentUser.avatar}" alt="${escapeHtml(currentUser.username)}" />
    <div class="profile-info">
      <div class="profile-top-row">
        <h2 class="profile-handle">${escapeHtml(currentUser.username)}</h2>
        <button class="btn btn-secondary" data-action="open-create">New post</button>
      </div>
      <div class="profile-stats">
        <span><strong>${userPosts.length}</strong> ${userPosts.length === 1 ? 'post' : 'posts'}</span>
        <span><strong>${currentUser.followers}</strong> followers</span>
        <span><strong>${currentUser.following}</strong> following</span>
      </div>
      <div class="profile-bio">
        <strong>${escapeHtml(currentUser.fullName)}</strong><br />
        ${escapeHtml(currentUser.bio)}
      </div>
    </div>
  `;

  const grid = document.getElementById('profileGrid');
  if (userPosts.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No posts yet. Click <strong>New post</strong> to upload one.</div>`;
    return;
  }

  grid.innerHTML = userPosts
    .map(
      (p) => `
      <div class="profile-grid-item" data-action="open-edit-direct" data-post-id="${p._id}" title="Click to edit post">
        <img src="${resolveMediaUrl(p.image)}" alt="${escapeHtml(p.caption)}" />
        <div class="profile-grid-overlay">
          <span>&hearts; ${p.likes}</span>
          <span>&#128172; ${p.comments.length}</span>
        </div>
      </div>`
    )
    .join('');
}
