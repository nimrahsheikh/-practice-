import { resolveMediaUrl } from './api.js';
import { placeholderInfo } from './config.js';
import { renderProfile, renderSearchResults, renderStories } from './render.js';
import { findPost, state } from './state.js';

export function closeDrawers() {
  state.openDrawer = null;
  document.getElementById('sidebar').classList.remove('compact');
  document.getElementById('searchDrawer').classList.add('hidden');
  document.getElementById('notificationsDrawer').classList.add('hidden');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === state.activeNav);
  });
}

export function openDrawer(type) {
  state.openDrawer = type;
  document.getElementById('sidebar').classList.add('compact');
  document.getElementById('searchDrawer').classList.toggle('hidden', type !== 'search');
  document.getElementById('notificationsDrawer').classList.toggle('hidden', type !== 'notifications');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === type);
  });

  if (type === 'search') {
    renderSearchResults(document.getElementById('searchInput').value);
    setTimeout(() => document.getElementById('searchInput').focus(), 40);
  }
}

export function setActiveNav(target) {
  if (target === 'search' || target === 'notifications') {
    if (state.openDrawer === target) closeDrawers();
    else openDrawer(target);
    return;
  }

  closeDrawers();
  state.activeNav = target;

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    const isActive = btn.dataset.nav === target;
    btn.classList.toggle('active', isActive);
    if (btn.classList.contains('nav-item')) {
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
  });

  const homeView = document.getElementById('homeView');
  const profileView = document.getElementById('profileView');
  const placeholderView = document.getElementById('placeholderView');

  homeView.classList.add('hidden');
  profileView.classList.add('hidden');
  placeholderView.classList.add('hidden');

  if (target === 'home') {
    homeView.classList.remove('hidden');
  } else if (target === 'profile') {
    renderProfile();
    profileView.classList.remove('hidden');
  } else if (placeholderInfo[target]) {
    document.getElementById('placeholderIcon').innerHTML = placeholderInfo[target].icon;
    document.getElementById('placeholderTitle').textContent = placeholderInfo[target].title;
    document.getElementById('placeholderText').textContent = placeholderInfo[target].text;
    placeholderView.classList.remove('hidden');
  }
}

export function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

export function resetCreateModal() {
  state.createImageDataUrl = null;
  state.createImageFile = null;
  document.getElementById('createPostForm').reset();
  document.getElementById('createPreviewWrap').classList.add('hidden');
  document.getElementById('createUploadEmpty').classList.remove('hidden');
  document.getElementById('createCharCount').textContent = '0';
  document.getElementById('createFormError').textContent = '';
  const submitBtn = document.getElementById('createSubmitBtn');
  submitBtn.disabled = false;
  submitBtn.textContent = 'Share';
}

export function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
  const anyOpen = document.querySelector('.modal-backdrop:not(.hidden)');
  if (!anyOpen) document.body.style.overflow = '';

  if (id === 'createPostModal') resetCreateModal();
  if (id === 'editPostModal') {
    state.editingPostId = null;
    state.editImageFile = null;
  }
  if (id === 'storyModal') clearInterval(state.storyTimer);
}

export function openCreateModal() {
  closeDrawers();
  resetCreateModal();
  openModal('createPostModal');
}

export function openEditModal(postId) {
  const post = findPost(postId);
  if (!post) return;
  state.editingPostId = postId;
  state.editImageDataUrl = resolveMediaUrl(post.image);
  state.editImageFile = null;
  document.getElementById('editImageInput').value = '';
  document.getElementById('editPreviewImg').src = state.editImageDataUrl;
  document.getElementById('editCaptionInput').value = post.caption;
  document.getElementById('editLocationInput').value = post.location || '';
  document.getElementById('editCharCount').textContent = String(post.caption.length);
  document.getElementById('editFormError').textContent = '';
  openModal('editPostModal');
}

export function openStory(index) {
  if (index < 0 || index >= state.stories.length) {
    closeModal('storyModal');
    return;
  }
  state.activeStoryIndex = index;
  const story = state.stories[index];
  story.seen = true;
  renderStories();

  document.getElementById('storyViewerAvatar').src = story.avatar;
  document.getElementById('storyViewerUser').textContent = story.username;
  document.getElementById('storyViewerTime').textContent = story.time;
  document.getElementById('storyViewerImage').src = story.media;

  openModal('storyModal');

  clearInterval(state.storyTimer);
  const fill = document.getElementById('storyProgressFill');
  let progress = 0;
  fill.style.width = '0%';
  state.storyTimer = setInterval(() => {
    progress += 2;
    fill.style.width = `${progress}%`;
    if (progress >= 100) openStory(index + 1);
  }, 100);
}
