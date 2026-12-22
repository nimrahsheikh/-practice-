import {
  addCommentRequest,
  createPostRequest,
  deleteCommentRequest,
  deletePostRequest,
  fetchPosts,
  toggleLikeRequest,
  toggleSaveRequest,
  updatePostRequest,
} from './api.js';
import { currentUser } from './config.js';
import {
  initUserAvatars,
  renderFeed,
  renderNotifications,
  renderProfile,
  renderRightSidebar,
  renderSearchResults,
  renderStories,
  updateStoryArrows,
} from './render.js';
import {
  addComment,
  addPost,
  addPostLocal,
  deleteComment,
  deletePost,
  replacePost,
  setPosts,
  state,
  toggleFollow,
  toggleLike,
  toggleSave,
  updatePost,
} from './state.js';
import {
  closeDrawers,
  closeModal,
  openCreateModal,
  openEditModal,
  openModal,
  openStory,
  setActiveNav,
} from './ui.js';
import { readImageFile, showToast } from './utils.js';

const BROKEN_IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#efefef"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#737373">Image unavailable</text></svg>`
  );

// Graceful fallback if an uploaded or remote image fails to load
document.addEventListener(
  'error',
  (e) => {
    if (e.target.tagName === 'IMG' && e.target.src !== BROKEN_IMAGE_FALLBACK) {
      e.target.src = BROKEN_IMAGE_FALLBACK;
    }
  },
  true
);

async function copyPostLink(postId) {
  const url = `${window.location.origin}${window.location.pathname}#post-${postId}`;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    }
    showToast('Link copied');
  } catch {
    showToast('Link ready in address bar');
  }
}

// Load posts from Express + MongoDB (falls back to offline preview if backend isn't running)
async function loadPosts() {
  state.isLoadingPosts = true;
  renderFeed();

  try {
    const posts = await fetchPosts();
    setPosts(posts);
    state.usingFallback = false;
    state.apiStatusMessage = '';
  } catch (_error) {
    state.usingFallback = true;
    state.apiStatusMessage = 'Offline preview — start backend & MongoDB to save changes.';
  } finally {
    state.isLoadingPosts = false;
    renderFeed();
    if (state.activeNav === 'profile') renderProfile();
  }
}

function refreshViews() {
  renderFeed();
  if (state.activeNav === 'profile') renderProfile();
}

