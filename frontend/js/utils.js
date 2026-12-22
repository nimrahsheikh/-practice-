// General UI, formatting & file helper utilities.

export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

let toastTimer = null;

export function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB (matches Multer limit)

export function readImageFile(file, onLoad) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    showToast('Please select a JPG, PNG, WEBP, or GIF image.');
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    showToast('Image size must be 5 MB or less.');
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => showToast('Could not read the selected image.');
  reader.onload = (e) => onLoad(e.target.result, file);
  reader.readAsDataURL(file);
}

export function formatFullDateTime(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);

  const diffSeconds = Math.floor((Date.now() - parsed.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;

  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function getInitials(username = '') {
  const cleaned = username.replace(/[^a-zA-Z0-9]/g, ' ').trim();
  if (!cleaned) return 'IG';
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return cleaned.slice(0, 2).toUpperCase();
}
