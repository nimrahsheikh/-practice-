// REST API client connecting the frontend ES modules to Express + MongoDB.
// Uses same-origin when served from Express (port 5000), or localhost:5000 during Live Server dev.
const isExpressOrigin = window.location.port === '5000';
export const API_ORIGIN = isExpressOrigin ? '' : 'http://localhost:5000';
const POSTS_URL = `${API_ORIGIN}/api/posts`;

export function resolveMediaUrl(src) {
  if (!src) return '';
  if (src.startsWith('/uploads/')) return `${API_ORIGIN}${src}`;
  return src;
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

export function fetchPosts(query = '') {
  const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
  return request(`${POSTS_URL}${params}`);
}

export function createPostRequest(formData) {
  return request(POSTS_URL, {
    method: 'POST',
    body: formData,
  });
}

export function updatePostRequest(postId, formData) {
  return request(`${POSTS_URL}/${encodeURIComponent(postId)}`, {
    method: 'PUT',
    body: formData,
  });
}

export function deletePostRequest(postId) {
  return request(`${POSTS_URL}/${encodeURIComponent(postId)}`, {
    method: 'DELETE',
  });
}

export function toggleLikeRequest(postId, username, forceLike = false) {
  return request(`${POSTS_URL}/${encodeURIComponent(postId)}/like`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, forceLike }),
  });
}

export function toggleSaveRequest(postId) {
  return request(`${POSTS_URL}/${encodeURIComponent(postId)}/save`, {
    method: 'PATCH',
  });
}

export function addCommentRequest(postId, { username, text }) {
  return request(`${POSTS_URL}/${encodeURIComponent(postId)}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, text }),
  });
}

export function deleteCommentRequest(postId, commentId) {
  return request(
    `${POSTS_URL}/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
    { method: 'DELETE' }
  );
}