// Global click delegation
document.addEventListener('click', async (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    setActiveNav(navBtn.dataset.nav);
    document.getElementById('morePopover').classList.add('hidden');
    return;
  }

  if (e.target.closest('[data-close-drawer]')) {
    closeDrawers();
    return;
  }

  const closeModalBtn = e.target.closest('[data-close-modal]');
  if (closeModalBtn) {
    closeModal(closeModalBtn.dataset.closeModal);
    return;
  }

  if (e.target.classList.contains('modal-backdrop')) {
    closeModal(e.target.id);
    return;
  }

  const storyBtn = e.target.closest('[data-story-index]');
  if (storyBtn) {
    openStory(Number(storyBtn.dataset.storyIndex));
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) {
    if (!e.target.closest('.more-menu-wrap')) {
      document.getElementById('morePopover').classList.add('hidden');
      document.getElementById('moreMenuBtn').setAttribute('aria-expanded', 'false');
    }
    return;
  }

  const { action, postId, commentId, userId } = actionEl.dataset;

  if (action === 'retry-load') {
    await loadPosts();
  }
  if (action === 'open-create') openCreateModal();
  if (action === 'open-menu') {
    state.activePostMenuId = postId;
    openModal('postMenuModal');
  }
  if (action === 'open-edit-direct') openEditModal(postId);

  if (action === 'toggle-like') {
    if (state.usingFallback) {
      toggleLike(postId);
      refreshViews();
    } else {
      try {
        const updated = await toggleLikeRequest(postId, currentUser.username);
        replacePost(updated);
        refreshViews();
      } catch (err) {
        showToast(err.message);
      }
    }
  }

  if (action === 'toggle-save') {
    if (state.usingFallback) {
      const post = toggleSave(postId);
      if (post) {
        refreshViews();
        showToast(post.saved ? 'Saved' : 'Removed from saved');
      }
    } else {
      try {
        const updated = await toggleSaveRequest(postId);
        const normalized = replacePost(updated);
        refreshViews();
        showToast(normalized.saved ? 'Saved' : 'Removed from saved');
      } catch (err) {
        showToast(err.message);
      }
    }
  }

  if (action === 'focus-comment') {
    const input = document.querySelector(`#post-${postId} .add-comment-form input`);
    if (input) input.focus();
  }
  if (action === 'share-post') await copyPostLink(postId);
  if (action === 'expand-comments') {
    state.expandedComments.add(postId);
    renderFeed();
  }

  if (action === 'delete-comment') {
    if (state.usingFallback) {
      deleteComment(postId, commentId);
      refreshViews();
      showToast('Comment deleted');
    } else {
      try {
        const updated = await deleteCommentRequest(postId, commentId);
        replacePost(updated);
        refreshViews();
        showToast('Comment deleted');
      } catch (err) {
        showToast(err.message);
      }
    }
  }

  if (action === 'toggle-follow') {
    toggleFollow(userId);
    renderRightSidebar();
  }

  if (action === 'jump-post') {
    setActiveNav('home');
    setTimeout(() => {
      const target = document.getElementById(`post-${postId}`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }
});

// Double-click to like on post media
document.getElementById('feedList').addEventListener('dblclick', async (e) => {
  const media = e.target.closest('[data-action="double-like"]');
  if (!media) return;
  const postId = media.dataset.postId;

  if (state.usingFallback) {
    toggleLike(postId, true);
    refreshViews();
  } else {
    try {
      const updated = await toggleLikeRequest(postId, currentUser.username, true);
      replacePost(updated);
      refreshViews();
    } catch (err) {
      showToast(err.message);
      return;
    }
  }

  const burst = document.querySelector(`#post-${postId} .like-burst`);
  if (burst) {
    burst.classList.remove('animate');
    void burst.offsetWidth;
    burst.classList.add('animate');
  }
});

// Comment input enable/disable & submit
document.getElementById('feedList').addEventListener('input', (e) => {
  if (!e.target.matches('.add-comment-form input')) return;
  const btn = e.target.parentElement.querySelector('.comment-post-btn');
  btn.disabled = e.target.value.trim().length === 0;
});

document.getElementById('feedList').addEventListener('submit', async (e) => {
  if (!e.target.matches('.add-comment-form')) return;
  e.preventDefault();
  const postId = e.target.dataset.postId;
  const input = e.target.querySelector('input');
  const submitBtn = e.target.querySelector('.comment-post-btn');
  const text = input.value.trim();
  if (!text) return;

  if (state.usingFallback) {
    addComment(postId, text);
    refreshViews();
    return;
  }

  submitBtn.disabled = true;
  try {
    const updated = await addCommentRequest(postId, {
      username: currentUser.username,
      text,
    });
    state.expandedComments.add(postId);
    replacePost(updated);
    refreshViews();
  } catch (err) {
    submitBtn.disabled = false;
    showToast(err.message);
  }
});

// Mobile Header Create button
document.getElementById('mobileCreateBtn').addEventListener('click', openCreateModal);

// Stories Scroll Arrows
document.getElementById('storiesPrev').addEventListener('click', () => {
  document.getElementById('storiesTrack').scrollBy({ left: -260, behavior: 'smooth' });
});
document.getElementById('storiesNext').addEventListener('click', () => {
  document.getElementById('storiesTrack').scrollBy({ left: 260, behavior: 'smooth' });
});
document.getElementById('storiesTrack').addEventListener('scroll', updateStoryArrows);

// Search Input (debounced live backend search with local offline fallback)
let searchDebounceTimer = null;
document.getElementById('searchInput').addEventListener('input', (e) => {
  const val = e.target.value;
  document.getElementById('searchClearBtn').classList.toggle('hidden', val.length === 0);

  clearTimeout(searchDebounceTimer);
  if (state.usingFallback || !val.trim()) {
    renderSearchResults(val);
    return;
  }

  renderSearchResults(val, null, true);
  searchDebounceTimer = setTimeout(async () => {
    try {
      const results = await fetchPosts(val);
      renderSearchResults(val, results);
    } catch {
      renderSearchResults(val);
    }
  }, 250);
});
document.getElementById('searchClearBtn').addEventListener('click', () => {
  const input = document.getElementById('searchInput');
  input.value = '';
  document.getElementById('searchClearBtn').classList.add('hidden');
  renderSearchResults('');
  input.focus();
});

// More Menu & Theme Switch
document.getElementById('moreMenuBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  const pop = document.getElementById('morePopover');
  const isHidden = pop.classList.toggle('hidden');
  e.currentTarget.setAttribute('aria-expanded', String(!isHidden));
});

document.getElementById('themeToggleBtn').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    document.getElementById('themeLabel').textContent = 'Dark';
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.getElementById('themeLabel').textContent = 'Light';
  }
});

// Suggestions "See All" feedback
document.getElementById('seeAllSuggestionsBtn').addEventListener('click', () => {
  showToast('Showing all suggested accounts');
});

// Post Options Menu Buttons
document.getElementById('menuEditBtn').addEventListener('click', () => {
  const id = state.activePostMenuId;
  closeModal('postMenuModal');
  if (id) openEditModal(id);
});
document.getElementById('menuDeleteBtn').addEventListener('click', () => {
  state.deletingPostId = state.activePostMenuId;
  closeModal('postMenuModal');
  openModal('deleteConfirmModal');
});
document.getElementById('menuCopyLinkBtn').addEventListener('click', async () => {
  const id = state.activePostMenuId;
  closeModal('postMenuModal');
  if (id) await copyPostLink(id);
});

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
  const id = state.deletingPostId;
  if (!id) return;

  if (state.usingFallback) {
    deletePost(id);
    closeModal('deleteConfirmModal');
    refreshViews();
    showToast('Post deleted');
    state.deletingPostId = null;
    return;
  }

  try {
    await deletePostRequest(id);
    deletePost(id);
    closeModal('deleteConfirmModal');
    refreshViews();
    showToast('Post deleted');
  } catch (err) {
    showToast(err.message);
  } finally {
    state.deletingPostId = null;
  }
});

// Create Post Modal File Picker & Drag/Drop
const createImageInput = document.getElementById('createImageInput');
const createDropzone = document.getElementById('createDropzone');

document.getElementById('createSelectFileBtn').addEventListener('click', () => createImageInput.click());
document.getElementById('createChangeFileBtn').addEventListener('click', () => createImageInput.click());

function applyCreateImage(dataUrl, file) {
  state.createImageDataUrl = dataUrl;
  state.createImageFile = file;
  document.getElementById('createPreviewImg').src = dataUrl;
  document.getElementById('createUploadEmpty').classList.add('hidden');
  document.getElementById('createPreviewWrap').classList.remove('hidden');
  document.getElementById('createFormError').textContent = '';
}

createImageInput.addEventListener('change', (e) => {
  readImageFile(e.target.files[0], applyCreateImage);
});

['dragenter', 'dragover'].forEach((evt) => {
  createDropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    createDropzone.classList.add('dragover');
  });
});
['dragleave', 'drop'].forEach((evt) => {
  createDropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    createDropzone.classList.remove('dragover');
  });
});
createDropzone.addEventListener('drop', (e) => {
  readImageFile(e.dataTransfer.files[0], applyCreateImage);
});

document.getElementById('createCaptionInput').addEventListener('input', (e) => {
  document.getElementById('createCharCount').textContent = String(e.target.value.length);
});

document.getElementById('createPostForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const caption = document.getElementById('createCaptionInput').value;
  const location = document.getElementById('createLocationInput').value;
  const errorEl = document.getElementById('createFormError');
  const submitBtn = document.getElementById('createSubmitBtn');

  if (!state.createImageFile) {
    errorEl.textContent = 'Please select an image first.';
    return;
  }

  if (state.usingFallback) {
    addPost({ image: state.createImageDataUrl, caption, location });
    refreshViews();
    if (state.activeNav !== 'profile') setActiveNav('home');
    showToast('Post shared (offline preview)');
    closeModal('createPostModal');
    return;
  }

  const formData = new FormData();
  formData.append('image', state.createImageFile);
  formData.append('caption', caption);
  formData.append('location', location);
  formData.append('username', currentUser.username);
  formData.append('userAvatar', currentUser.avatar);

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sharing...';
  errorEl.textContent = '';

  try {
    const created = await createPostRequest(formData);
    addPostLocal(created);
    refreshViews();
    if (state.activeNav !== 'profile') setActiveNav('home');
    showToast('Post shared');
    closeModal('createPostModal');
  } catch (err) {
    errorEl.textContent = err.message;
    submitBtn.disabled = false;
    submitBtn.textContent = 'Share';
  }
});

// Edit Post Modal File Picker & Submit
const editImageInput = document.getElementById('editImageInput');
document.getElementById('editChangeFileBtn').addEventListener('click', () => editImageInput.click());
editImageInput.addEventListener('change', (e) => {
  readImageFile(e.target.files[0], (dataUrl, file) => {
    state.editImageDataUrl = dataUrl;
    state.editImageFile = file;
    document.getElementById('editPreviewImg').src = dataUrl;
  });
});

document.getElementById('editCaptionInput').addEventListener('input', (e) => {
  document.getElementById('editCharCount').textContent = String(e.target.value.length);
});

document.getElementById('editPostForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.editingPostId) return;
  const caption = document.getElementById('editCaptionInput').value;
  const location = document.getElementById('editLocationInput').value;
  const errorEl = document.getElementById('editFormError');
  const submitBtn = e.target.querySelector('button[type="submit"]');

  if (state.usingFallback) {
    updatePost(state.editingPostId, {
      image: state.editImageDataUrl,
      caption,
      location,
    });
    refreshViews();
    showToast('Post updated (offline preview)');
    closeModal('editPostModal');
    return;
  }

  const formData = new FormData();
  formData.append('caption', caption);
  formData.append('location', location);
  if (state.editImageFile) {
    formData.append('image', state.editImageFile);
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';
  errorEl.textContent = '';

  try {
    const updated = await updatePostRequest(state.editingPostId, formData);
    replacePost(updated);
    refreshViews();
    showToast('Post updated');
    closeModal('editPostModal');
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Done';
  }
});

// Story Viewer Prev / Next
document.getElementById('storyPrevBtn').addEventListener('click', () => openStory(state.activeStoryIndex - 1));
document.getElementById('storyNextBtn').addEventListener('click', () => openStory(state.activeStoryIndex + 1));

// Escape key closes open modal or drawer
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const openModals = Array.from(document.querySelectorAll('.modal-backdrop:not(.hidden)'));
  if (openModals.length > 0) {
    closeModal(openModals[openModals.length - 1].id);
  } else if (state.openDrawer) {
    closeDrawers();
  }
});

// Initial Render
initUserAvatars();
renderStories();
renderRightSidebar();
renderNotifications();
loadPosts();
